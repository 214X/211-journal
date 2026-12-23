'use client';

import type { CSSProperties } from "react";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { getContent, Locale } from "@/i18n/getContent";
import navbarContent from "./navbarContent.json";
import styles from "./Navbar.module.css";

import ThemeButton from "./ThemeButton/ThemeButton";
import LanguageButton from "./LanguageButton/LanguageButton";
import MobileMenu from "./MobileMenu/MobileMenu";
import { BlogsIcon, ContactIcon, GalleryIcon, HomeIcon } from "./icons";

const LINKS = [
    { key: "home",    href: "/",        Icon: HomeIcon },
    { key: "blogs",   href: "/blogs",   Icon: BlogsIcon },
    { key: "gallery", href: "/gallery", Icon: GalleryIcon },
    { key: "contact", href: "/contact", Icon: ContactIcon },
] as const;

export default function Navbar() {
    const pathname = usePathname();

    const locale = useLocale();
    const t = getContent(navbarContent, locale as Locale);

    const isActive = (href: string) =>
        pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

    // the open page's place in the list; -1 on a page without a link here, such as /about
    const place = LINKS.findIndex(({ href }) => isActive(href));

    return (
        <>
            <nav className={styles.navbar}>
                <div className={styles.links}>
                    {place !== -1 && <span className={styles.tile} style={{ "--place": place } as CSSProperties} />}
                    {LINKS.map(({ key, href, Icon }) => (
                        <Link
                            key={key}
                            href={href}
                            className={`${styles.link} ${styles[key] ?? ""}`}
                            aria-current={isActive(href) ? "page" : undefined}
                        >
                            <Icon />
                            <span className={styles.label}>{t[key]}</span>
                        </Link>
                    ))}
                </div>

                <div className={styles.buttons}>
                    <ThemeButton className={styles.button}>
                        <span className={styles.label}>{t.theme}</span>
                    </ThemeButton>
                    <LanguageButton className={styles.button}>
                        <span className={styles.label}>{t.language}</span>
                    </LanguageButton>
                </div>
            </nav>

            {/* takes the place of the navbar above on screens too narrow for it */}
            <MobileMenu
                links={LINKS.map(({ key, href, Icon }) => ({ name: key, href, Icon, active: isActive(href) }))}
            />
        </>
    );
}
