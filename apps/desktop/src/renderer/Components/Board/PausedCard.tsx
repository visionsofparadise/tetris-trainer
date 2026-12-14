import { PauseIcon } from "../UI/Icons";
import { BoardCard } from "./Card";
import type { FC } from "react";

export const PausedCard: FC = () => <BoardCard tone="muted" icon={<PauseIcon size={20} />} title="Paused" />;
