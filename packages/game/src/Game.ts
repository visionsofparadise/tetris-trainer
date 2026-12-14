import {
	Board,
	BoardConnections,
	Engine,
	legal,
	Mino,
	type EngineSnapshot,
	type LockRes,
	type Tile,
} from "@haelp/teto/engine";
import mitt from "mitt";
import { BOARD_SIZE, createEngineOptions, DEFAULT_GRAVITY, settleSpawn } from "./engineOptions";
import { EventError } from "./EventError";
import { KeyRecord } from "./inputs";
import {
	BAG,
	isPiece,
	leftmost,
	lowest,
	ORIENTATIONS,
	placementCells,
	type Block,
	type Piece,
	type Placement,
} from "./pieces";
import { compileScript, type GameKey, type InputType, type MoveStep, type ScriptStep, type ShiftKey } from "./script";
import type { Handling } from "./config";
import type {
	Dig,
	Garbage,
	GarbageRemoval,
	GameEvent,
	GameNotifications,
	Hold,
	InputEvent,
	PlaceEvent,
	Rows,
	SpawnEvent,
} from "./events";

export type QueueMode = "continue-bag" | "fresh-bag" | "any";

export interface GameStart {
	readonly events: ReadonlyArray<GameEvent>;
	readonly queue: { readonly pieces: ReadonlyArray<Piece>; readonly mode: QueueMode };
	readonly holdEnabled: boolean;
	readonly validate: boolean;
	readonly seed?: number;
}

export interface PiecePosition {
	readonly x: number;
	readonly y: number;
	readonly rotation: number;
}

export interface TileEdges {
	readonly top: boolean;
	readonly right: boolean;
	readonly bottom: boolean;
	readonly left: boolean;
}

export interface BoardTile {
	readonly mino: Mino;
	readonly edges: TileEdges;
}

export interface GameStats {
	pieces: number;
	lines: number;
	attack: number;
	frames: number;
}

export interface GameSnapshot {
	readonly engine: EngineSnapshot;
	readonly isOver: boolean;
	readonly events: ReadonlyArray<GameEvent>;
}

interface ScheduledInput extends InputEvent {
	readonly frame: number;
}

type LockedPiece = Pick<PlaceEvent, "placement" | "cells" | "inputs">;

const FRAME_MS = 1000 / 60;

const randomSeed = (): number => Math.floor(Math.random() * 2 ** 31);

interface Drawn {
	readonly mino: Piece;
	readonly label: string;
}

interface Replayed {
	readonly board: Board;
	readonly draws: ReadonlyArray<Drawn>;
	readonly hold: Piece | null;
	readonly falling: Piece | null;
	readonly holdLocked: boolean;
}

const MOVE_STEPS: ReadonlyArray<MoveStep> = [
	{ tap: "moveLeft" },
	{ tap: "moveRight" },
	{ das: "moveLeft" },
	{ das: "moveRight" },
	{ tap: "rotateCW" },
	{ tap: "rotateCCW" },
	{ tap: "rotate180" },
	{ tap: "softDrop" },
];

const applyMove = (engine: Engine, step: MoveStep): void => {
	if ("das" in step) {
		if (step.das === "moveLeft") engine.dasLeft();
		else engine.dasRight();
	} else engine[step.tap]();
};

const samePosition = (first: PiecePosition, second: PiecePosition): boolean =>
	first.x === second.x && first.y === second.y && first.rotation === second.rotation;

const FILLED = "X";

const EMPTY = ".";

const isPlacement = (event: GameEvent): event is Placement => "mino" in event;

const isHold = (event: GameEvent): event is Hold => "hold" in event;

const isDig = (event: GameEvent): event is Dig => "dig" in event;

const isRows = (event: GameEvent): event is Rows => "rows" in event;

const isGarbageRemoval = (event: GameEvent): event is GarbageRemoval => "removeGarbage" in event;

const eventLabel = (index: number): string => `Event ${index + 1}`;

const lowered = (cells: ReadonlyArray<Block>): Array<Block> => cells.map(([x, y]) => [x, y - 1]);

const has = (cells: ReadonlyArray<Block>, x: number, y: number): boolean =>
	cells.some(([cellX, cellY]) => cellX === x && cellY === y);

const connections = (cells: ReadonlyArray<Block>, [x, y]: Block): number =>
	(has(cells, x, y + 1) ? 0 : BoardConnections.TOP) |
	(has(cells, x + 1, y) ? 0 : BoardConnections.RIGHT) |
	(has(cells, x, y - 1) ? 0 : BoardConnections.BOTTOM) |
	(has(cells, x - 1, y) ? 0 : BoardConnections.LEFT);

const boardTile = (tile: Tile): BoardTile | null =>
	tile && {
		mino: tile.mino,
		edges: {
			top: (tile.connections & BoardConnections.TOP) !== 0,
			right: (tile.connections & BoardConnections.RIGHT) !== 0,
			bottom: (tile.connections & BoardConnections.BOTTOM) !== 0,
			left: (tile.connections & BoardConnections.LEFT) !== 0,
		},
	};

const insertGarbage = (board: Board, { column, amount }: Garbage): void => {
	board.insertGarbage({ amount, size: 1, column, bombs: false, isBeginning: true, isEnd: true });
};

const removeGarbage = (board: Board, { removeGarbage: amount }: GarbageRemoval): number => {
	const garbageRows = board.state
		.flatMap((row, y) => (row.some((tile) => tile?.mino === Mino.GARBAGE) ? [y] : []))
		.slice(0, amount);

	for (const y of garbageRows.reverse()) {
		board.state.splice(y, 1);
		board.state.push(new Array<Tile>(board.width).fill(null));
	}

	return garbageRows.length;
};

const place = (board: Board, placement: Placement, validate: boolean, label: string): void => {
	const cells = placementCells(placement);
	const named = `${label} (${placement.mino.toUpperCase()})`;

	if (validate && !legal(cells, board.state)) throw new EventError(`${named} overlaps the stack or leaves the board`);

	if (validate && legal(lowered(cells), board.state)) throw new EventError(`${named} is floating`);

	board.add(
		...cells.map((cell): [Tile, number, number] => [
			{ mino: placement.mino, connections: connections(cells, cell) },
			...cell,
		]),
	);
	board.clearLines();
};

const dig = (board: Board, { dig: rows }: Dig): void => {
	board.state.splice(0, rows);

	while (board.state.length < board.fullHeight) board.state.push(new Array<Tile>(board.width).fill(null));

	for (const tile of board.state[0] ?? []) if (tile) tile.connections |= BoardConnections.BOTTOM;
};

const rowCells = ({ rows }: Rows, width: number, label: string): Array<Block> =>
	rows.flatMap((text, index): Array<Block> => {
		const row = rows.length - 1 - index;

		if (text.length !== width) throw new EventError(`${label} row ${row} is ${text.length} wide, not ${width}`);

		return Array.from({ length: text.length }, (_, x) => text.charAt(x)).flatMap((character, x): Array<Block> => {
			if (character === FILLED) return [[x, row]];

			if (character === EMPTY) return [];

			throw new EventError(`${label} row ${row} holds "${character}", not ${FILLED} or ${EMPTY}`);
		});
	});

const writeRows = (board: Board, event: Rows, label: string): void => {
	const cells = rowCells(event, board.width, label);

	if (event.rows.length > board.fullHeight) throw new EventError(`${label} is taller than the board`);

	for (const row of board.state.slice(0, event.rows.length)) row.fill(null);

	for (const cell of cells) {
		const [x, y] = cell;
		const row = board.state[y];

		if (row) row[x] = { mino: Mino.GARBAGE, connections: connections(cells, cell) };
	}
};

const replay = (events: ReadonlyArray<GameEvent>, validate: boolean): Replayed => {
	const board = new Board(BOARD_SIZE);
	const draws: Array<Drawn> = [];
	let hold: Piece | null = null;
	let falling: Piece | null = null;
	let holdLocked = false;

	events.forEach((event, index) => {
		const label = eventLabel(index);

		if (isHold(event)) {
			if (validate && holdLocked)
				throw new EventError(`${label} (hold ${event.hold.toUpperCase()}) holds again before a piece is placed`);

			if (falling !== event.hold) draws.push({ mino: event.hold, label });

			falling = hold;
			hold = event.hold;
			holdLocked = true;
		} else if (isPlacement(event)) {
			if (validate && falling !== null && falling !== event.mino)
				throw new EventError(
					`${label} (${event.mino.toUpperCase()}) must place the ${falling.toUpperCase()} that came out of hold`,
				);

			if (falling !== event.mino) draws.push({ mino: event.mino, label });

			place(board, event, validate, label);
			falling = null;
			holdLocked = false;
		} else if (isDig(event)) dig(board, event);
		else if (isRows(event)) writeRows(board, event, label);
		else if (isGarbageRemoval(event)) removeGarbage(board, event);
		else insertGarbage(board, event);
	});

	return { board, draws, hold, falling, holdLocked };
};

const bagRemainder = (drawn: ReadonlyArray<Drawn>): Array<Piece> => {
	let bag = new Set<Piece>();

	for (const { mino, label } of drawn) {
		if (bag.has(mino))
			throw new EventError(`${label} (${mino.toUpperCase()}) repeats a piece already drawn from its 7-bag`);

		bag.add(mino);

		if (bag.size === BAG.length) bag = new Set();
	}

	return BAG.filter((mino) => !bag.has(mino));
};

const queueRemainder = ({ queue }: GameStart, { draws }: Replayed): Array<Piece> => {
	const queued = queue.pieces.map((mino, index) => ({ mino, label: `Queue piece ${index + 1}` }));

	if (queue.mode === "any") return [];

	if (queue.mode === "fresh-bag") return bagRemainder(queued);

	return bagRemainder([...draws, ...queued]);
};

export class Game {
	readonly #engine: Engine;
	#handling: Handling;
	readonly #notifications = mitt<GameNotifications>();
	#events: Array<GameEvent> = [];
	readonly #userKeys = new Set<GameKey>();
	readonly #keys = new KeyRecord();
	readonly #idleInput: Engine["input"];
	#scheduled: Array<ScheduledInput> = [];
	#isOver = false;
	#isPaused = false;
	#isLoading = false;
	#loads = 0;
	#userInput = true;
	#speed = 1;
	#gravity = DEFAULT_GRAVITY;
	#unplayedMs = 0;
	#locked: LockedPiece | null = null;
	#tickRows: Board["state"] = [];
	#spawnAfterLock: SpawnEvent | null = null;

	constructor(handling: Handling, seed = randomSeed()) {
		this.#handling = handling;
		this.#engine = new Engine(createEngineOptions(handling, seed));
		this.#idleInput = structuredClone(this.#engine.input);
		this.#engine.events.on("falling.lock.pre", () => this.#handleLockStart());
		this.#engine.events.on("falling.new", ({ piece, isHold }) => {
			settleSpawn(this.#engine);
			this.#handleSpawn(piece, isHold);
		});
		this.#engine.events.on("falling.lock", (lock) => this.#handleLock(lock));
		settleSpawn(this.#engine);
	}

	get isOver(): boolean {
		return this.#isOver;
	}

	get isPaused(): boolean {
		return this.#isPaused;
	}

	get board(): ReadonlyArray<ReadonlyArray<Mino | null>> {
		return this.#engine.board.state.map((row) => row.map((tile) => tile?.mino ?? null));
	}

	get tiles(): ReadonlyArray<ReadonlyArray<BoardTile | null>> {
		return this.#engine.board.state.map((row) => row.map(boardTile));
	}

	get falling(): { mino: Mino; blocks: Array<Block> } {
		const { falling } = this.#engine;

		return { mino: falling.symbol, blocks: falling.absoluteBlocks };
	}

	get ghost(): Array<Block> {
		const { falling, board } = this.#engine;
		let y = falling.y;

		while (legal(falling.absoluteAt({ y: y - 1 }), board.state)) y--;

		return falling.absoluteAt({ y });
	}

	get position(): PiecePosition {
		const { location, rotation } = this.#engine.falling;

		return { x: location[0], y: location[1], rotation };
	}

	get isHoldEnabled(): boolean {
		return this.#engine.misc.allowed.hold;
	}

	get isHoldLocked(): boolean {
		return this.#engine.holdLocked;
	}

	get held(): Mino | null {
		return this.#engine.held;
	}

	get next(): Array<Mino> {
		return this.#engine.queue.raw();
	}

	get stats(): GameStats {
		const { stats, frame } = this.#engine;

		return { pieces: stats.pieces, lines: stats.lines, attack: stats.garbage.attack, frames: frame };
	}

	get events(): ReadonlyArray<GameEvent> {
		return this.#events;
	}

	on<K extends keyof GameNotifications>(event: K, handler: (data: GameNotifications[K]) => void): () => void {
		this.#notifications.on(event, handler);

		return () => this.#notifications.off(event, handler);
	}

	load(start: GameStart): void {
		const play = replay(start.events, start.validate);
		const remainder = queueRemainder(start, play);
		const engine = this.#engine;

		this.#loads++;
		this.#isLoading = true;
		this.#events = [...start.events];
		engine.initializer.queue.seed = start.seed ?? randomSeed();
		engine.reset();
		engine.board.state = play.board.state;
		engine.held = play.hold;
		engine.misc.allowed.hold = start.holdEnabled;
		engine.queue.fromSnapshot({
			value: [
				...(play.falling === null ? [] : [play.falling]),
				...start.queue.pieces,
				...engine.queue.bag.rng.shuffleArray(remainder),
			],
			bag: engine.queue.bag.snapshot(),
		});
		this.#clearSession(false);
		this.#isLoading = false;
		engine.nextPiece();
		engine.holdLocked = play.holdLocked;
		this.#notifications.emit("load", undefined);

		if (!legal(engine.falling.absoluteBlocks, engine.board.state)) this.#topOut();
	}

	settles(placement: Placement): boolean {
		const cells = placementCells(placement);
		const { state } = this.#engine.board;

		return legal(cells, state) && !legal(lowered(cells), state);
	}

	snapshot(): GameSnapshot {
		return { engine: this.#engine.snapshot(), isOver: this.#isOver, events: [...this.#events] };
	}

	restore(snapshot: GameSnapshot): void {
		this.#loads++;
		this.#engine.fromSnapshot(snapshot.engine);
		this.#events = [...snapshot.events];
		this.#engine.input = structuredClone(this.#idleInput);
		this.#clearSession(snapshot.isOver);
		this.#notifications.emit("restore", undefined);
	}

	advance(realMs: number): void {
		if (this.#isPaused) return;

		this.#unplayedMs += realMs * this.#speed;

		while (this.#unplayedMs >= FRAME_MS) {
			this.#unplayedMs -= FRAME_MS;
			this.#tick();

			if (this.isPaused) this.#unplayedMs = 0;
		}
	}

	step(frames = 1): void {
		for (let count = 0; count < frames; count++) this.#tick();
	}

	pause(): void {
		this.#isPaused = true;
	}

	resume(): void {
		this.#isPaused = false;
	}

	setSpeed(multiplier: number): void {
		this.#speed = multiplier;
	}

	setGravity(gravity: number): void {
		this.#gravity = gravity;
		this.#engine.dynamic.gravity.set(gravity);
	}

	setHandling(handling: Handling): void {
		this.#handling = handling;
		this.#engine.handling = handling;
	}

	setUserInput(enabled: boolean): void {
		this.#userInput = enabled;

		if (!enabled) for (const key of this.#userKeys) this.release(key);
	}

	press(key: GameKey): void {
		if (!this.#userInput || this.#isPaused || this.#userKeys.has(key)) return;

		this.#userKeys.add(key);
		this.#schedule(0, "keydown", key, "user");
	}

	release(key: GameKey): void {
		if (!this.#userKeys.delete(key)) return;

		this.#schedule(0, "keyup", key, "user");
	}

	input(steps: ReadonlyArray<ScriptStep>): void {
		for (const { frame, type, key } of compileScript(steps, this.#handling))
			this.#schedule(frame, type, key, "script");
	}

	place(placement: Placement, { validate = true }: { readonly validate?: boolean } = {}): void {
		const engine = this.#engine;
		const label = eventLabel(this.#events.length);
		const falling = engine.falling.symbol;

		if (validate && falling !== placement.mino)
			throw new EventError(
				`${label} (${placement.mino.toUpperCase()}) must place the falling ${falling.toUpperCase()}`,
			);

		place(engine.board, placement, validate, label);
		this.#events.push(placement);
		engine.holdLocked = false;
		engine.nextPiece();

		if (!legal(engine.falling.absoluteBlocks, engine.board.state)) this.#topOut();
	}

	hold(): boolean {
		return this.#engine.hold();
	}

	addGarbage(garbage: Garbage): void {
		insertGarbage(this.#engine.board, garbage);
		this.#events.push(garbage);
		this.#liftFalling();
	}

	removeGarbage(amount: number): number {
		const event: GarbageRemoval = { removeGarbage: amount };
		const removed = removeGarbage(this.#engine.board, event);

		this.#events.push(event);

		return removed;
	}

	dig(rows: number): void {
		const event: Dig = { dig: rows };

		dig(this.#engine.board, event);
		this.#events.push(event);
	}

	writeRows(rows: ReadonlyArray<string>): void {
		const event: Rows = { rows };

		writeRows(this.#engine.board, event, eventLabel(this.#events.length));
		this.#events.push(event);
		this.#liftFalling();
	}

	moveTo(position: PiecePosition): void {
		const { falling } = this.#engine;

		falling.location = [position.x, position.y];
		falling.rotation = position.rotation;
		falling.totalRotations = 0;
	}

	move(step: MoveStep): boolean {
		const before = this.position;

		applyMove(this.#engine, step);

		return !samePosition(before, this.position);
	}

	nextMoves(): Array<{ readonly step: MoveStep; readonly position: PiecePosition }> {
		const from = this.position;
		const valid = MOVE_STEPS.flatMap((step) => {
			this.moveTo(from);

			return this.move(step) ? [{ step, position: this.position }] : [];
		});

		this.moveTo(from);

		return valid;
	}

	#liftFalling(): void {
		const { board, falling } = this.#engine;

		while (!legal(falling.absoluteBlocks, board.state) && falling.y < board.fullHeight) falling.location[1] += 1;

		if (!legal(falling.absoluteBlocks, board.state)) this.#topOut();
	}

	#schedule(offset: number, type: InputType, key: GameKey, source: InputEvent["source"]): void {
		this.#scheduled.push({ frame: this.#engine.frame + offset, type, key, source });
	}

	#tick(): void {
		if (this.#isOver) return;

		const frame = this.#engine.frame;

		this.#tickRows = [...this.#engine.board.state];

		const due = this.#scheduled.filter((input) => input.frame <= frame);

		this.#scheduled = this.#scheduled.filter((input) => input.frame > frame);
		this.#keys.markBlocked((key) => this.#isBlocked(key));

		for (const { type, key, source } of due) {
			this.#keys.add({ frame, type, key, source, blocked: false, carried: false });
			this.#notifications.emit("input", { type, key, source });
		}

		this.#engine.tick(due.map(({ type, key }) => ({ type, frame, data: { key, subframe: 0 } })));
	}

	#clearSession(isOver: boolean): void {
		this.#isOver = isOver;
		this.#scheduled = [];
		this.#userKeys.clear();
		this.#unplayedMs = 0;
		this.#locked = null;
		this.#spawnAfterLock = null;
		this.#keys.reset(this.#engine.frame);
		this.#engine.dynamic.gravity.set(this.#gravity);
	}

	#isBlocked(key: ShiftKey): boolean {
		const { falling } = this.#engine;
		const own = falling.absoluteBlocks;
		const shifted = falling.absoluteAt({ x: falling.x + (key === "moveLeft" ? -1 : 1) });

		return !legal(
			shifted.filter(([x, y]) => !own.some(([ownX, ownY]) => ownX === x && ownY === y)),
			this.#tickRows,
		);
	}

	#isCharged(key: ShiftKey): boolean {
		const { input } = this.#engine;
		const shift = key === "moveLeft" ? input.lShift : input.rShift;

		return shift.held && input.lastShift === shift.dir && shift.das >= this.#handling.das - this.#handling.dcd;
	}

	#topOut(): void {
		this.#isOver = true;
		this.#notifications.emit("topout", undefined);
	}

	#handleLockStart(): void {
		const { falling, frame } = this.#engine;
		const mino = falling.symbol;
		const cells = falling.absoluteBlocks;
		const inputs = this.#keys.take(frame, (key) => this.#isBlocked(key));

		this.#tickRows = [...this.#engine.board.state];

		if (!isPiece(mino)) return;

		this.#locked = {
			placement: {
				mino,
				orientation: ORIENTATIONS[falling.rotation % ORIENTATIONS.length] ?? "spawn",
				column: leftmost(cells),
				row: lowest(cells),
			},
			cells,
			inputs,
		};
	}

	#handleSpawn(mino: Mino, fromHold: boolean): void {
		if (this.#isLoading) return;

		if (!fromHold) this.#keys.start(this.#engine.frame, (key) => this.#isCharged(key));

		const held = this.#engine.held;
		const loads = this.#loads;

		if (fromHold && held !== null && isPiece(held)) {
			this.#events.push({ hold: held });
			this.#notifications.emit("hold", { hold: held });
		}

		if (this.#loads !== loads) return;

		if (this.#locked === null) this.#notifications.emit("spawn", { mino, fromHold });
		else this.#spawnAfterLock = { mino, fromHold };
	}

	#handleLock(lock: LockRes): void {
		const locked = this.#locked;
		const spawn = this.#spawnAfterLock;

		const loads = this.#loads;

		this.#locked = null;
		this.#spawnAfterLock = null;

		if (locked !== null) {
			const { lines, spin, stats, rawGarbage } = lock;

			this.#events.push(locked.placement);

			this.#notifications.emit("place", {
				...locked,
				lines,
				spin,
				combo: stats.combo,
				b2b: stats.b2b,
				attack: rawGarbage.reduce((total, amount) => total + amount, 0),
				isPerfectClear: lines > 0 && this.#engine.board.perfectClear,
			});
		}

		if (this.#loads !== loads) return;

		if (lock.topout) this.#topOut();
		else if (spawn !== null) this.#notifications.emit("spawn", spawn);
	}
}
