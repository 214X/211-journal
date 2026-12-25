import { getLocale } from "next-intl/server";
import type { CSSProperties, ReactNode } from "react";
import { getContent, Locale } from "@/i18n/getContent";
import { Link } from "@/i18n/navigation";
import DotHand from "./DotHand";
import Label from "./Label";

import guideContent from "./guideContent.json";
import home from "../HomePage.module.css";   // the about text's own look
import styles from "./Guide.module.css";

/* The way from the cross to the three stops, with a gap around each stop. Both numbers of a point are
   percentages of the route's box, like the places given to Place below. */
const WAY = [
    "M30 9C31 17 50 22.5 70 20S86 13.5 75 14.5S46 24.5 32 24S14 27 17 32",
    "M17 38C18 49 36 55 54 52.5S73 45.5 65 45.5S54 53.5 66 55S85 54 83 62",
    "M83 68C82 78 70 81 56 78S30 77.5 24 81.5S17 86 17 89",
].join("");

/** Something at a point of the route. */
function Place({ x, y, className, children }: { x: number; y: number; className: string; children: ReactNode }) {
    return <div className={className} style={{ "--x": `${x}%`, "--y": `${y}%` } as CSSProperties}>{children}</div>;
}

function StopWords({ href, text, label }: { href: string; text: string; label: string }) {
    return (
        <div>
            <p className={styles.text}>{text}</p>
            <Link href={href} className={styles.link}><Label>{label}</Label></Link>
        </div>
    );
}

/* The end of the home page: a dashed route, like one on a map. It starts at a cross, which is this page,
   and stops at the blog, the gallery and the contact page. */
export default async function Guide() {
    const t = getContent(guideContent, (await getLocale()) as Locale);

    return (
        <div className={styles.guide}>
            <hr className={home.divider}/>
            <p className={home.aboutMeText}>{t.intro}</p>

            <div className={styles.route}>
                <svg className={styles.way} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d={WAY}/>
                </svg>

                <Place x={30} y={5} className={styles.start}>
                    <svg className={styles.cross} viewBox="0 0 40 40" aria-hidden="true">
                        <path d="M7 8C15 15 25 25 33 33M33 6C25 15 15 25 6 34"/>
                    </svg>
                    <div className={styles.words}>
                        <p className={styles.text}>
                            <svg className={styles.house} viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 2.5 1.8 11.4l1.4 1.6L5 11.5V21h5.2v-6h3.6v6H19v-9.5l1.8 1.5 1.4-1.6-3.7-3.2V4h-2.7v1.8z"/>
                            </svg>
                            {t.start.text}
                        </p>
                        <p className={styles.here}>{t.start.here}</p>
                    </div>
                </Place>

                <Place x={17} y={35} className={styles.stop}>
                    <div className={styles.words}><StopWords href="/blogs" {...t.blog}/></div>
                </Place>
                <Place x={83} y={65} className={`${styles.stop} ${styles.left}`}>
                    <div className={styles.words}><StopWords href="/gallery" {...t.gallery}/></div>
                </Place>
                <Place x={17} y={92} className={styles.stop}>
                    <div className={styles.words}>
                        <StopWords href="/contact" {...t.contact}/>
                        <DotHand/>
                    </div>
                </Place>
            </div>
        </div>
    );
}
