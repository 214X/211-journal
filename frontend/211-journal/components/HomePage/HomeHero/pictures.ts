/*
 * The three pictures the dots draw. Each one says how strong the dot at (x, y) is, from 0 to 1,
 * at the time t in seconds, in a space of 20 × 20 with y pointing down.
 */
type Picture = {
    ink: (x: number, y: number, t: number) => number;
    /** The part that is printed in red. */
    red: (x: number, y: number, t: number) => boolean;
};

/** Distance between two dots. */
export const STEP = 20 / 28;

/** Distance to the line from (ax, ay) to (bx, by). */
function toLine(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
    const u = bx - ax, v = by - ay;
    const s = Math.max(0, Math.min(1, ((x - ax) * u + (y - ay) * v) / (u * u + v * v)));
    return Math.hypot(x - ax - u * s, y - ay - v * s);
}

/** Distance to a rounded box around (cx, cy), negative inside it. w and h are half sizes. */
function toBox(x: number, y: number, cx: number, cy: number, w: number, h: number, r: number) {
    const p = Math.abs(x - cx) - w + r, q = Math.abs(y - cy) - h + r;
    return Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - r;
}

/** Turns a distance to a shape into the strength of a dot, with a soft edge. */
const soft = (distance: number) => Math.max(0, Math.min(1, 0.5 - distance * 1.5));

/** Headphones nodding to the beat, with an equalizer between the cups. */
const headphones: Picture = {
    ink(x, y, t) {
        y -= Math.sin(t * 4.4) * 0.22;
        const band = y < 11 ? soft(Math.abs(Math.hypot(x - 10, y - 10.8) - 8.3) - 0.85) : 0;
        const cups = soft(Math.min(toBox(x, y, 2.6, 14.4, 2.1, 3.9, 1.5), toBox(x, y, 17.4, 14.4, 2.1, 3.9, 1.5)));

        const bar = Math.round((x - 10) / (2 * STEP));   // -2 … 2, from left to right
        if (Math.abs(bar) > 2) return Math.max(band, cups);
        const beat = Math.abs(Math.sin(t * 2.9 + bar * 1.7) * Math.cos(t * 1.3 + bar * 0.9));
        const height = 0.7 + 3.3 * beat * (1 - Math.abs(bar) * 0.16);
        return Math.max(band, cups, soft(toBox(x, y, 10 + bar * 2 * STEP, 13.6, 0.36, height, 0.3)));
    },
    red: (x, y) => Math.abs(x - 10) < 4 && y > 7,
};

/** The code sign: the brackets breathe, the slash leans. */
const code: Picture = {
    ink(x, y, t) {
        const s = (Math.sin(t * 2.2) * 0.5 + 0.5) * 1.3;
        const angle = 1.3 + Math.sin(t * 2.2) * 0.1;
        const c = Math.cos(angle) * 7.8, q = Math.sin(angle) * 7.8;
        return soft(Math.min(
            toLine(x, y, 5.2 - s, 4.7, 1.5 - s * 0.6, 10), toLine(x, y, 1.5 - s * 0.6, 10, 5.2 - s, 15.3),
            toLine(x, y, 14.8 + s, 4.7, 18.5 + s * 0.6, 10), toLine(x, y, 18.5 + s * 0.6, 10, 14.8 + s, 15.3),
            toLine(x, y, 10 - c, 10 + q, 10 + c, 10 - q),
        ) - 0.85);
    },
    red: (x) => Math.abs(x - 10) < 4,
};

const LINES = [   // where the page's lines are and how long they get
    { y: 10, length: 9.6 },
    { y: 12.86, length: 9.6 },
    { y: 15.71, length: 5.6 },
];
const PAGE_TIME = 6;   // seconds to write the page; the last half second wipes it
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** What is written at (x, y) on the page: the red cursor, a line, or nothing. */
function writing(x: number, y: number, t: number): "cursor" | "line" | null {
    const i = LINES.findIndex((line) => Math.abs(y - line.y) < 0.75);
    if (i < 0) return null;

    const now = t % PAGE_TIME;
    const written = clamp((now - 0.2 - i * 1.5) / 1.4), kept = 1 - clamp((now - 5.5) / 0.45);
    const end = 5.2 + LINES[i].length * written * kept;
    // the cursor stays at the end of the last line and blinks
    const blinks = i === LINES.length - 1 && (t * 2.4) % 1 < 0.6;
    const cursorOn = written > 0 && now < 5.5 && (written < 1 || blinks);
    if (cursorOn && Math.abs(x - end - 0.75) < 0.72) return "cursor";
    return x > 5 && x < end ? "line" : null;
}

const isFold = (x: number, y: number) => x > 13 && y < 6.73;

/** A solid page with a red folded corner. The lines are cut out of it, behind a red cursor. */
const page: Picture = {
    ink(x, y, t) {
        const corner = (x - y - 10.77) * Math.SQRT1_2;   // cuts the top right corner off
        if (Math.max(toBox(x, y, 10, 10, 7.6, 8, 1.1), corner) > 0.1) return 0;
        if (isFold(x, y)) return 1;
        if (x > 12.2 && y < 7.53) return 0;              // the gap around the fold
        return writing(x, y, t) === "line" ? 0 : 1;
    },
    red: (x, y, t) => isFold(x, y) || writing(x, y, t) === "cursor",
};

export const pictures = [headphones, code, page];
