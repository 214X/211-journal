/*
 * The three pictures the dots draw: models of real things that sway from side to side.
 * For every dot a ray goes from the camera into the scene. Where it meets the model, the light there
 * decides how strong the dot is.
 * The space is 20 × 20 with y pointing down; the models stand around its middle, with z pointing away.
 */

/** How strong a dot is, from 0 to 1, and if it is printed in red. */
type Dot = { ink: number; red: boolean };

/** The dot at (x, y) at the time t in seconds. At night the dots are light on a dark page, so light places get
    the strong dots then. It is the same object every time, so read it right away. */
type Picture = (x: number, y: number, t: number, night: boolean) => Dot;

/** One part of a model. */
type Part = {
    /** Distance from a point to the part, negative inside it. */
    shape: (x: number, y: number, z: number) => number;
    material: "black" | "red" | "paper";
    /** The color of what is printed or drawn on it at a point, if there is something. */
    print?: (x: number, y: number, z: number) => "line" | "red" | undefined;
};

export const SIDE = 57;             // dots in a row, and rows
export const STEP = 23.57 / SIDE;   // distance between two dots; the empty rows around the picture are part of it

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const length = (x: number, y: number) => Math.sqrt(x * x + y * y);   // many times faster than Math.hypot

/* ---------- shapes ---------- */

/** Distance to the line from (ax, ay) to (bx, by). */
function toLine(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
    const u = bx - ax, v = by - ay;
    const s = clamp(((x - ax) * u + (y - ay) * v) / (u * u + v * v));
    return length(x - ax - u * s, y - ay - v * s);
}

/** Gives a flat shape a thickness: `flat` is the distance to it, `z` the distance to its plane.
    The edges are as round as `round` says. */
function thick(flat: number, z: number, half: number, round: number) {
    const p = flat + round, q = Math.abs(z) - half + round;
    return length(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - round;
}

/* ---------- the camera and the light ---------- */

const CAMERA = 44;   // distance to the middle of the model
const REACH = 12;    // nothing is further from the middle than this
const HIT = 0.04;    // a ray this close to a part has met it
const LIGHT = [-0.42, -0.72, -0.55];   // where the light comes from: the left, above and in front

/** Makes a picture of a model. `build` is called once per frame and returns its parts; `sway` is how far
    the model turns to each side and `tilt` how far it leans back, in radians. */
function model(sway: number, tilt: number, build: (t: number) => Part[]): Picture {
    const dot: Dot = { ink: 0, red: false };
    let builtAt = NaN, parts: Part[] = [], met: Part;
    let cosYaw = 1, sinYaw = 0, cosPitch = 1, sinPitch = 0;

    /** Distance to the nearest part, which is kept in `met`. */
    function toModel(x: number, y: number, z: number) {
        let nearest = Infinity;
        for (const part of parts) {
            const distance = part.shape(x, y, z);
            if (distance < nearest) {
                nearest = distance;
                met = part;
            }
        }
        return nearest;
    }

    return (x, y, t, night) => {
        if (t !== builtAt) {
            builtAt = t;
            parts = build(t);
            const yaw = sway * Math.sin(t * 0.9 + 0.8), pitch = -tilt + 0.05 * Math.sin(t * 0.7);
            cosYaw = Math.cos(yaw);
            sinYaw = Math.sin(yaw);
            cosPitch = Math.cos(pitch);
            sinPitch = Math.sin(pitch);
        }

        // the ray turns the other way round, so the model itself can stay where it is
        const far = length(length(x - 10, y - 10), CAMERA);
        const rx = (x - 10) / far, ry = (y - 10) / far, rz = CAMERA / far;
        const back = -ry * sinPitch + rz * cosPitch;
        const dx = rx * cosYaw - back * sinYaw, dy = ry * cosPitch + rz * sinPitch, dz = rx * sinYaw + back * cosYaw;
        const ox = CAMERA * cosPitch * sinYaw, oy = -CAMERA * sinPitch, oz = -CAMERA * cosPitch * cosYaw;

        // walk along the ray, each time as far as the nearest part is away
        for (let way = CAMERA - REACH, i = 0; way < CAMERA + REACH && i < 56; i++) {
            const px = ox + dx * way, py = oy + dy * way, pz = oz + dz * way;
            const distance = toModel(px, py, pz);
            if (distance >= HIT) {
                way += distance;
                continue;
            }
            const { shape, print } = met, material = print?.(px, py, pz) ?? met.material;

            // which way the surface looks, from how the distance changes around the point
            const e = 0.05;
            let nx = shape(px + e, py, pz) - distance, ny = shape(px, py + e, pz) - distance, nz = shape(px, py, pz + e) - distance;
            const n = length(length(nx, ny), nz) || 1;
            nx /= n;
            ny /= n;
            nz /= n;

            // the light stands still while the model turns, so the direction is turned back to the camera's view
            const vx = nx * cosYaw + nz * sinYaw, w = -nx * sinYaw + nz * cosYaw;
            const vy = ny * cosPitch - w * sinPitch, vz = ny * sinPitch + w * cosPitch;
            const open = clamp(toModel(px + nx * 0.7, py + ny * 0.7, pz + nz * 0.7) / 0.7);   // less light gets into corners
            const light = clamp(vx * LIGHT[0] + vy * LIGHT[1] + vz * LIGHT[2]) * (0.4 + 0.6 * open);

            dot.red = material === "red";
            if (dot.red) dot.ink = night ? 0.55 + 0.45 * light : 1 - 0.45 * light * light * light;
            else if (material === "line") dot.ink = 0.95;   // a drawn line is as strong in the light as in the shade
            else if (material === "paper") dot.ink = night ? 0.14 + 0.36 * light * light : 0.6 - 0.58 * light;
            else dot.ink = night ? 0.3 + 0.75 * light : 1 - 0.9 * light * light * light;
            dot.ink = clamp(dot.ink);
            return dot;
        }
        dot.ink = 0;
        dot.red = false;
        return dot;
    };
}

/* ---------- the models ---------- */

/** Headphones nodding to the beat: a padded band, two arms and two cups with cushions, and an equalizer between them. */
const headphones = model(0.55, 0.16, (t) => {
    const nod = Math.sin(t * 4.4) * 0.22;
    const bars = [-2, -1, 0, 1, 2].map((bar) => {
        const beat = Math.abs(Math.sin(t * 2.9 + bar * 1.7) * Math.cos(t * 1.3 + bar * 0.9));
        return { x: bar * 1.6, half: 0.4 + 2.9 * beat * (1 - Math.abs(bar) * 0.16) };
    });
    return [
        {
            material: "black",
            shape(x, y, z) {
                x = Math.abs(x);   // both sides are the same
                y -= nod;
                const ring = length(x, y - 0.4);
                const band = thick(Math.max(Math.abs(ring - 8) - 0.5, y - 0.6), z, 1.3, 0.4);
                const pad = thick(Math.max(Math.abs(ring - 7.1) - 0.55, y + 3.6), z, 1.1, 0.5);
                const arm = length(toLine(x, y, 8, 0.4, 8.3, 4), z) - 0.45;
                const disc = length((y - 4.8) * 0.9, z);   // a little taller than wide
                const cup = thick(disc - 3.3, x - 8, 0.85, 0.6);
                const cushion = thick(Math.abs(disc - 2.1) - 1.05, x - 6.2, 0.85, 0.8);
                return Math.min(band, pad, arm, cup, cushion);
            },
        },
        {
            material: "red",
            shape(x, y, z) {
                let nearest = Infinity;
                for (const bar of bars) {
                    const up = Math.max(Math.abs(y - nod - 4.4) - bar.half, 0);
                    nearest = Math.min(nearest, length(length(x - bar.x, up), z) - 0.5);
                }
                return nearest;
            },
        },
    ];
});

/** The code sign in thick round letters: the brackets breathe, the slash leans. */
const code = model(0.5, 0.2, (t) => {
    const s = (Math.sin(t * 2.2) * 0.5 + 0.5) * 1.1;
    const angle = 1.3 + Math.sin(t * 2.2) * 0.1;
    const c = Math.cos(angle) * 7.6, q = Math.sin(angle) * 7.6;
    return [
        {
            material: "black",
            shape: (x, y, z) => thick(Math.min(
                toLine(Math.abs(x), y, 4.6 + s, -5.2, 8 + s * 0.6, 0), toLine(Math.abs(x), y, 8 + s * 0.6, 0, 4.6 + s, 5.2),
            ) - 1.05, z, 1.5, 0.8),
        },
        { material: "red", shape: (x, y, z) => thick(toLine(x, y, -c, q, c, -q) - 1.05, z, 1.5, 0.8) },
    ];
});

const BOOK_TIME = 6;               // seconds: the lines are written, then the page turns
const TURN_AT = 3.9, TURN = 1.7;   // when the page starts to turn and how long it takes
const PAGE = 8, HALF = 6.2;        // width of a page and half its height
const LINES = [-3.6, -1.8, 0, 1.8, 3.6];   // where the lines on a page are
const BASE = -1.4;                 // how high the cover lies; the pages lie on it

/** How high the pages lie: they come up steeply out of the spine and sink again towards their edge. */
const bulge = (x: number) => {
    const u = Math.min(1, Math.abs(x) / PAGE);
    return 5.6 * Math.sqrt(u) * (1 - 0.7 * u);
};

/** An open book on a table, seen by its reader. Its lines are written, then a red page turns. */
const book = model(0.13, 0.72, (t) => {
    const now = t % BOOK_TIME, kept = 1 - clamp((now - TURN_AT + 0.4) / 0.4);
    const done = (now - TURN_AT) / TURN, turned = (1 - Math.cos(clamp(done) * Math.PI)) / 2;
    const angle = 0.42 + turned * (Math.PI - 0.84), curl = 0.9 * Math.sin(clamp(done) * Math.PI);
    const written = [-1, 1].map((side, page) => LINES.map((_, i) =>
        clamp((now - 0.1 - (page * LINES.length + i) * 0.32) / 0.35) * kept * (i === LINES.length - 1 && side > 0 ? 2.8 : 4.8)));

    const parts: Part[] = [
        {
            material: "black",
            shape: (x, y, z) => thick(Math.max(Math.abs(x) - PAGE - 0.7, Math.abs(y) - HALF - 0.7), z + BASE + 0.4, 0.4, 0.2),
        },
        {
            material: "paper",
            shape(x, y, z) {
                const top = bulge(x);
                const block = Math.abs(-z - (top + BASE) / 2) - (top - BASE) / 2;
                return Math.max(block * 0.55, Math.abs(x) - PAGE, Math.abs(y) - HALF);
            },
            print(x, y, z) {
                // a dark line around each page and in the spine shows how the paper bends
                const side = Math.abs(x);
                if (-z < bulge(x) - 0.45) return undefined;
                if (side < 0.3 || side > PAGE - 0.65 || y > HALF - 0.75 || y < 0.95 - HALF) return "line";
                const line = LINES.findIndex((row) => Math.abs(y - row) < 0.42);
                const along = x < 0 ? x + 6.6 : x - 1.8;   // from left to right on both pages
                return line >= 0 && along > 0 && along < written[x < 0 ? 0 : 1][line] ? "red" : undefined;
            },
        },
    ];
    if (done > 0 && done < 1) parts.push({
        material: "red",
        shape(x, y, z) {
            // the page is bent: its edge stays behind while it turns, and it never sinks into the pages below
            const along = length(x, z);
            const u = Math.min(1, along / PAGE), lowest = 1.68 - 2.2 * u + 0.8 * u * u;   // a little above `bulge`, as an angle
            const bent = Math.max(lowest, Math.min(Math.PI - lowest, angle - curl * (u - 0.35)));
            const off = along * Math.abs(Math.atan2(-z, x) - bent);
            return Math.max(off * 0.6 - 0.12, along - PAGE, Math.abs(y) - HALF);
        },
    });
    return parts;
});

export const pictures = [headphones, code, book];
