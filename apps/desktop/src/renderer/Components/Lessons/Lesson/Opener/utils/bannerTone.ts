import type { Tone } from "../../../../../models/Tone";
import type { BannerTone } from "../BannerIcon";

export const BANNER_TONES: Record<BannerTone, Tone> = {
	success: "lime",
	mistake: "pink",
	info: "muted",
};
