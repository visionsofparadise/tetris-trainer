# @tetris-trainer/game

A Tetris game that plays by TETR.IO rules: SRS+ rotation, 7-bag queues, hold, garbage and spins. You run it frame by frame, drive it with keys or scripts, set up any position, and read back everything on the board.

## Usage

```ts
import { DEFAULT_CONFIG, Game, Mino } from "@tetris-trainer/game";

const game = new Game(DEFAULT_CONFIG.handling);

game.load({
	events: [{ mino: Mino.I, orientation: "spawn", column: 0, row: 0 }, { hold: Mino.T }],
	queue: { pieces: [Mino.O, Mino.S], mode: "continue-bag" },
	holdEnabled: true,
	validate: true,
});

game.on("place", ({ placement, lines, spin }) => console.log(placement, lines, spin));

game.input([{ das: "moveLeft" }, { tap: "hardDrop" }]);
game.step(60);
```

## Game

`Game` holds a position and the history that produced it.

- **History:** `events` lists placements, holds, garbage, garbage removals, digs and written rows in order. `load` starts a game from a history and a queue, and loading a game's own `events` rebuilds its position.
- **Edits:** `place`, `hold`, `addGarbage`, `removeGarbage`, `dig` and `writeRows` change the position directly and add an event each.
- **Play:** `press`, `release` and `input` drive the falling piece with keys or a script, and `step` or `advance` runs frames. Each lock and hold of play adds an event. `pause`, `resume`, `setSpeed`, `setGravity`, `setHandling` and `setUserInput` control the run.
- **Single moves:** `nextMoves` lists the valid single moves of the falling piece from its position as script steps (`{ tap: "rotateCW" }`, `{ das: "moveLeft" }`): shifts, DAS, rotations and soft drop. `move` makes one at once, and `position` and `moveTo` read and set where the piece is.
- **Reading:** `board`, `tiles`, `falling`, `ghost`, `held`, `next`, `stats`, `isOver` and `isPaused` describe the current position.
- **Notifications:** `on` subscribes to `spawn`, `hold`, `place`, `input`, `topout`, `load` and `restore`.
- **Snapshots:** `snapshot` and `restore` save and return to an exact state.

An event that real play cannot produce, such as a floating placement, raises `EventError` when validation is on.

## Pieces, input and config

- **Pieces:** piece shapes in their rotation boxes, spawn columns, placements and their cells, and piece previews.
- **Input:** key presses and script steps, with conversion from a piece's recorded presses to the moves they made.
- **Config:** TETR.IO handling and key bindings, parsed from a TETR.IO config file.
- **Rules:** the SRS+ kick tests for each rotation.
