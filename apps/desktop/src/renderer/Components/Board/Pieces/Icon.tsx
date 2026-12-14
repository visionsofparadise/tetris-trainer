import { piecePreview, type Mino } from "@tetris-trainer/game";
import { blockFace, cssColor, MINO_COLORS, shadeOf, shapeEdges } from "../utils/blockStyle";
import type { FC } from "react";

const CELL = 14;
const EDGE = 1;

interface PieceIconProps {
	readonly mino: Mino;
}

export const PieceIcon: FC<PieceIconProps> = ({ mino }) => {
	const { width, height, blocks } = piecePreview(mino);
	const color = MINO_COLORS[mino];
	const isMember = (column: number, row: number) => blocks.some(([x, y]) => x === column && y === row);

	return (
		<svg
			width={`${width}em`}
			height={`${height}em`}
			viewBox={`0 0 ${width * CELL} ${height * CELL}`}
			shapeRendering="crispEdges"
			aria-hidden="true"
		>
			{blocks.map(([x, y]) => {
				const { inner, notches } = blockFace(
					{ left: x * CELL, top: y * CELL, size: CELL, line: EDGE },
					shapeEdges(x, y, isMember),
				);

				return (
					<g key={`${x},${y}`}>
						<rect x={x * CELL} y={y * CELL} width={CELL} height={CELL} fill={cssColor(shadeOf(color))} />
						<rect x={inner.x} y={inner.y} width={inner.width} height={inner.height} fill={cssColor(color)} />
						{notches.map((notch) => (
							<rect
								key={`${notch.x},${notch.y}`}
								x={notch.x}
								y={notch.y}
								width={notch.width}
								height={notch.height}
								fill={cssColor(shadeOf(color))}
							/>
						))}
					</g>
				);
			})}
		</svg>
	);
};
