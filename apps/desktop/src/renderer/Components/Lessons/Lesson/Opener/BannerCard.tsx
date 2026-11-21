import { BoardCard } from "../../../Play/Board/BoardCard";
import { BannerIcon, type BannerTone } from "./BannerIcon";
import { BANNER_TONES } from "./utils/bannerTone";

export interface Banner {
	readonly tone: BannerTone;
	readonly title: string;
	readonly detail: string;
}

interface BannerCardProps {
	readonly banner: Banner;
}

export function BannerCard({ banner }: BannerCardProps) {
	return (
		<BoardCard
			tone={BANNER_TONES[banner.tone]}
			icon={<BannerIcon tone={banner.tone} size={20} />}
			title={banner.title}
			detail={banner.detail}
		/>
	);
}
