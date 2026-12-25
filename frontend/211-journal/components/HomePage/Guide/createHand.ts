/* A small waving hand made of dots, with a red cuff. Its dots move away from the pointer. */

const SIDE = 44;          // dots in a row
const SAMPLES = 3;        // every dot looks at 3 × 3 pixels of the hand
const PUSH = 2.4;         // how far the pointer pushes a dot, in dots …
const PUSH_REACH = 5.5;   // … and how far around it

/* lines of the hand, on a square of side 1 whose origin is the middle of the wrist: x1, y1, x2, y2, width */
const FINGERS = [
    [-0.125, -0.42, -0.195, -0.68, 0.084],
    [-0.043, -0.44, -0.066, -0.79, 0.088],
    [0.045, -0.44, 0.062, -0.77, 0.088],
    [0.128, -0.42, 0.182, -0.66, 0.078],
    [-0.12, -0.24, -0.3, -0.42, 0.092],   // the thumb
];
const WRIST = [0, -0.2, 0, -0.1, 0.2];
const CUFF = [-0.1, -0.055, 0.1, -0.055, 0.11];

const AWAY = -999;        // where the pointer is when it is not on the hand

/** Draws the hand on the canvas and keeps it waving. Returns the cleanup. */
export function createHand(canvas: HTMLCanvasElement): () => void {
    const context = canvas.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const page = document.createElement("canvas");
    const ink = page.getContext("2d", { willReadFrequently: true })!;
    let swing = 0, pointerX = AWAY, pointerY = AWAY;
    let foreground = "", accent = "";
    let visible = false, frame = 0, last = 0;

    function line([x1, y1, x2, y2, width]: number[]) {
        ink.lineWidth = width;
        ink.beginPath();
        ink.moveTo(x1, y1);
        ink.lineTo(x2, y2);
        ink.stroke();
    }

    /** Draws the hand's shape on a small hidden canvas; its red parts are the cuff. */
    function drawShape(size: number, angle: number) {
        if (page.width !== size) page.width = page.height = size;
        ink.setTransform(1, 0, 0, 1, 0, 0);
        ink.clearRect(0, 0, size, size);
        ink.translate(size * 0.5, size * 0.97);
        ink.rotate(angle);
        ink.scale(-size, size);   // mirrored: the thumb points at the words
        ink.lineCap = "round";
        ink.strokeStyle = ink.fillStyle = "#000";
        ink.beginPath();
        ink.roundRect(-0.175, -0.47, 0.35, 0.33, 0.1);
        ink.fill();
        line(WRIST);
        FINGERS.forEach(line);
        ink.strokeStyle = "#f00";
        line(CUFF);
        return ink.getImageData(0, 0, size, size).data;
    }

    function draw() {
        const width = canvas.clientWidth;
        if (!width) return;
        const scale = canvas.width / width, cell = width / SIDE, size = SIDE * SAMPLES;
        const pixels = drawShape(size, calm ? 0.1 : Math.sin(swing) * 0.16);
        context.setTransform(scale, 0, 0, scale, 0, 0);
        context.clearRect(0, 0, width, width);

        for (let row = 0; row < SIDE; row++) for (let column = 0; column < SIDE; column++) {
            let ink = 0, red = 0;
            for (let y = 0; y < SAMPLES; y++) for (let x = 0; x < SAMPLES; x++) {
                const i = ((row * SAMPLES + y) * size + column * SAMPLES + x) * 4;
                ink += pixels[i + 3];
                red += pixels[i];
            }
            if (ink / (255 * SAMPLES * SAMPLES) <= 0.4) continue;
            const homeX = (column + 0.5) * cell, homeY = (row + 0.5) * cell;
            const dx = homeX - pointerX, dy = homeY - pointerY, distance = Math.hypot(dx, dy) || 1;
            const push = Math.exp(-((distance / (cell * PUSH_REACH)) ** 2)) * cell * PUSH;
            context.fillStyle = red > ink / 2 ? accent : foreground;
            context.beginPath();
            context.arc(homeX + dx / distance * push, homeY + dy / distance * push, cell * 0.4, 0, 7);
            context.fill();
        }
    }

    /** Reads the theme's colors again. */
    function recolor() {
        const style = getComputedStyle(canvas);
        foreground = style.getPropertyValue("--foreground");
        accent = style.getPropertyValue("--accent-text");
        draw();
    }

    function resize() {
        canvas.width = canvas.height = Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1));
        draw();
    }

    function tick(now: number) {
        swing += Math.min(0.05, (now - last) / 1000) * (pointerX === AWAY ? 2.4 : 5);   // faster while pointed at
        last = now;
        draw();
        frame = visible ? requestAnimationFrame(tick) : 0;
    }

    /* nothing runs while the hand is off screen */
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
    const leave = () => { pointerX = pointerY = AWAY; };
    canvas.addEventListener("pointermove", (event) => {
        const box = canvas.getBoundingClientRect();
        pointerX = event.clientX - box.left;
        pointerY = event.clientY - box.top;
    }, { signal });
    canvas.addEventListener("pointerleave", leave, { signal });
    canvas.addEventListener("pointercancel", leave, { signal });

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
