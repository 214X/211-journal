/* Solid icons drawn for the navbar on a 24×24 grid. The thin stroke only rounds the corners.
   The class names on the moving parts are animated on hover in Navbar.module.css. */

import { useId } from "react";
import styles from "./Navbar.module.css";

const svgProps = {
    viewBox: "0 0 24 24",
    fill: "currentColor",
    fillRule: "evenodd",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: styles.icon,
    "aria-hidden": true,
} as const;

export function HomeIcon() {
    return (
        <svg {...svgProps}>
            {/* walls and roof, with the round window and the door left open */}
            <path d="M12 1.4L1 10.3H2.9V22.5H7.3V16.2H16.7V22.5H21.1V10.3H23ZM8.3 8.2a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" />
            <path className={styles.chimney} strokeWidth={0.8} d="M18.5 0.7H21.5V4.8L18.5 2.4Z" />
            {/* swings shut and open again on hover, hidden otherwise */}
            <rect className={styles.door} x="9.1" y="18.1" width="5.8" height="5.1" rx="0.6" stroke="none" />
        </svg>
    );
}

export function BlogsIcon() {
    const cutouts = useId();   // the icon is on the page twice: in the navbar and in the mobile menu

    return (
        <svg {...svgProps} strokeWidth={1}>
            {/* what is black here is cut out of the page: the folded corner and the lines of text */}
            <mask id={cutouts} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24" fill="none" stroke="#000">
                <rect width="24" height="24" fill="#fff" stroke="none" />
                <path strokeWidth="1.3" d="M14 1V7.4H20.6" />
                <g strokeWidth="1.9">
                    <path className={styles.textLine} pathLength={1} d="M7.8 10.8H16.2" />
                    <path className={styles.textLine} pathLength={1} d="M7.8 14.4H16.2" />
                    <path className={styles.textLine} pathLength={1} d="M7.8 18H12.8" />
                </g>
            </mask>
            <path mask={`url(#${cutouts})`} d="M5.6 1.8H14.6L20 7.2V20.6A1.6 1.6 0 0 1 18.4 22.2H5.6A1.6 1.6 0 0 1 4 20.6V3.4A1.6 1.6 0 0 1 5.6 1.8Z" />
        </svg>
    );
}

export function GalleryIcon() {
    return (
        <svg {...svgProps} strokeWidth={0.8}>
            {/* the shutter button goes down into the body, so it is drawn behind it */}
            <rect className={styles.shutterButton} x="3.5" y="4.1" width="3.2" height="5" rx="0.3" />
            {/* body, with the viewfinder window and the lens left open */}
            <path d="M9.6 6.2L10.6 3.8H17.9L18.9 6.2H21.2a1.4 1.4 0 0 1 1.4 1.4V18.8a1.4 1.4 0 0 1 -1.4 1.4H2.8a1.4 1.4 0 0 1 -1.4 -1.4V7.6a1.4 1.4 0 0 1 1.4 -1.4ZM11.2 4.3V6.5H17.3V4.3ZM8.1 13.4a6.3 6.3 0 1 0 12.6 0a6.3 6.3 0 1 0 -12.6 0Z" />
            <rect className={styles.viewfinder} x="11.6" y="4.7" width="5.3" height="1.4" stroke="none" />
            <rect className={styles.shutter} x="11" y="11" width="6.8" height="4.9" rx="0.5" stroke="none" />
        </svg>
    );
}

export function ContactIcon() {
    const cutouts = useId();

    return (
        <svg {...svgProps} strokeWidth={1}>
            {/* what is black here is cut out of the bubble: the three characters of "Hi!" */}
            <mask id={cutouts} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24" fill="none" stroke="#000" strokeWidth="2">
                <rect width="24" height="24" fill="#fff" stroke="none" />
                <g>
                    <path className={styles.letter} d="M6 6.8V14.4M10.6 6.8V14.4M6 10.6H10.6" />
                    <path className={styles.letter} d="M14.2 10.6V14.4M14.2 7V7.01" />
                    <path className={styles.letter} d="M17.9 6.8V11.2M17.9 14.4V14.41" />
                </g>
            </mask>
            <path mask={`url(#${cutouts})`} d="M5 2.6H19A3 3 0 0 1 22 5.6V15.6A3 3 0 0 1 19 18.6H11.4L6.2 22.4V18.6H5A3 3 0 0 1 2 15.6V5.6A3 3 0 0 1 5 2.6Z" />
        </svg>
    );
}
