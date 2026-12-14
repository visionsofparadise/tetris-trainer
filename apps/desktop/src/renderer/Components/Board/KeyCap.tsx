import { cn } from "../../utils/cn";
import type { ComponentProps, FC } from "react";

export const KeyCap: FC<ComponentProps<"li">> = ({ className, ...props }) => (
	<li
		className={cn(
			"label inline-flex h-[34px] min-w-[34px] items-center justify-center px-2 text-xs font-bold tracking-[0.04em]",
			className,
		)}
		{...props}
	/>
);
