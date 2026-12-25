import { getLocale } from "next-intl/server";
import { getContent, Locale } from "@/i18n/getContent";
import { Link } from "@/i18n/navigation";
import DotIcon from "./DotIcon";

import guideContent from "./guideContent.json";
import home from "../HomePage.module.css";   // the about text's own look
import styles from "./Guide.module.css";

const CARDS = [
    { name: "blog",    href: "/blogs" },
    { name: "gallery", href: "/gallery" },
    { name: "contact", href: "/contact" },
] as const;

/* The end of the home page: a card for each of the other pages. */
export default async function Guide() {
    const t = getContent(guideContent, (await getLocale()) as Locale);

    return (
        <div className={styles.guide}>
            <hr className={home.divider}/>
            <p className={home.aboutMeText}>{t.intro}</p>

            <ul className={styles.cards}>
                {CARDS.map(({ name, href }, i) => (
                    <li key={name}>
                        <Link href={href} className={styles.card}>
                            <DotIcon name={name} turn={i}/>
                            <span>
                                <span className={styles.title}>{t[name].title}</span>
                                <span className={styles.text}>{t[name].text}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
