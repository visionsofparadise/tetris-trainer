import { PauseIcon } from "../../UI/Icons";
import { BoardCard } from "./BoardCard";

export function PausedCard() {
	return <BoardCard tone="muted" icon={<PauseIcon size={20} />} title="Paused" />;
}
