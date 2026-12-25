/* An icon made of dots, for the cards at the end of the home page. Like the signs on the other pages
   (createSign.ts), a red Mexican wave runs through it again and again, and its dots move away from the pointer. */

export type IconName = "blog" | "gallery" | "contact";

/* the navbar's icons, on the same 24 × 24 grid: what is filled, and the lines cut out of it */
const ICONS: Record<IconName, { solid: string[]; cuts: { line: string; width: number }[] }> = {
    blog: {
        solid: ["M5.6 1.8H14.6L20 7.2V20.6A1.6 1.6 0 0 1 18.4 22.2H5.6A1.6 1.6 0 0 1 4 20.6V3.4A1.6 1.6 0 0 1 5.6 1.8Z"],
        cuts: [
            { line: "M14 1V7.4H20.6", width: 1.3 },
            { line: "M7.8 10.8H16.2M7.8 14.4H16.2M7.8 18H12.8", width: 1.9 },
        ],
    },
    gallery: {
        solid: [
            "M3.5 4.1H6.7V9.1H3.5Z",
            "M9.6 6.2L10.6 3.8H17.9L18.9 6.2H21.2a1.4 1.4 0 0 1 1.4 1.4V18.8a1.4 1.4 0 0 1 -1.4 1.4H2.8a1.4 1.4 0 0 1 -1.4 -1.4V7.6a1.4 1.4 0 0 1 1.4 -1.4ZM11.2 4.3V6.5H17.3V4.3ZM8.1 13.4a6.3 6.3 0 1 0 12.6 0a6.3 6.3 0 1 0 -12.6 0Z",
            "M11.4 11.4H17.4V15.5H11.4Z",
        ],
        cuts: [],
    },
    contact: {
        solid: ["M5 2.6H19A3 3 0 0 1 22 5.6V15.6A3 3 0 0 1 19 18.6H11.4L6.2 22.4V18.6H5A3 3 0 0 1 2 15.6V5.6A3 3 0 0 1 5 2.6Z"],
        cuts: [{ line: "M6 6.8V14.4M10.6 6.8V14.4M6 10.6H10.6M14.2 10.6V14.4M14.2 7V7.01M17.9 6.8V11.2M17.9 14.4V14.41", width: 2 }],
    },
};

const SIDE = 30;          // dots in a row
const HEADROOM = 2;       // empty rows above the icon, room for the wave: same as in .icon (Guide.module.css)
const SAMPLES = 8;        // every dot looks at 8 × 8 pixels of the icon

const WAVE_EVERY = 3;     // seconds from one wave to the next
const WAVE_TIME = 1.6;    // seconds a wave takes to cross the icon
const WAVE_REACH = 7;     // columns that are up on each side of the wave's top
const WAVE_LIFT = 2;      // rows the dots rise
const RED_REACH = 20;     // columns over which the wave's red fades out on each side: wider than the wave itself
const NEXT_ICON = 0.6;    // seconds until the wave reaches the next card

const AWAY = -999;        // where the pointer is when it is not on the icon

/** 1 at the middle of the wave, falling softly to 0 at a distance of 1. */
const hill = (distance: number) => distance > 1 ? 0 : 0.5 + 0.5 * Math.cos(distance * Math.PI);

/** Tells which dots the icon lights. */
function readIcon(name: IconName): boolean[] {
    const size = SIDE * SAMPLES;
    const page = document.createElement("canvas");
    page.width = page.height = size;
    const ink = page.getContext("2d", { willReadFrequently: true })!;
    ink.scale(size / 24, size / 24);
    ink.lineCap = ink.lineJoin = "round";

    ink.lineWidth = 0.9;   // only rounds the corners
    for (const shape of ICONS[name].solid) {
        const path = new Path2D(shape);
        ink.fill(path, "evenodd");
        ink.stroke(path);
    }
    ink.globalCompositeOperation = "destination-out";
    for (const { line, width } of ICONS[name].cuts) {
        ink.lineWidth = width;
        ink.stroke(new Path2D(line));
    }

    const pixels = ink.getImageData(0, 0, size, size).data;
    return Array.from({ length: SIDE * SIDE }, (_, n) => {
        const left = (n % SIDE) * SAMPLES, top = Math.floor(n / SIDE) * SAMPLES;
        let sum = 0;
        for (let y = 0; y < SAMPLES; y++) for (let x = 0; x < SAMPLES; x++) {
            sum += pixels[((top + y) * size + left + x) * 4 + 3];
        }
        return sum / (255 * SAMPLES * SAMPLES) > 0.5;
    });
}

/** Draws the icon on the canvas and keeps it moving. It turns red while its card is pointed at.
    `turn` is the card's place in the list: the wave goes from card to card. Returns the cleanup. */
export function createDotIcon(canvas: HTMLCanvasElement, name: IconName, turn: number): () => void {
    const context = canvas.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const card = canvas.closest("a");
    const lit = readIcon(name);

    let pointerX = AWAY, pointerY = AWAY;
    let glow = 0;   // how red the whole icon is, 0 to 1
    let field = "", foreground = "", accent = "";
    let visible = false, frame = 0, last = 0;

    function draw(now: number) {
        const width = canvas.clientWidth;
        if (!width) return;
        const scale = canvas.width / width, cell = width / SIDE;
        context.setTransform(scale, 0, 0, scale, 0, HEADROOM * cell * scale);
        context.clearRect(0, -HEADROOM * cell, width, width + HEADROOM * cell);

        // the page's own clock, so the cards stay in step; the wave starts before the icon and ends after it
        const clock = now / 1000 - turn * NEXT_ICON + WAVE_EVERY;
        const waveAt = (clock % WAVE_EVERY) / WAVE_TIME * (SIDE + 2 * RED_REACH) - RED_REACH;

        for (let row = 0; row < SIDE; row++) for (let column = 0; column < SIDE; column++) {
            const on = lit[row * SIDE + column];
            const x = (column + 0.5) * cell, y = (row + 0.5) * cell;
            const dx = x - pointerX, dy = y - pointerY, distance = Math.hypot(dx, dy) || 1;
            const push = Math.exp(-((distance / cell) ** 2) * 0.03) * cell * 1.3;

            const fromWave = Math.abs(column - waveAt);
            const wave = calm || !on ? 0 : hill(fromWave / WAVE_REACH);
            const red = calm || !on ? 0 : hill(fromWave / RED_REACH);

            context.globalAlpha = on ? 1 : 0.35;   // the empty places stay faint
            context.fillStyle = on ? foreground : field;
            context.beginPath();
            context.arc(x + dx / distance * push, y + dy / distance * push - wave * WAVE_LIFT * cell, cell * (on ? 0.42 : 0.17), 0, 7);
            context.fill();
            const redness = on ? Math.max(glow, red) : 0;
            if (redness > 0) {   // over the dot's own color, so it fades in and out
                context.globalAlpha = redness;
                context.fillStyle = accent;
                context.fill();
            }
        }
        context.globalAlpha = 1;
    }

    const isPointedAt = () => card?.matches(":hover, :focus-visible") ?? false;

    /** Draws the icon as it is right now, outside the animation. */
    function redraw() {
        if (calm) glow = isPointedAt() ? 1 : 0;
        draw(performance.now());
    }

    /** Reads the theme's colors again. */
    function recolor() {
        const style = getComputedStyle(canvas);
        field = style.color;
        foreground = style.getPropertyValue("--foreground");
        accent = style.getPropertyValue("--accent-text");
        redraw();
    }

    function resize() {
        const density = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(canvas.clientWidth * density);
        canvas.height = Math.round(canvas.clientHeight * density);
        redraw();
    }

    function tick(now: number) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        glow += ((isPointedAt() ? 1 : 0) - glow) * (1 - Math.exp(-dt * 14));
        draw(now);
        frame = visible ? requestAnimationFrame(tick) : 0;
    }

    /* nothing runs while the icon is off screen */
    const onScreen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible || frame || calm) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    });
    const onResize = new ResizeObserver(resize);
    const onTheme = new MutationObserver(recolor);

    const listeners = new AbortController();
    const { signal } = listeners;
    if (calm) {   // no animation follows the pointer: the icon only changes color
        for (const type of ["pointerenter", "pointerleave", "focus", "blur"]) card?.addEventListener(type, redraw, { signal });
    } else {
        const leave = () => { pointerX = pointerY = AWAY; };
        canvas.addEventListener("pointermove", (event) => {
            const box = canvas.getBoundingClientRect();
            pointerX = event.clientX - box.left;
            pointerY = event.clientY - box.top - HEADROOM * box.width / SIDE;
        }, { signal });
        canvas.addEventListener("pointerleave", leave, { signal });
        canvas.addEventListener("pointercancel", leave, { signal });
    }

    recolor();
    onScreen.observe(canvas);
    onResize.observe(canvas);
    onTheme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
        visible = false;
        cancelAnimationFrame(frame);
        onScreen.disconnect();
        onResize.disconnect();
        onTheme.disconnect();
        listeners.abort();
    };
}
