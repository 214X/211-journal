/*
 * A field of dots that draws headphones, a code sign and a page, one after the other.
 * On a change the dots swirl into one ball in the middle, and the ball unfolds into the next picture.
 * The picture stands in front of the title and spills over the edge of the card.
 */
import { pictures, STEP } from "./pictures";

type Options = {
    canvas: HTMLCanvasElement;
    title: HTMLElement;
    card: HTMLElement;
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

const SIDE = 33;                  // dots in a row, and rows
const TURN = 6.5;                 // seconds a picture stays by itself
const PICKED_TURN = 12;           // … and after someone picks it
const GATHER = 0.85;              // seconds the dots take to swirl into the ball
const UNFOLD = 1.2;               // … and to open into the next picture
const SPIN = Math.PI * 1.15;      // how far they turn on the way, each time

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export function createDots({ canvas, title, card, area, onTurn }: Options): Dots {
    const context = canvas.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const strength = new Float32Array(SIDE * SIDE);    // of every dot right now
    const lit = new Float32Array(SIDE * SIDE * 4);     // the picture's dots in this frame: x, y, strength, red or not

    let clock = 0, last = 0, frame = 0, visible = false;
    let current = 0, previous = 0;
    let changedAt = -9;            // the clock when the last change started; long ago means "at rest"
    let turningBack = false;       // the change started before the last picture was fully open
    let shownFor = 0, stay = TURN, waiting = false;

    /* ---- sizes and colors, only read when they change ---- */
    let width = 0, titleBottom = 0;
    let cardBox = { left: 0, top: 0, right: 0, bottom: 0 };
    let field = "", foreground = "", accent = "", background = "";

    function measure() {
        const box = canvas.getBoundingClientRect(), c = card.getBoundingClientRect();
        width = box.width;
        titleBottom = title.getBoundingClientRect().bottom - box.top;
        cardBox = { left: c.left - box.left, top: c.top - box.top, right: c.right - box.left, bottom: c.bottom - box.top };
        const pixels = Math.round(width * Math.min(2, window.devicePixelRatio || 1));
        if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
    }

    function readColors() {
        const style = getComputedStyle(canvas);
        field = style.color;
        foreground = style.getPropertyValue("--foreground");
        accent = style.getPropertyValue("--accent-text");
        background = style.getPropertyValue("--background");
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
        const picture = pictures[gathering ? previous : current];

        let count = 0;
        context.fillStyle = field;
        for (let row = 0; row < SIDE; row++) for (let column = 0; column < SIDE; column++) {
            const n = row * SIDE + column;
            const x = 10 + (column - 16) * STEP, y = 10 + (row - 16) * STEP, r = Math.hypot(x - 10, y - 10);

            const dx = x - pointerX, dy = y - pointerY, distance = Math.hypot(dx, dy) || 1;
            const away = push * Math.exp(-distance * distance * 0.09) * cell * 1.5;
            let px = (column + 0.5) * cell + dx / distance * away;
            let py = (row + 0.5) * cell + dy / distance * away;

            // the quiet field stays where it is; a ring runs over it when the ball opens.
            // it fades towards the corners and leaves the title and the card alone
            const fade = clamp((11.5 - r) / 4.5);
            const onCard = px > cardBox.left - cell * 0.3 && px < cardBox.right && py > cardBox.top - cell * 0.3 && py < cardBox.bottom;
            if (fade > 0.02 && py > titleBottom + cell * 0.6 && !onCard) {
                const front = (age - GATHER) * 24 - r;
                const ring = !calm && age > GATHER && age < GATHER + 1 ? Math.exp(-front * front * 0.3) : 0;
                const swell = calm ? 0 : 0.5 + 0.5 * Math.sin(r * 0.9 - clock * 1.6);
                context.globalAlpha = Math.min(1, fade * (0.75 + ring));
                dot(px, py, cell * (0.12 + 0.045 * swell + 0.13 * ring));
            }

            // the picture: during a change every dot travels on its own spiral, the outer ones a little later
            const goal = picture.ink(x, y, clock);
            strength[n] = moving ? goal : strength[n] + (goal - strength[n]) * settle;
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
            lit[count++] = picture.red(x, y, clock) ? 1 : 0;
        }

        // a thin gap in the page's color keeps the dots apart from the title's letters
        context.globalAlpha = 1;
        context.fillStyle = background;
        for (let i = 0; i < count; i += 4) {
            if (lit[i + 1] < titleBottom + cell * 0.5 && lit[i + 2] > 0.35) dot(lit[i], lit[i + 1], cell * (0.2 + 0.42 * lit[i + 2]));
        }
        for (let i = 0; i < count; i += 4) {
            context.globalAlpha = Math.min(1, lit[i + 2] * 1.7);
            context.fillStyle = lit[i + 3] ? accent : foreground;
            dot(lit[i], lit[i + 1], cell * (0.09 + 0.31 * lit[i + 2]));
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
    [canvas, title, card].forEach((element) => onResize.observe(element));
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
