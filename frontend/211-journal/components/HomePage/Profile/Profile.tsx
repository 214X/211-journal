'use client';

import { useEffect, useRef } from "react";

import Typewriter from "@/components/Typewriter/Typewriter";
import ZoomPhoto from "@/components/ZoomPhoto/ZoomPhoto";
import avatar from "@/public/me.jpeg";
import { createOrbit } from "./createOrbit";
import styles from "./Profile.module.css";

type ProfileProps = {
    name: string;
    jobTitle: string;
    closePhoto: string;
};

/* The photo and the name in the middle, with solids made of dots travelling around the photo. */
export default function Profile({ name, jobTitle, closePhoto }: ProfileProps) {
    const areaRef = useRef<HTMLDivElement>(null);
    const backRef = useRef<HTMLCanvasElement>(null);
    const frontRef = useRef<HTMLCanvasElement>(null);
    const photoRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const area = areaRef.current, back = backRef.current, front = frontRef.current, photo = photoRef.current, text = textRef.current;
        if (!area || !back || !front || !photo || !text) return;
        return createOrbit({ area, back, front, photo, text });
    }, []);

    return (
        <div ref={areaRef} className={styles.profile}>
            <canvas ref={backRef} className={styles.dots} aria-hidden="true"/>
            <div ref={photoRef} className={styles.photo}>
                <ZoomPhoto photo={avatar} alt={name} closeLabel={closePhoto} sizes="192px" className={styles.photoButton}/>
            </div>
            <canvas ref={frontRef} className={styles.dots} aria-hidden="true"/>
            <div ref={textRef} className={styles.text}>
                <h1 className={styles.name}>
                    <Typewriter text={name}/>
                </h1>
                <h2 className={styles.jobTitle}>{jobTitle}</h2>
            </div>
        </div>
    );
}
