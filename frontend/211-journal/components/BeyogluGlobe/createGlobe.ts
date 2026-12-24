/*
 * Draws the globe and the maps of Turkey, Istanbul and Beyoğlu on one canvas.
 * All of them are the same sphere seen straight on (orthographic projection): zooming in is
 * only a matter of a larger radius, from ~150px up to ~400,000px. Rougher lines hand over to
 * finer ones on the way.
 */

/** Lines as flat lists: [x, y, x, y, …]. */
type Lines = number[][];

type Maps = {
    world: Lines;                                                        // coasts, in 0.1°
    turkey: { coast: Lines; borders: Lines; country: Lines };            // in 0.01°, with its neighbours
    istanbul: { coast: Lines; districts: Lines; province: Lines };       // in 0.0001°
    beyoglu: {                                                           // in 0.00001° from ORIGIN
        coast: Lines;
        roads: Lines;
        streets: Lines;    // small streets, only inside Beyoğlu
        istiklal: Lines;
        border: Lines;
    };
};

type Labels = Record<
    "beyoglu" | "coordinates" | "istanbul" | "blackSea" | "mediterranean" | "marmara" |
    "goldenHorn" | "bosphorus" | "istiklal" | "taksim" | "galata", string
>;

export type Globe = {
    /** Flies to a stop: 0 the globe, 1 Turkey, 2 Istanbul, 3 Beyoğlu. */
    go: (stop: number) => void;
    /** Starts or pauses the drawing. */
    run: (on: boolean) => void;
    destroy: () => void;
};

type Vector = [number, number, number];

const RAD = Math.PI / 180;
const ORIGIN = [28.9, 41];
const PLACE = [28.974, 41.034];              // the marker on the globe
const TILT = 24;                             // latitude the turning globe is seen from
const STEP_SECONDS = 1.7;                    // from one stop to the next

/** The stops after the globe: the middle of each view, and the size in degrees that has to fit. */
const STOPS = [
    { center: [35.2, 39], size: [23, 7.6] },               // Turkey
    { center: [28.97, 41.2], size: [1.7, 0.75] },          // Istanbul
    { center: [28.9674, 41.0428], size: [0.0888, 0.0679] },   // Beyoğlu, with some of its surroundings
];

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
/** 0 while `x` is below `from`, 1 above `to`. */
const ramp = (x: number, from: number, to: number) => clamp((x - from) / (to - from));

function toVector(lon: number, lat: number): Vector {
    const c = Math.cos(lat * RAD);
    return [c * Math.cos(lon * RAD), c * Math.sin(lon * RAD), Math.sin(lat * RAD)];
}

const toVectors = (lines: Lines, unit: number, [lon, lat]: number[] = [0, 0]) =>
    lines.map(line => {
        const points: Vector[] = [];
        for (let i = 0; i < line.length; i += 2) points.push(toVector(lon + line[i] * unit, lat + line[i + 1] * unit));
        return points;
    });

function graticule() {
    const lines: Vector[][] = [];
    for (let lon = -180; lon < 180; lon += 15) {
        lines.push(Array.from({ length: 33 }, (_, i) => toVector(lon, -80 + i * 5)));
    }
    for (let lat = -75; lat <= 75; lat += 15) {
        lines.push(Array.from({ length: 73 }, (_, i) => toVector(-180 + i * 5, lat)));
    }
    return lines;
}

export function createGlobe(canvas: HTMLCanvasElement, maps: Maps, labels: Labels): Globe {
    const ctx = canvas.getContext("2d")!;
    const css = getComputedStyle(canvas);   // live: always the current theme's colors
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const near = (lines: Lines) => toVectors(lines, 1e-5, ORIGIN);
    const world = toVectors(maps.world, 0.1);
    const turkey = {
        coast: toVectors(maps.turkey.coast, 0.01),
        borders: toVectors(maps.turkey.borders, 0.01),
        country: toVectors(maps.turkey.country, 0.01),
    };
    const istanbul = {
        coast: toVectors(maps.istanbul.coast, 1e-4),
        districts: toVectors(maps.istanbul.districts, 1e-4),
        province: toVectors(maps.istanbul.province, 1e-4),
    };
    const beyoglu = {
        coast: near(maps.beyoglu.coast),
        roads: near(maps.beyoglu.roads),
        streets: near(maps.beyoglu.streets),
        istiklal: near(maps.beyoglu.istiklal),
        border: near(maps.beyoglu.border),
    };
    const grid = graticule();
    const place = toVector(PLACE[0], PLACE[1]);

    let lon = still ? PLACE[0] : PLACE[0] + 25;   // longitude facing the reader
    let progress = 0;                             // the stop we are at, or between two
    let target = 0;
    let pace = 1;                                 // above 1 on a flight over several stops
    let drag: { x: number; lon: number } | null = null;
    let frame = 0;
    let last = 0;
    let drawn = "";                               // what the last still picture looked like

    function draw(now: number) {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        const ratio = window.devicePixelRatio || 1;
        const [ink, muted, line, red, paper] =
            ["--foreground", "--foreground-muted", "--border", "--accent-text", "--background"]
                .map(name => css.getPropertyValue(name).trim());

        // nothing moves: draw again only when the size or the theme changes
        const picture = still || (progress > 0 && progress === target) ? [width, height, ratio, ink, progress, lon].join() : "";
        if (picture && picture === drawn) return;
        drawn = picture;

        if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
        }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.lineJoin = "round";

        // the camera: every step starts and ends gently, and the place it flies to
        // stays on its course across the canvas while everything grows
        const from = Math.min(Math.floor(progress), STOPS.length - 1);
        const step = ease(progress - from);
        const level = from + step;
        const cameras = [
            { center: [lon, TILT], radius: Math.min(width, height) / 2 - 16 },
            ...STOPS.map(({ center, size }) => ({
                center,
                radius: Math.min(
                    height / 1.16 / (size[1] * RAD),
                    width / 1.12 / (size[0] * RAD * Math.cos(center[1] * RAD)),
                ),
            })),
        ];
        const [a, b] = [cameras[from], cameras[from + 1]];
        const radius = a.radius * Math.pow(b.radius / a.radius, step);
        const moved = (1 - a.radius / radius) / (1 - a.radius / b.radius);
        const away = ((b.center[0] - a.center[0] + 540) % 360 + 360) % 360 - 180;   // the shorter way round
        const viewLon = (a.center[0] + away * moved) * RAD;
        const viewLat = (a.center[1] + (b.center[1] - a.center[1]) * moved) * RAD;

        const cosLon = Math.cos(viewLon), sinLon = Math.sin(viewLon);
        const cosLat = Math.cos(viewLat), sinLat = Math.sin(viewLat);
        /** [x, y] on the canvas, and how much the point faces the reader (below 0: on the far side). */
        const project = ([x, y, z]: Vector): Vector => {
            const front = x * cosLon + y * sinLon;
            return [
                width / 2 + (y * cosLon - x * sinLon) * radius,
                height / 2 - (z * cosLat - front * sinLat) * radius,
                front * cosLat + z * sinLat,
            ];
        };

        const trace = (lines: Vector[][]) => {
            ctx.beginPath();
            for (const points of lines) {
                let pen = false;
                for (const point of points) {
                    const [x, y, facing] = project(point);
                    if (facing < 0) pen = false;
                    else if (pen) ctx.lineTo(x, y);
                    else {
                        ctx.moveTo(x, y);
                        pen = true;
                    }
                }
            }
        };
        const stroke = (lines: Vector[][], color: string, thickness: number, alpha: number) => {
            if (alpha <= 0) return;
            trace(lines);
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = color;
            ctx.lineWidth = thickness;
            ctx.stroke();
        };

        const fill = (lines: Vector[][], color: string, alpha: number) => {
            if (alpha <= 0) return;
            trace(lines);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            ctx.fill();
        };

        // how much of each place's lines shows; one fades in while the one before it fades out
        const onGlobe = 1 - ramp(level, 0.6, 0.95);
        const onTurkey = ramp(level, 0.6, 0.95) * (1 - ramp(level, 1.45, 1.8));
        const onIstanbul = ramp(level, 1.45, 1.8) * (1 - ramp(level, 2.4, 2.75));
        const onBeyoglu = ramp(level, 2.4, 2.75);
        const streetLevel = ramp(level, 2.75, 3);

        stroke(grid, line, 0.8, 1 - ramp(level, 1, 1.5));
        stroke(world, ink, 1.1, onGlobe);
        if (onGlobe > 0) {
            ctx.beginPath();
            ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
            ctx.stroke();
        }

        fill(turkey.country, red, 0.08 * onTurkey);
        stroke(turkey.borders, muted, 0.8, 0.6 * onTurkey);
        stroke(turkey.coast, ink, 1.1, onTurkey);
        stroke(turkey.country, red, 1.5, onTurkey);

        fill(istanbul.province, red, 0.08 * onIstanbul);
        stroke(istanbul.districts, muted, 0.8, 0.6 * onIstanbul);
        stroke(istanbul.coast, ink, 1.2, onIstanbul);
        stroke(istanbul.province, red, 1.5, onIstanbul);

        // Beyoğlu is a solid spot on Istanbul's map, and opens up into a tinted area
        fill(beyoglu.border, red, ramp(level, 1.5, 1.9) * (1 - 0.92 * ramp(level, 2.2, 2.7)));
        stroke(beyoglu.streets, muted, 0.6, 0.55 * streetLevel);
        stroke(beyoglu.roads, muted, 1, 0.6 * streetLevel);
        stroke(beyoglu.coast, ink, 1.4, onBeyoglu);
        stroke(beyoglu.border, red, 1.6, onBeyoglu);
        stroke(beyoglu.istiklal, red, 2.4, streetLevel);

        const write = (text: string, x: number, y: number, color: string, alpha: number) => {
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = paper;   // a halo in the page's color keeps the text readable over lines
            ctx.lineWidth = 4;
            ctx.strokeText(text, x, y);
            ctx.fillStyle = color;
            ctx.fillText(text, x, y);
        };
        const dot = (x: number, y: number, size: number, color: string, alpha: number) => {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        };

        /** 1 when standing at a stop, gone soon after leaving it. */
        const at = (stop: number) => 1 - clamp(Math.abs(level - stop) * 6);
        const spot = (pointLon: number, pointLat: number) => project(toVector(pointLon, pointLat));
        ctx.font = `13px ${css.fontFamily}`;

        // the marker beats on the globe and on Turkey's map
        const [x, y, facing] = project(place);
        const front = clamp((facing - 0.12) * 4);
        const marker = front * (1 - ramp(level, 1.5, 1.9));
        if (marker > 0) {
            const beat = still || progress === 1 ? 0.45 : (now / 1900) % 1;
            ctx.globalAlpha = marker * (1 - beat);
            ctx.strokeStyle = red;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(x, y, 4 + beat * 16, 0, Math.PI * 2);
            ctx.stroke();
            dot(x, y, 4.5, red, marker);
        }

        // its label, on a small leader line
        const callout = (alpha: number, title: string, note = "") => {
            if (alpha <= 0) return;
            ctx.textAlign = "left";
            const textWidth = Math.max(ctx.measureText(title).width, ctx.measureText(note).width);
            const labelX = Math.min(x + 28, width - textWidth - 36);
            const labelY = y - 36;
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = red;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(labelX, labelY);
            ctx.lineTo(labelX + 8, labelY);
            ctx.stroke();
            write(title, labelX + 13, labelY + 3, red, alpha);
            if (note) write(note, labelX + 13, labelY + 19, muted, alpha);
        };
        callout(front * at(0), labels.beyoglu, labels.coordinates);
        callout(at(1), labels.istanbul);
        callout(at(2), labels.beyoglu);

        // names of the waters
        ctx.textAlign = "center";
        const waters: [number, string, number, number][] = [
            [1, labels.blackSea, 40.9, 42.1],
            [1, labels.mediterranean, 30.8, 35.4],
            [2, labels.blackSea, 29.25, 41.45],
            [2, labels.marmara, 28.5, 40.88],
            [3, labels.goldenHorn, 28.944, 41.042],
            [3, labels.bosphorus, 28.996, 41.0185],
        ];
        for (const [stop, text, pointLon, pointLat] of waters) {
            if (at(stop) <= 0) continue;
            const [nameX, nameY] = spot(pointLon, pointLat);
            write(text, nameX, nameY, muted, at(stop));
        }

        // places in Beyoğlu
        if (at(3) > 0) {
            ctx.textAlign = "left";
            const [taksimX, taksimY] = spot(28.985, 41.037);
            dot(taksimX, taksimY, 3, ink, at(3));
            write(labels.taksim, taksimX + 8, taksimY + 1, ink, at(3));
            const [galataX, galataY] = spot(28.9741, 41.0256);
            dot(galataX, galataY, 3, ink, at(3));
            write(labels.galata, galataX + 8, galataY + 4, ink, at(3));
            ctx.textAlign = "right";
            const [streetX, streetY] = spot(28.9775, 41.0335);
            write(labels.istiklal, streetX - 8, streetY, red, at(3));
        }
        ctx.globalAlpha = 1;
    }

    function tick(now: number) {
        const seconds = Math.min(0.05, (now - last) / 1000);
        last = now;

        if (progress !== target) {
            const step = still ? STOPS.length : pace * seconds / STEP_SECONDS;
            progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step);
        } else if (progress === 0 && !drag && !still) {
            // slow while Beyoğlu faces the reader, quick over the far side
            const behind = (1 - Math.cos((lon - PLACE[0]) * RAD)) / 2;
            lon -= (6 + 44 * behind) * seconds;
        }

        draw(now);
        frame = requestAnimationFrame(tick);
    }

    const onDown = (event: PointerEvent) => {
        if (progress > 0) return;
        drag = { x: event.clientX, lon };
        canvas.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
        if (drag) lon = drag.lon - (event.clientX - drag.x) * 0.4;
    };
    const onUp = () => {
        drag = null;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    const run = (on: boolean) => {
        cancelAnimationFrame(frame);
        if (!on) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    };

    return {
        go: stop => {
            target = stop;
            pace = Math.max(1, Math.abs(target - progress) / 1.6);
            drag = null;
        },
        run,
        destroy: () => {
            run(false);
            canvas.removeEventListener("pointerdown", onDown);
            canvas.removeEventListener("pointermove", onMove);
            canvas.removeEventListener("pointerup", onUp);
            canvas.removeEventListener("pointercancel", onUp);
        },
    };
}
