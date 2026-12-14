import { CheckIcon, CrossIcon, InfoIcon } from "../../UI/Icons";
import type { FC } from "react";

export type BannerTone = "success" | "mistake" | "info";

interface BannerIconProps {
	readonly tone: BannerTone;
	readonly size: number;
}

export const BannerIcon: FC<BannerIconProps> = ({ tone, size }) => {
	switch (tone) {
		case "success":
			return <CheckIcon size={size} />;
		case "mistake":
			return <CrossIcon size={size} />;
		case "info":
			return <InfoIcon size={size} />;
	}
};
