import { BoardCard } from "../../Board/Card";
import { BannerIcon, type BannerTone } from "./BannerIcon";
import { BANNER_TONES } from "./utils/bannerTone";
import type { FC, ReactNode } from "react";

export interface Banner {
	readonly tone: BannerTone;
	readonly title: ReactNode;
	readonly detail: ReactNode;
}

interface BannerCardProps {
	readonly banner: Banner;
}

export const BannerCard: FC<BannerCardProps> = ({ banner }) => (
	<BoardCard
		tone={BANNER_TONES[banner.tone]}
		icon={<BannerIcon tone={banner.tone} size={20} />}
		title={banner.title}
		detail={banner.detail}
	/>
);
