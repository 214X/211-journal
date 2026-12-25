/*
 * A field of dots that draws headphones, three gears and a light bulb in 3D, one after the other.
 * On a change the dots swirl into one ball in the middle, and the ball unfolds into the next picture.
 * The picture stands behind the title, the texts and the card.
 */
import { pictures, SIDE, STEP } from "./pictures";

type Options = {
    canvas: HTMLCanvasElement;
    title: HTMLElement;
    /** The dots move away from the pointer anywhere in here. */
    area: HTMLElement;
    /** Called when the dots move on to the next picture by themselves. */
    onTurn: (picture: number) => void;
};

export type Dots = {
    /** Shows a picture someone picked. It stays longer than the ones that come by themselves. */
    show: (picture: number) => void;
    /** Keeps the current picture for as long as it is on. */
    wait: (on: boolean) => void;
    destroy: () => void;
};

const CENTER = (SIDE - 1) / 2;    // the row and the column in the middle
const GAP = 4;                    // the quiet field is every fourth dot
const TURN = 6.5;                 // seconds a picture stays by itself
const PICKED_TURN = 12;           // … and after someone picks it
const GATHER = 0.85;              // seconds the dots take to swirl into the ball
const UNFOLD = 1.2;               // … and to open into the next picture
const SPIN = Math.PI * 1.15;      // how far they turn on the way, each time

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export function createDots({ canvas, title, area, onTurn }: Options): Dots {
    const context = canvas.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const strength = new Float32Array(SIDE * SIDE);    // of every dot right now
    const goals = new Float32Array(SIDE * SIDE);       // … and what it is on its way to
    const inRed = new Uint8Array(SIDE * SIDE);         // 1 for a red dot; it keeps its color while it fades out
    const lit = new Float32Array(SIDE * SIDE * 4);     // the picture's dots in this frame: x, y, strength, red or not

    let clock = 0, last = 0, frame = 0, visible = false;
    let night = false, odd = 0, drawn = -1;   // the dark theme; whose turn it is of the two halves; the last picture drawn
    let current = 0, previous = 0;
    let shownSince = 0;            // the clock when the picture on screen came, so each one always starts the same way
    let changedAt = -9;            // the clock when the last change started; long ago means "at rest"
    let turningBack = false;       // the change started before the last picture was fully open
    let shownFor = 0, stay = TURN, waiting = false;

    /* ---- sizes and colors, only read when they change ---- */
    let width = 0, titleBottom = 0;
    let field = "", foreground = "", accent = "";

    function measure() {
        const box = canvas.getBoundingClientRect();
        width = box.width;
        titleBottom = title.getBoundingClientRect().bottom - box.top;
        const pixels = Math.round(width * Math.min(2, window.devicePixelRatio || 1));
        if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
    }

    function readColors() {
        night = document.documentElement.dataset.theme === "dark";
        const style = getComputedStyle(canvas);
        field = style.color;
        foreground = style.getPropertyValue("--foreground");
        accent = style.getPropertyValue("--accent-text");
    }

    /* ---- the pointer, in the pictures' own 20 × 20 space ---- */
    let pointerX = 10, pointerY = 10, targetX = 10, targetY = 10, push = 0, near = 0;

    function onPointerMove(event: PointerEvent) {
        const box = canvas.getBoundingClientRect();
        targetX = 10 + ((event.clientX - box.left) / box.width - 0.5) * SIDE * STEP;
        targetY = 10 + ((event.clientY - box.top) / box.height - 0.5) * SIDE * STEP;
        // comes in at the pointer instead of flying there from its last place
        if (!near && push < 0.05) {
            pointerX = targetX;
            pointerY = targetY;
        }
        near = 1;
    }
    const onPointerLeave = () => { near = 0; };

    /* ---- drawing ---- */
    function dot(x: number, y: number, radius: number) {
        context.beginPath();
        context.arc(x, y, radius, 0, 7);
        context.fill();
    }

    function draw(dt: number) {
        if (!width) return;
        const scale = canvas.width / width, cell = width / SIDE, middle = width / 2;
        context.setTransform(scale, 0, 0, scale, 0, 0);
        context.clearRect(0, 0, width, width);

        const follow = 1 - Math.exp(-dt * 9), settle = calm ? 1 : 1 - Math.exp(-dt * 13);
        pointerX += (targetX - pointerX) * follow;
        pointerY += (targetY - pointerY) * follow;
        push += (near - push) * follow;

        const age = clock - changedAt;
        const gathering = !calm && age < GATHER;
        const progress = calm ? 1 : gathering ? age / GATHER : clamp((age - GATHER) / UNFOLD);
        const moving = gathering || progress < 1;
        const shown = gathering ? previous : current, picture = pictures[shown];

        // the models take time to work out, so each frame does every second dot; a new picture does them all
        const every = calm || dt === 0 || dt === 1 || shown !== drawn;
        if (shown !== drawn) shownSince = clock;
        drawn = shown;
        odd = 1 - odd;

        let count = 0;
        context.fillStyle = field;
        for (let row = 0; row < SIDE; row++) for (let column = 0; column < SIDE; column++) {
            const n = row * SIDE + column;
            const x = 10 + (column - CENTER) * STEP, y = 10 + (row - CENTER) * STEP, r = Math.hypot(x - 10, y - 10);

            const dx = x - pointerX, dy = y - pointerY, distance = Math.hypot(dx, dy) || 1;
            const away = push * Math.exp(-distance * distance * 0.09) * width / 28;
            let px = (column + 0.5) * cell + dx / distance * away;
            let py = (row + 0.5) * cell + dy / distance * away;

            // the quiet field stays where it is; a ring runs over it when the ball opens.
            // it fades towards the corners and leaves the title alone
            const fade = clamp((11.5 - r) / 4.5);
            const free = (row - CENTER) % GAP === 0 && (column - CENTER) % GAP === 0 && (moving || strength[n] < 0.05);   // not under the picture
            if (free && fade > 0.02 && py > titleBottom + cell * 0.6) {
                const front = (age - GATHER) * 24 - r;
                const ring = !calm && age > GATHER && age < GATHER + 1 ? Math.exp(-front * front * 0.3) : 0;
                const swell = calm ? 0 : 0.5 + 0.5 * Math.sin(r * 0.9 - clock * 1.6);
                context.globalAlpha = Math.min(1, fade * (0.75 + ring));
                dot(px, py, cell * (0.2 + 0.08 * swell + 0.23 * ring));
            }

            // the picture: during a change every dot travels on its own spiral, the outer ones a little later
            if (every || (row + column) % 2 === odd) {
                const { ink, red } = picture(x, y, clock - shownSince, night);
                goals[n] = ink;
                // a strong red dot on its way to pale paper stays red until it is pale, or it would flash
                if (ink && (red || every || strength[n] < ink + 0.1)) inRed[n] = red ? 1 : 0;
            }
            strength[n] = moving ? goals[n] : strength[n] + (goals[n] - strength[n]) * settle;
            let v = strength[n];
            if (v <= 0.03) continue;
            if (moving) {
                const delay = r / 13 * 0.38;
                let out, turn;   // out: 0 in the ball, 1 in place
                if (gathering && !turningBack) {
                    const e = clamp((progress - delay) / 0.62);
                    out = 1 - e * e * e;
                    turn = SPIN * e * e;
                } else {
                    const e = clamp(((gathering ? 1 - progress : progress) - 0.38 + delay) / 0.62), o = 1 - e;
                    out = 1 - o * o * o * (1 - e * 0.9);
                    turn = -SPIN * o * o * o;
                }
                out = 0.05 + 0.95 * out;
                const cos = Math.cos(turn) * out, sin = Math.sin(turn) * out;
                const fromX = px - middle, fromY = py - middle;
                px = middle + fromX * cos - fromY * sin;
                py = middle + fromX * sin + fromY * cos;
                v += (0.95 - v) * (1 - out) * 0.7;
            }
            lit[count++] = px;
            lit[count++] = py;
            lit[count++] = v;
            lit[count++] = inRed[n];
        }

        for (let i = 0; i < count; i += 4) {
            context.globalAlpha = lit[i + 2];
            context.fillStyle = lit[i + 3] ? accent : foreground;
            dot(lit[i], lit[i + 1], cell * (0.22 + 0.22 * lit[i + 2]));
        }
        context.globalAlpha = 1;
    }

    /* ---- whose turn it is ---- */
    function change(to: number, seconds: number) {
        shownFor = 0;
        stay = seconds;
        if (to === current) return;

        const age = clock - changedAt;
        if (age >= GATHER) {
            // a picture that is still opening turns back from where it is
            const opened = Math.min(1, (age - GATHER) / UNFOLD);
            turningBack = opened < 1;
            previous = current;
            changedAt = clock - GATHER * (1 - opened);
        }
        current = to;   // while the dots are still gathering, only the next picture changes
        if (calm) draw(1);
    }

    function tick(now: number) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        clock += dt;
        if (!waiting) shownFor += dt;
        if (shownFor >= stay) {
            change((current + 1) % pictures.length, TURN);
            onTurn(current);
        }
        draw(dt);
        frame = visible ? requestAnimationFrame(tick) : 0;
    }

    /* ---- nothing runs while the dots are off screen ---- */
    const onScreen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible || frame || calm) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    });
    const onResize = new ResizeObserver(() => {
        measure();
        draw(1);
    });
    const onTheme = new MutationObserver(() => {
        readColors();
        draw(0);
    });

    readColors();
    onScreen.observe(canvas);
    [canvas, title].forEach((element) => onResize.observe(element));
    onTheme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    area.addEventListener("pointermove", onPointerMove);
    area.addEventListener("pointerleave", onPointerLeave);
    area.addEventListener("pointercancel", onPointerLeave);

    return {
        show: (picture) => change(picture, PICKED_TURN),
        wait: (on) => { waiting = on; },
        destroy() {
            cancelAnimationFrame(frame);
            visible = false;
            onScreen.disconnect();
            onResize.disconnect();
            onTheme.disconnect();
            area.removeEventListener("pointermove", onPointerMove);
            area.removeEventListener("pointerleave", onPointerLeave);
            area.removeEventListener("pointercancel", onPointerLeave);
        },
    };
}
