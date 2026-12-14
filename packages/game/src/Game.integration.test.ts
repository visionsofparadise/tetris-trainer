import { Mino } from "@haelp/teto/engine";
import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "./config";
import { Game, type GameStart } from "./Game";
import type { Piece } from "./pieces";
import { pressesToSteps, type KeyPress } from "./inputs";
import { EventError } from "./EventError";
import type { PlaceEvent } from "./events";
import type { GameKey } from "./script";

const FRAME_MS = 1000 / 60;

const setup = (overrides: Partial<GameStart>): GameStart => ({
	events: [],
	validate: true,
	queue: { pieces: [], mode: "fresh-bag" },
	holdEnabled: true,
	seed: 1,
	...overrides,
});

const loaded = (overrides: Partial<GameStart>): Game => {
	const game = new Game(DEFAULT_CONFIG.handling, 1);

	game.load(setup(overrides));

	return game;
};

const hardDrop = (game: Game): void => {
	game.press("hardDrop");
	game.step();
	game.release("hardDrop");
	game.step();
};

const holdKey = (game: Game, key: GameKey, frames: number): void => {
	game.press(key);
	game.step(frames);
	game.release(key);
	game.step();
};

const placed = (game: Game): Array<PlaceEvent> => {
	const events: Array<PlaceEvent> = [];

	game.on("place", (event) => events.push(event));

	return events;
};

const press = (key: GameKey, down: number, up: number, blocked = false, carried = false): KeyPress => ({
	key,
	source: "user",
	down,
	up,
	blocked,
	carried,
});

const filledColumns = (game: Game, y: number): Array<number> =>
	(game.board[y] ?? []).flatMap((mino, x) => (mino === null ? [] : [x]));

describe("spawning", () => {
	it("shows a new piece on the row it falls to in play", () => {
		const game = new Game(DEFAULT_CONFIG.handling, 1);
		const topRow = (): number => Math.max(...game.falling.blocks.map(([, y]) => y));
		const atSpawn = topRow();

		game.step(2);

		expect(atSpawn).toBe(21);
		expect(topRow()).toBe(atSpawn);
	});
});

describe("Game", () => {
	it("locks the falling piece where its ghost shows on a hard drop", () => {
		const game = new Game(DEFAULT_CONFIG.handling, 1);
		const { mino } = game.falling;
		const ghost = game.ghost;

		hardDrop(game);

		for (const [x, y] of ghost) expect(game.board[y]?.[x]).toBe(mino);
		expect(game.stats.pieces).toBe(1);
	});

	it("ends when the stack tops out", () => {
		const game = new Game(DEFAULT_CONFIG.handling, 1);

		for (let drop = 0; drop < 100 && !game.isOver; drop++) hardDrop(game);

		expect(game.isOver).toBe(true);
	});

	describe("load", () => {
		it("announces each load and restore", () => {
			const game = loaded({ queue: { pieces: [Mino.T, Mino.O], mode: "any" } });
			const heard: Array<string> = [];
			const snapshot = game.snapshot();

			game.on("load", () => heard.push("load"));
			game.on("restore", () => heard.push("restore"));
			game.load(setup({ queue: { pieces: [Mino.I], mode: "any" } }));
			game.restore(snapshot);

			expect(heard).toEqual(["load", "restore"]);
		});

		it("loads a new position from inside a place notification", () => {
			const game = loaded({ queue: { pieces: [Mino.T, Mino.O], mode: "any" } });
			const spawns: Array<Mino> = [];

			game.on("place", () => {
				game.load(setup({ queue: { pieces: [Mino.I, Mino.L], mode: "any" } }));
				game.on("spawn", ({ mino }) => spawns.push(mino));
			});
			hardDrop(game);

			expect({ falling: game.falling.mino, isOver: game.isOver, spawns, events: game.events }).toEqual({
				falling: Mino.I,
				isOver: false,
				spawns: [],
				events: [],
			});
		});

		it("builds the board in drop order and clears full lines", () => {
			const game = loaded({
				events: [
					{ mino: Mino.I, orientation: "spawn", column: 0, row: 0 },
					{ mino: Mino.I, orientation: "spawn", column: 4, row: 0 },
					{ mino: Mino.O, orientation: "spawn", column: 8, row: 0 },
				],
			});

			expect(filledColumns(game, 0)).toEqual([8, 9]);
			expect(filledColumns(game, 1)).toEqual([]);
		});

		it("digs rows off the bottom and closes the cut pieces' bottom edges", () => {
			const game = loaded({
				events: [
					{ mino: Mino.I, orientation: "right", column: 0, row: 0 },
					{ mino: Mino.O, orientation: "spawn", column: 4, row: 0 },
					{ dig: 2 },
				],
			});

			expect(filledColumns(game, 0)).toEqual([0]);
			expect(filledColumns(game, 1)).toEqual([0]);
			expect(filledColumns(game, 2)).toEqual([]);
			expect(game.tiles[0]?.[0]?.edges).toMatchObject({ bottom: true, top: false });
		});

		it("writes grey rows from the floor up, bottom row last, as one outlined block", () => {
			const game = loaded({ events: [{ rows: ["X.......XX", "XX...XXXXX"] }] });

			expect(filledColumns(game, 0)).toEqual([0, 1, 5, 6, 7, 8, 9]);
			expect(filledColumns(game, 1)).toEqual([0, 8, 9]);
			expect(game.tiles[0]?.[0]?.mino).toBe(Mino.GARBAGE);
			expect(game.tiles[1]?.[0]?.edges).toEqual({ top: true, right: true, bottom: false, left: true });
			expect(game.tiles[0]?.[1]?.edges).toEqual({ top: true, right: true, bottom: true, left: false });
		});

		it("replaces the rows it covers", () => {
			const game = loaded({
				events: [{ mino: Mino.I, orientation: "spawn", column: 0, row: 0 }, { rows: ["....XXXXXX"] }],
				validate: false,
			});

			expect(filledColumns(game, 0)).toEqual([4, 5, 6, 7, 8, 9]);
		});

		it("rejects a row of the wrong width or with another character", () => {
			expect(() => loaded({ events: [{ rows: ["XXXX"] }] })).toThrow(
				new EventError("Event 1 row 0 is 4 wide, not 10"),
			);
			expect(() => loaded({ events: [{ rows: ["XXXXoXXXXX", "XXXXXXXXX."] }] })).toThrow(
				new EventError('Event 1 row 1 holds "o", not X or .'),
			);
		});

		it("rejects a floating piece unless validation is off", () => {
			const floating: GameStart["events"] = [{ mino: Mino.I, orientation: "spawn", column: 0, row: 4 }];

			expect(() => loaded({ events: floating })).toThrow(new EventError("Event 1 (I) is floating"));
			expect(filledColumns(loaded({ events: floating, validate: false }), 4)).toEqual([0, 1, 2, 3]);
		});

		it("continues the board's bag after the fixed pieces", () => {
			const game = loaded({
				events: [
					{ mino: Mino.I, orientation: "spawn", column: 0, row: 0 },
					{ mino: Mino.O, orientation: "spawn", column: 4, row: 0 },
				],
				queue: { pieces: [Mino.T, Mino.S], mode: "continue-bag" },
			});

			expect(game.falling.mino).toBe(Mino.T);
			expect(game.next[0]).toBe(Mino.S);
			expect(game.next.slice(1, 4).sort()).toEqual([Mino.J, Mino.L, Mino.Z]);
		});

		it("starts a new bag once the events have drawn all seven pieces", () => {
			const game = loaded({
				events: [
					{ hold: Mino.I },
					{ mino: Mino.O, orientation: "spawn", column: 0, row: 0 },
					{ mino: Mino.S, orientation: "spawn", column: 2, row: 0 },
					{ mino: Mino.Z, orientation: "spawn", column: 5, row: 0 },
					{ mino: Mino.L, orientation: "spawn", column: 0, row: 2 },
					{ mino: Mino.J, orientation: "spawn", column: 3, row: 2 },
					{ mino: Mino.T, orientation: "spawn", column: 6, row: 2 },
				],
				queue: { pieces: [Mino.T], mode: "continue-bag" },
				validate: false,
			});

			expect(game.falling.mino).toBe(Mino.T);
			expect(game.next.slice(0, 6).sort()).toEqual([Mino.I, Mino.J, Mino.L, Mino.O, Mino.S, Mino.Z]);
		});

		it("checks the queue against the bag only in the bag modes", () => {
			const events: GameStart["events"] = [{ mino: Mino.I, orientation: "spawn", column: 0, row: 0 }];

			expect(() => loaded({ events, queue: { pieces: [Mino.I], mode: "continue-bag" } })).toThrow(
				"Queue piece 1 (I)",
			);
			expect(loaded({ events, queue: { pieces: [Mino.I], mode: "fresh-bag" } }).falling.mino).toBe(Mino.I);
			expect(loaded({ queue: { pieces: [Mino.I, Mino.I, Mino.I], mode: "any" } }).next.slice(0, 2)).toEqual([
				Mino.I,
				Mino.I,
			]);
		});

		it("applies the hold setting", () => {
			const game = loaded({
				events: [{ hold: Mino.I }, { mino: Mino.O, orientation: "spawn", column: 0, row: 0 }],
				queue: { pieces: [Mino.T], mode: "any" },
				holdEnabled: false,
			});

			game.press("hold");
			game.step();

			expect(game.held).toBe(Mino.I);
			expect(game.falling.mino).toBe(Mino.T);
		});

		it("plays hold steps into the hold, the falling piece and the bag", () => {
			const game = loaded({
				events: [{ hold: Mino.T }, { mino: Mino.I, orientation: "spawn", column: 0, row: 0 }, { hold: Mino.O }],
				queue: { pieces: [Mino.S], mode: "continue-bag" },
			});

			game.press("hold");
			game.step();

			expect(game.held).toBe(Mino.O);
			expect(game.falling.mino).toBe(Mino.T);
			expect(game.next[0]).toBe(Mino.S);
			expect(game.next.slice(1, 4).sort()).toEqual([Mino.J, Mino.L, Mino.Z]);
		});

		it("rejects hold steps real play could not make", () => {
			expect(() => loaded({ events: [{ hold: Mino.T }, { hold: Mino.O }] })).toThrow(
				new EventError("Event 2 (hold O) holds again before a piece is placed"),
			);
			expect(() =>
				loaded({
					events: [
						{ hold: Mino.T },
						{ mino: Mino.I, orientation: "spawn", column: 0, row: 0 },
						{ hold: Mino.O },
						{ mino: Mino.I, orientation: "spawn", column: 4, row: 0 },
					],
				}),
			).toThrow(new EventError("Event 4 (I) must place the T that came out of hold"));
		});
	});

	it("restores a snapshot", () => {
		const game = loaded({ queue: { pieces: [Mino.T], mode: "fresh-bag" } });
		const snapshot = game.snapshot();

		hardDrop(game);
		game.restore(snapshot);

		expect(game.board.every((row) => row.every((mino) => mino === null))).toBe(true);
		expect(game.falling.mino).toBe(Mino.T);
		expect(game.stats.pieces).toBe(0);
	});

	it("reports a placement before the next piece spawns", () => {
		const game = loaded({ queue: { pieces: [Mino.T, Mino.I], mode: "fresh-bag" } });
		const events: Array<string> = [];
		const ghost = game.ghost;
		let placed: ReadonlyArray<[number, number]> = [];

		game.on("input", ({ type }) => events.push(type));
		game.on("place", ({ cells }) => {
			events.push("place");
			placed = cells;
		});
		game.on("spawn", ({ mino }) => events.push(`spawn ${mino}`));
		hardDrop(game);

		expect(events).toEqual(["keydown", "place", "spawn i", "keyup"]);
		expect(placed).toEqual(ghost);
	});

	it("plays scripted inputs while the player's input is off", () => {
		const game = loaded({ queue: { pieces: [Mino.T], mode: "fresh-bag" } });
		const spawnLeft = Math.min(...game.falling.blocks.map(([x]) => x));
		let placedLeft = Number.NaN;

		game.on("place", ({ cells }) => (placedLeft = Math.min(...cells.map(([x]) => x))));
		game.setUserInput(false);
		game.press("moveRight");
		game.input([{ tap: "moveLeft" }, { tap: "hardDrop" }]);
		game.step(5);

		expect(placedLeft).toBe(spawnLeft - 1);
	});

	it("runs at its set speed and only steps while paused", () => {
		const game = new Game(DEFAULT_CONFIG.handling, 1);

		game.setSpeed(2);
		game.advance(FRAME_MS);
		expect(game.stats.frames).toBe(2);

		game.pause();
		game.advance(FRAME_MS);
		game.step(3);
		expect(game.stats.frames).toBe(5);
	});

	it("stops advancing at the tick that pauses it", () => {
		const game = loaded({ queue: { pieces: [Mino.T, Mino.I], mode: "fresh-bag" } });
		let lockFrame = Number.NaN;

		game.on("place", () => {
			lockFrame = game.stats.frames;
			game.pause();
		});
		game.input([{ tap: "hardDrop" }]);
		game.advance(FRAME_MS * 10);
		game.resume();
		game.advance(FRAME_MS / 2);

		expect(lockFrame).toBe(0);
		expect(game.stats.frames).toBe(1);
	});

	it("adds garbage under the stack", () => {
		const game = loaded({ events: [{ mino: Mino.O, orientation: "spawn", column: 0, row: 0 }] });

		game.addGarbage({ column: 3, amount: 2 });

		expect(filledColumns(game, 0)).toEqual([0, 1, 2, 4, 5, 6, 7, 8, 9]);
		expect(game.board[2]?.[0]).toBe(Mino.O);
	});

	describe("single moves", () => {
		const spawned = (mino: Piece): Game => loaded({ queue: { pieces: [mino], mode: "fresh-bag" } });

		it("lists every single move that changes the spawned piece's position", () => {
			expect(
				spawned(Mino.T)
					.nextMoves()
					.map(({ step }) => step),
			).toEqual([
				{ tap: "moveLeft" },
				{ tap: "moveRight" },
				{ das: "moveLeft" },
				{ das: "moveRight" },
				{ tap: "rotateCW" },
				{ tap: "rotateCCW" },
				{ tap: "rotate180" },
				{ tap: "softDrop" },
			]);
		});

		it("leaves out a move the wall blocks", () => {
			const game = spawned(Mino.T);

			expect(game.move({ das: "moveLeft" })).toBe(true);
			expect(game.move({ tap: "moveLeft" })).toBe(false);
			expect(game.nextMoves().map(({ step }) => step)).not.toContainEqual({ tap: "moveLeft" });
		});

		it("keeps the piece where it was after listing moves, and moves it to a listed position", () => {
			const game = spawned(Mino.L);
			const before = game.position;
			const [first] = game.nextMoves();

			expect(game.position).toEqual(before);

			if (first) game.moveTo(first.position);

			expect(game.position).toEqual(first?.position);
		});
	});

	describe("edits", () => {
		it("places the falling piece and spawns the next", () => {
			const game = loaded({ queue: { pieces: [Mino.T, Mino.O], mode: "fresh-bag" } });

			game.place({ mino: Mino.T, orientation: "spawn", column: 0, row: 0 });

			expect(filledColumns(game, 0)).toEqual([0, 1, 2]);
			expect(game.falling.mino).toBe(Mino.O);
			expect(game.events).toEqual([{ mino: Mino.T, orientation: "spawn", column: 0, row: 0 }]);
		});

		it("rejects a placement of a piece other than the falling one, or a floating one", () => {
			const game = loaded({ queue: { pieces: [Mino.T], mode: "fresh-bag" } });

			expect(() => game.place({ mino: Mino.O, orientation: "spawn", column: 0, row: 0 })).toThrow(
				new EventError("Event 1 (O) must place the falling T"),
			);
			expect(() => game.place({ mino: Mino.T, orientation: "spawn", column: 0, row: 3 })).toThrow(
				new EventError("Event 1 (T) is floating"),
			);
			expect(game.events).toEqual([]);
		});

		it("holds the falling piece", () => {
			const game = loaded({ queue: { pieces: [Mino.T, Mino.O], mode: "fresh-bag" } });

			expect(game.hold()).toBe(true);
			expect(game.held).toBe(Mino.T);
			expect(game.falling.mino).toBe(Mino.O);
			expect(game.events).toEqual([{ hold: Mino.T }]);
		});

		it("removes garbage rows from the bottom", () => {
			const game = loaded({ events: [{ mino: Mino.O, orientation: "spawn", column: 0, row: 0 }] });

			game.addGarbage({ column: 3, amount: 2 });

			expect(game.removeGarbage(1)).toBe(1);
			expect(game.board[1]?.[0]).toBe(Mino.O);
			expect(game.board[0]?.[0]).toBe(Mino.GARBAGE);
		});

		it("digs rows off the bottom and writes rows from the floor", () => {
			const game = loaded({});

			game.writeRows(["X.......XX", "XX...XXXXX"]);
			game.dig(1);

			expect(filledColumns(game, 0)).toEqual([0, 8, 9]);
			expect(game.events).toEqual([{ rows: ["X.......XX", "XX...XXXXX"] }, { dig: 1 }]);
		});

		it("rebuilds the same position from the events of edits and play", () => {
			const game = loaded({ queue: { pieces: [Mino.T, Mino.O, Mino.I, Mino.L], mode: "fresh-bag" } });

			game.writeRows(["XXXX.XXXXX"]);
			game.place({ mino: Mino.T, orientation: "spawn", column: 0, row: 1 });
			game.hold();
			game.addGarbage({ column: 2, amount: 1 });
			hardDrop(game);
			game.removeGarbage(1);
			game.dig(1);

			const replayed = loaded({ events: game.events, queue: { pieces: [], mode: "continue-bag" } });

			expect(replayed.board).toEqual(game.board);
			expect(replayed.held).toBe(game.held);
		});
	});

	describe("events", () => {
		it("starts with the events it loads", () => {
			const events: GameStart["events"] = [
				{ hold: Mino.T },
				{ mino: Mino.I, orientation: "spawn", column: 0, row: 0 },
			];

			expect(loaded({ events }).events).toEqual(events);
		});

		it("records the holds, locks and garbage of play", () => {
			const game = loaded({ queue: { pieces: [Mino.T, Mino.O], mode: "fresh-bag" } });

			game.press("hold");
			game.step();
			game.release("hold");
			game.step();
			hardDrop(game);
			game.addGarbage({ column: 0, amount: 1 });

			expect(game.events).toEqual([
				{ hold: Mino.T },
				{ mino: Mino.O, orientation: "spawn", column: 4, row: 0 },
				{ column: 0, amount: 1 },
			]);
		});

		it("rebuilds the position of play when loaded back", () => {
			const game = loaded({ queue: { pieces: [Mino.T, Mino.O, Mino.I], mode: "fresh-bag" } });

			game.press("hold");
			game.step();
			game.release("hold");
			game.step();
			hardDrop(game);

			const replayed = loaded({ events: game.events, queue: { pieces: [Mino.I], mode: "continue-bag" } });

			expect(replayed.board).toEqual(game.board);
			expect(replayed.held).toBe(game.held);
			expect(replayed.falling.mino).toBe(game.falling.mino);
		});

		it("restores the events with a snapshot", () => {
			const game = loaded({ queue: { pieces: [Mino.T], mode: "fresh-bag" } });
			const snapshot = game.snapshot();

			hardDrop(game);
			game.restore(snapshot);

			expect(game.events).toEqual([]);
		});
	});
});

describe("tiles", () => {
	it("keeps touching pieces of the same type distinct", () => {
		const game = loaded({
			events: [
				{ mino: Mino.O, orientation: "spawn", column: 0, row: 0 },
				{ mino: Mino.O, orientation: "spawn", column: 2, row: 0 },
			],
			queue: { pieces: [Mino.O, Mino.O], mode: "any" },
		});

		hardDrop(game);
		hardDrop(game);

		expect(game.tiles[0]?.[1]?.edges).toMatchObject({ right: true, top: false });
		expect(game.tiles[0]?.[2]?.edges).toMatchObject({ left: true });
		expect(game.tiles[1]?.[4]?.edges).toMatchObject({ top: true, bottom: false });
		expect(game.tiles[2]?.[4]?.edges).toMatchObject({ bottom: true });
	});
});

describe("key timings", () => {
	const tPiece = (): Game => loaded({ queue: { pieces: [Mino.T, Mino.I], mode: "fresh-bag" } });

	it("reports each press of a piece with its frames, steps and blocked shifts", () => {
		const game = tPiece();
		const places = placed(game);

		holdKey(game, "moveRight", 1);
		holdKey(game, "moveLeft", 20);
		holdKey(game, "rotateCW", 1);
		game.press("moveRight");
		game.step(25);
		hardDrop(game);

		const [place] = places;

		expect(place?.placement).toEqual({ mino: Mino.T, orientation: "right", column: 8, row: 0 });
		expect(place?.inputs).toEqual([
			press("moveRight", 0, 1),
			press("moveLeft", 2, 22, true),
			press("rotateCW", 23, 24),
			press("moveRight", 25, 50, true),
			press("hardDrop", 50, 50),
		]);
		expect(pressesToSteps(place?.inputs ?? [], DEFAULT_CONFIG.handling)).toEqual([
			{ tap: "moveRight" },
			{ das: "moveLeft" },
			{ tap: "rotateCW" },
			{ das: "moveRight" },
		]);
	});

	it("lands T right at column 0 when CW is pressed while DAS left is held", () => {
		const game = tPiece();
		const places = placed(game);

		game.press("moveLeft");
		game.step(20);
		holdKey(game, "rotateCW", 1);
		game.step(5);
		hardDrop(game);

		const [place] = places;

		expect(place?.placement).toEqual({ mino: Mino.T, orientation: "right", column: 0, row: 0 });
		expect(place?.inputs).toEqual([
			press("moveLeft", 0, 27, true),
			press("rotateCW", 20, 21),
			press("hardDrop", 27, 27),
		]);
	});

	it("plays held keys by the handling it was last given", () => {
		const spawn = tPiece().position.x;
		const slow = tPiece();
		const fast = tPiece();

		slow.setHandling({ ...DEFAULT_CONFIG.handling, das: 100 });

		for (const game of [slow, fast]) {
			game.press("moveLeft");
			game.step(30);
		}

		expect({ slow: spawn - slow.position.x, fast: fast.position.x }).toEqual({ slow: 1, fast: 0 });
	});

	it("marks a shift blocked when it held the piece at the wall before a turn moved it off", () => {
		const game = new Game({ ...DEFAULT_CONFIG.handling, dcd: 3 }, 1);
		const places = placed(game);

		game.load(setup({ queue: { pieces: [Mino.T], mode: "any" } }));
		game.press("moveLeft");
		game.step(32);
		game.press("rotateCW");
		game.step();
		game.release("moveLeft");
		game.release("rotateCW");
		game.step();
		hardDrop(game);

		const [place] = places;

		expect(place?.placement).toEqual({ mino: Mino.T, orientation: "right", column: 1, row: 0 });
		expect(place?.inputs).toEqual([
			press("moveLeft", 0, 33, true),
			press("rotateCW", 32, 33),
			press("hardDrop", 34, 34),
		]);
	});

	it("judges a shift held at lock against the board before the lock clears lines", () => {
		const game = loaded({
			events: [
				{ mino: Mino.I, orientation: "spawn", column: 0, row: 0 },
				{ mino: Mino.I, orientation: "spawn", column: 4, row: 0 },
			],
			queue: { pieces: [Mino.O], mode: "any" },
		});
		const places = placed(game);

		game.setGravity(20);
		holdKey(game, "moveRight", 16);
		game.press("moveLeft");
		game.step(2);
		hardDrop(game);

		const [place] = places;

		expect(place?.placement).toEqual({ mino: Mino.O, orientation: "spawn", column: 8, row: 0 });
		expect(place?.lines).toBe(1);
		expect(place?.inputs).toEqual([
			press("moveRight", 0, 16, true),
			press("moveLeft", 17, 19, true),
			press("hardDrop", 19, 19),
		]);
	});

	it("gives a key pressed in the hard drop's tick to the locking piece, and one pressed after it to the next", () => {
		const game = tPiece();
		const places = placed(game);

		game.press("moveLeft");
		game.press("hardDrop");
		game.press("rotateCW");
		game.step();
		game.release("moveLeft");
		game.release("hardDrop");
		game.release("rotateCW");
		game.step();
		hardDrop(game);

		const [first, second] = places;

		expect(first?.placement.column).toBe(2);
		expect(first?.inputs).toEqual([press("moveLeft", 0, 0), press("hardDrop", 0, 0)]);
		expect(second?.inputs).toEqual([press("rotateCW", 0, 1), press("hardDrop", 2, 2)]);
	});

	it("carries a charged DAS held through a lock to the next piece, and no other held key", () => {
		const game = tPiece();
		const places = placed(game);

		game.press("moveLeft");
		game.press("rotateCW");
		game.step(20);
		hardDrop(game);
		game.release("moveLeft");
		game.release("rotateCW");
		game.step();
		hardDrop(game);

		const [first, second] = places;

		expect(first?.inputs).toEqual([
			press("moveLeft", 0, 20, true),
			press("rotateCW", 0, 20),
			press("hardDrop", 20, 20),
		]);
		expect(second?.inputs).toEqual([press("moveLeft", 0, 2, false, true), press("hardDrop", 3, 3)]);
	});

	it("keeps the hard drop's keyup out of the next piece's record", () => {
		const game = tPiece();
		const places = placed(game);

		hardDrop(game);
		hardDrop(game);

		expect(places[1]?.inputs).toEqual([press("hardDrop", 2, 2)]);
	});

	it("starts a clean record after a restore", () => {
		const game = tPiece();
		const places = placed(game);
		const snapshot = game.snapshot();

		game.press("moveLeft");
		game.step(3);
		game.restore(snapshot);
		game.release("moveLeft");
		hardDrop(game);

		expect(places[0]?.inputs).toEqual([press("hardDrop", 0, 0)]);
		expect(places[0]?.placement.column).toBe(3);
	});
});
