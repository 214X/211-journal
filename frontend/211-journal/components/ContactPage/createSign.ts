/*
 * A wide sign made of dots that writes a word. A new word comes in from left to right,
 * and the dots move away from the pointer. Again and again a red Mexican wave runs through
 * the word: its dots stand up, turn red and sit down.
 */

export type Sign = {
    /** Writes another word, in red if `red` is on. */
    write: (word: string, red?: boolean) => void;
    destroy: () => void;
};

const ROWS = 23;         // at least; a narrow sign gets more, smaller dots so its words stay readable
const MIN_COLUMNS = 112;
const SAMPLES = 4;       // every dot looks at 4 × 4 pixels of the word
const SWEEP = 0.5;       // seconds a new word takes to reach the right end

const WAVE_EVERY = 3;    // seconds from one wave to the next
const WAVE_TIME = 1.8;   // seconds a wave takes to cross the word
const WAVE_REACH = 10;   // columns that are up on each side of the wave's top
const WAVE_LIFT = 2.5;   // rows the dots rise
const RED_REACH = 28;    // columns over which the wave's red fades out on each side: wider than the wave itself
const HEADROOM = 0.2;    // empty space above the sign for the wave, as a share of its height: same as in the .sign classes

/** 1 at the middle of the wave, falling softly to 0 at a distance of 1. */
const hill = (distance: number) => distance > 1 ? 0 : 0.5 + 0.5 * Math.cos(distance * Math.PI);

export function createSign(canvas: HTMLCanvasElement, firstWord: string): Sign {
    const context = canvas.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let word = firstWord, red = false, destroyed = false;
    let width = 0, height = 0, top = 0, cell = 1, columns = 0, rows = ROWS;
    let wordEnd = 0;   // the column after the word's last dot
    let goals = new Float32Array(0), strength = new Float32Array(0);   // of every dot: where it goes, and right now
    let clock = 0, last = 0, frame = 0, visible = false, changedAt = -9;
    let field = "", foreground = "", accent = "", family = "";
    let pointerX = -999, pointerY = -999;

    /** Works out which dots the word lights. */
    function readWord() {
        goals = new Float32Array(columns * rows);
        wordEnd = 0;
        if (!columns) return;
        const page = document.createElement("canvas");
        page.width = columns * SAMPLES;
        page.height = rows * SAMPLES;
        const ink = page.getContext("2d", { willReadFrequently: true })!;
        const setSize = (size: number) => { ink.font = `800 ${size}px ${family}`; };

        let size = page.height * 0.92;
        setSize(size);
        size = Math.min(size, size * page.width * 0.97 / ink.measureText(word).width);   // a long word gets smaller
        setSize(size);
        ink.fillText(word, 2, page.height / 2 + size * 0.3);

        const pixels = ink.getImageData(0, 0, page.width, page.height).data;
        for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
            let sum = 0;
            for (let y = 0; y < SAMPLES; y++) for (let x = 0; x < SAMPLES; x++) {
                sum += pixels[((row * SAMPLES + y) * page.width + column * SAMPLES + x) * 4 + 3];
            }
            goals[row * columns + column] = sum / (255 * SAMPLES * SAMPLES) > 0.42 ? 1 : 0;
            if (goals[row * columns + column]) wordEnd = Math.max(wordEnd, column + 1);
        }
    }

    function measure() {
        width = canvas.clientWidth;
        height = canvas.clientHeight / (1 + HEADROOM);
        top = height * HEADROOM;
        const density = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(width * density);
        canvas.height = Math.round((top + height) * density);
        rows = Math.max(ROWS, Math.ceil(MIN_COLUMNS * height / (width || 1)));
        cell = height / rows || 1;
        columns = Math.floor(width / cell);
        readWord();
        strength = goals.slice();
    }

    function readStyle() {
        const style = getComputedStyle(canvas);
        field = style.color;
        family = style.fontFamily;
        foreground = style.getPropertyValue("--foreground");
        accent = style.getPropertyValue("--accent-text");
    }

    function draw(dt: number) {
        if (!width) return;
        const scale = canvas.width / width;
        context.setTransform(scale, 0, 0, scale, 0, top * scale);
        context.clearRect(0, -top, width, top + height);

        // the wave starts so far before the word that its red comes in softly, and runs on past the end
        const waveAt = (clock % WAVE_EVERY) / WAVE_TIME * (wordEnd + 2 * WAVE_REACH) - RED_REACH;

        const settle = 1 - Math.exp(-dt * 14);
        for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
            const n = row * columns + column;
            if (calm) strength[n] = goals[n];
            else if (clock - changedAt > column / columns * SWEEP) strength[n] += (goals[n] - strength[n]) * settle;
            const v = strength[n];

            const x = (column + 0.5) * cell, y = (row + 0.5) * cell;
            const dx = x - pointerX, dy = y - pointerY, distance = Math.hypot(dx, dy) || 1;
            const away = Math.exp(-((distance / cell) ** 2) * 0.03) * cell * 1.3;
            const swell = calm ? 0 : 0.04 * Math.sin(column * 0.35 + row * 0.5 - clock * 2);

            const fromWave = Math.abs(column - waveAt);
            const wave = calm ? 0 : v * hill(fromWave / WAVE_REACH);

            context.globalAlpha = 0.35 + 0.65 * v;   // the empty places stay faint, so the word stands out
            context.fillStyle = v < 0.3 ? field : red ? accent : foreground;
            context.beginPath();
            context.arc(x + dx / distance * away, y + dy / distance * away - wave * WAVE_LIFT * cell, cell * (0.13 + swell * (1 - v) + 0.35 * v), 0, 7);
            context.fill();
            const redness = calm ? 0 : v * hill(fromWave / RED_REACH);
            if (redness > 0) {   // over the dot's own color, so it fades in and out
                context.globalAlpha = redness;
                context.fillStyle = accent;
                context.fill();
            }
        }
        context.globalAlpha = 1;
    }

    function tick(now: number) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        clock += dt;
        draw(dt);
        frame = visible ? requestAnimationFrame(tick) : 0;
    }

    function onPointerMove(event: PointerEvent) {
        const box = canvas.getBoundingClientRect();
        pointerX = event.clientX - box.left;
        pointerY = event.clientY - box.top - top;
    }
    const onPointerLeave = () => { pointerX = pointerY = -999; };

    /* nothing runs while the sign is off screen */
    const onScreen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible || frame || calm) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    });
    const onResize = new ResizeObserver(() => {
        measure();
        draw(0);
    });
    const onTheme = new MutationObserver(() => {
        readStyle();
        draw(0);
    });

    readStyle();
    onScreen.observe(canvas);
    onResize.observe(canvas);
    onTheme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointercancel", onPointerLeave);

    // the word was measured with a fallback font if the real one was still on its way
    document.fonts.load(`800 40px ${family}`, word).then(() => {
        if (destroyed) return;
        measure();
        draw(0);
    }).catch(() => { /* the fallback font stays */ });

    return {
        write(next, inRed = false) {
            word = next;
            red = inRed;
            changedAt = clock;
            readWord();
            if (calm) draw(0);
        },
        destroy() {
            destroyed = true;
            visible = false;
            cancelAnimationFrame(frame);
            onScreen.disconnect();
            onResize.disconnect();
            onTheme.disconnect();
            canvas.removeEventListener("pointermove", onPointerMove);
            canvas.removeEventListener("pointerleave", onPointerLeave);
            canvas.removeEventListener("pointercancel", onPointerLeave);
        },
    };
}
