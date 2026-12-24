'use client';

import { useEffect, useRef, useState } from "react";

import type contactPageContent from "./contactPageContent.json";
import { createSign, type Sign } from "./createSign";
import type { ContactKey } from "./logos";
import { CopyDots, LogoIcon } from "./icons";
import styles from "./ContactPage.module.css";

type Contact = { key: ContactKey; href: string; value: string; copy: string; external?: boolean };

const GITHUB = "https://github.com/214X";
const LINKEDIN = "https://www.linkedin.com/in/burak-kuru%C3%A7ay-877a232a7/";
const INSTAGRAM = "https://www.instagram.com/burakkrcy_/";

// "value" is what the row shows, "copy" what its button copies
const contacts: Contact[] = [
    { key: "email",    href: "mailto:burakkurucaycse@gmail.com", value: "burakkurucaycse@gmail.com",     copy: "burakkurucaycse@gmail.com" },
    { key: "phone",    href: "tel:+905354652858",                value: "+90 535 465 28 58",             copy: "+90 535 465 28 58" },
    { key: "github",   href: GITHUB,                             value: "github.com/214X",               copy: GITHUB,   external: true },
    { key: "linkedin", href: LINKEDIN,                           value: "linkedin.com/in/burak-kuruçay", copy: LINKEDIN, external: true },
    { key: "instagram", href: INSTAGRAM,                         value: "instagram.com/burakkrcy_",     copy: INSTAGRAM, external: true },
];

const COPIED_FOR = 2200;   // milliseconds the page says that something was copied

export default function ContactIndex({ t }: { t: (typeof contactPageContent)["tr"] }) {
    const [copied, setCopied] = useState<ContactKey | null>(null);

    const signCanvasRef = useRef<HTMLCanvasElement>(null);
    const signRef = useRef<Sign | null>(null);
    const timerRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        const signCanvas = signCanvasRef.current;
        if (!signCanvas) return;

        const sign = createSign(signCanvas, t.greeting);
        signRef.current = sign;
        return () => {
            window.clearTimeout(timerRef.current);
            sign.destroy();
        };
    }, [t.greeting]);

    const copy = async ({ key, copy: text }: Contact) => {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            return;   // the browser did not allow it: do not say it was copied
        }
        setCopied(key);
        signRef.current?.write(t.copied, true);
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => {
            setCopied(null);
            signRef.current?.write(t.greeting);
        }, COPIED_FOR);
    };

    return (
        <section className={styles.contactPage}>
            <div className={styles.content}>

                <header>
                    <h1 className={styles.greeting}>
                        <span className={styles.hidden}>{t.greeting}</span>
                        <canvas ref={signCanvasRef} className={styles.sign} aria-hidden="true"/>
                    </h1>
                    <p className={styles.intro}>{t.intro}</p>
                </header>

                <ul>
                    {contacts.map((contact) => (
                        <li key={contact.key} className={styles.row}>
                            <a
                                href={contact.href}
                                className={styles.link}
                                target={contact.external ? "_blank" : undefined}
                                rel={contact.external ? "noopener noreferrer" : undefined}
                            >
                                <span className={styles.name}>
                                    <LogoIcon name={contact.key} className={styles.logo}/>
                                    {t.labels[contact.key]}
                                </span>
                                <span className={styles.value}>{contact.value}</span>
                            </a>
                            <button
                                type="button"
                                className={styles.copy}
                                aria-label={`${t.copy}: ${t.labels[contact.key]}`}
                                title={t.copy}
                                onClick={() => copy(contact)}
                            >
                                <CopyDots done={copied === contact.key}/>
                            </button>
                        </li>
                    ))}
                </ul>

                <p role="status" className={styles.hidden}>{copied && `${t.copied}: ${t.labels[copied]}`}</p>

            </div>
        </section>
    );
}
