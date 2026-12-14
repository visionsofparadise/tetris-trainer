import { cn } from "../../../utils/cn";
import type { ComponentProps, FC } from "react";

interface IconButtonProps extends ComponentProps<"button"> {
	readonly label: string;
}

export const IconButton: FC<IconButtonProps> = ({ label, className, ...props }) => (
	<button
		type="button"
		className={cn("icon-button size-13 bg-raised enabled:hover:brightness-110", className)}
		aria-label={label}
		title={label}
		{...props}
	/>
);

export const PrimaryIconButton: FC<IconButtonProps> = ({ className, ...props }) => (
	<IconButton className={cn("bg-lime text-ink", className)} {...props} />
);
