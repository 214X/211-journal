import { getLocale } from "next-intl/server";
import { getContent, Locale } from "@/i18n/getContent";
import { getLastPlayedTrack } from "@/lib/spotify";

import homeHeroContent from "./homeHeroContent.json";
import HeroCover from "./HeroCover";

/* The home page opens like a magazine cover. The server brings the texts and the last song,
   HeroCover does everything that moves. */
export default async function HomeHero() {
    const locale = await getLocale();
    const track = await getLastPlayedTrack();

    return <HeroCover t={getContent(homeHeroContent, locale as Locale)} track={track}/>;
}
