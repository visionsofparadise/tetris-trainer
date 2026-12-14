import { BoardCard } from "../../Board/Card";
import { CrossIcon, ReplayIcon } from "../../UI/Icons";
import { PrimaryIconButton } from "../UI/IconButton";
import type { FC } from "react";

interface GameOverProps {
	readonly onRestart: () => void;
}

export const GameOver: FC<GameOverProps> = ({ onRestart }) => (
	<BoardCard tone="pink" icon={<CrossIcon size={20} />} title="Game over">
		<PrimaryIconButton label="Restart" className="pointer-events-auto" onClick={onRestart}>
			<ReplayIcon size={22} />
		</PrimaryIconButton>
	</BoardCard>
);
