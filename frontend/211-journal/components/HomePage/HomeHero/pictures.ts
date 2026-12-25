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

/** Distance from a point to a shape, negative inside it. */
type Shape = (x: number, y: number, z: number) => number;

/** One part of a model. */
type Part = {
    shape: Shape;
    /** Steel is a middle tone. Glass is seen through: only its edges and a reflection are drawn. */
    material: "black" | "steel" | "red" | "glass";
    /** The places that are steel on a part of another material. */
    steelAt?: (x: number, y: number, z: number) => boolean;
    /** The part is behind the glass. */
    inside?: boolean;
    /** How much the part lights up the glass around it, from 0 to 1. */
    glow?: number;
    /** How much light leaves the glass, from the distance to it and the height on the picture (0 is the middle). */
    halo?: (away: number, y: number) => number;
};

export const SIDE = 75;             // dots in a row, and rows
export const STEP = 23.57 / SIDE;   // distance between two dots; the empty rows around the picture are part of it

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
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
    the model turns to each side and `tilt` how far it leans back, in radians. `start` is where in its
    swing from side to side it begins. */
function model(sway: number, tilt: number, build: (t: number) => Part[], start = 0.8): Picture {
    const dot: Dot = { ink: 0, red: false };
    let builtAt = NaN, met: Part;
    let solid: Part[] = [], outside: Part[] = [];   // the parts that are not glass, and those not behind it
    let lamp: Part | undefined, lantern: Part | undefined;   // the part that glows, and the glass the light leaves
    let cosYaw = 1, sinYaw = 0, cosPitch = 1, sinPitch = 0;

    /** Distance to the nearest of the parts, which is kept in `met`. */
    function toModel(parts: Part[], x: number, y: number, z: number) {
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
            const parts = build(t);
            solid = parts.filter((part) => part.material !== "glass");
            outside = parts.filter((part) => !part.inside);
            lamp = parts.find((part) => part.glow);
            lantern = parts.find((part) => part.halo);
            const yaw = sway * Math.sin(t * 0.9 + start), pitch = -tilt + 0.05 * Math.sin(t * 0.7);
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

        dot.ink = 0;
        dot.red = false;
        let ahead = outside;                         // what the ray can still meet
        let glass = 0;                               // how strong the glass in front is, 0 without any
        let toLamp = Infinity, toGlass = Infinity;   // how close the ray comes to them

        // walk along the ray, each time as far as the nearest part is away
        for (let way = CAMERA - REACH, i = 0; way < CAMERA + REACH && i < 90; i++) {
            const px = ox + dx * way, py = oy + dy * way, pz = oz + dz * way;
            const distance = toModel(ahead, px, py, pz);
            if (glass && lamp) toLamp = Math.min(toLamp, lamp.shape(px, py, pz));
            else if (lantern) toGlass = Math.min(toGlass, lantern.shape(px, py, pz));
            if (distance >= HIT) {
                way += distance;
                continue;
            }
            const part = met, { shape } = part, material = part.steelAt?.(px, py, pz) ? "steel" : part.material;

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

            if (material === "glass") {
                // the more it turns away from the eye, the stronger it is; a window is reflected on its upper left
                const edge = 1 - Math.abs(nx * dx + ny * dy + nz * dz);
                const reflection = vx < -0.42 && vx > -0.68 && vy < -0.2 && vy > -0.62;
                glass = Math.min(1, Math.max(0.09 + 0.95 * edge * edge, reflection ? 0.45 : 0));
                ahead = solid;
                way += 0.1;
                continue;
            }

            const open = clamp(toModel(solid, px + nx * 0.7, py + ny * 0.7, pz + nz * 0.7) / 0.7);   // less light gets into corners
            const light = clamp(vx * LIGHT[0] + vy * LIGHT[1] + vz * LIGHT[2]) * (0.4 + 0.6 * open);

            dot.red = material === "red";
            if (part === lamp) dot.ink = 0.85 + 0.15 * light;   // it shines by itself
            else if (dot.red) dot.ink = night ? 0.55 + 0.45 * light : 1 - 0.45 * light * light * light;
            else if (material === "steel") dot.ink = night ? 0.16 + 0.42 * light : 0.76 - 0.55 * light;
            else dot.ink = night ? 0.3 + 0.75 * light : 1 - 0.9 * light * light * light;
            dot.ink = clamp(dot.ink);
            break;
        }

        if (glass) {
            // the glass or the light in it, if one of them is stronger than what is behind
            const glow = lamp?.glow ? lamp.glow * 0.55 * Math.exp(-toLamp * 0.36) : 0;
            if (Math.max(glow, glass) > dot.ink) {
                dot.ink = Math.max(glow, glass);
                dot.red = glow > glass;
            }
        } else if (!dot.ink && lantern?.halo) {
            // the light outside ends before the picture does, so it never has a straight border
            dot.ink = clamp(lantern.halo(toGlass, y - 10) * clamp((11.6 - length(x - 10, y - 10)) / 3.5));
            dot.red = true;
        }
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

const ROUND = Math.PI * 2;
const MODULE = 0.8;          // the size of a tooth: gears with the same one fit into each other
const BIG = 13, SMALL = 8;   // teeth
const pitchOf = (teeth: number) => teeth * MODULE / 2;           // the radius where two gears meet
const innerOf = (teeth: number) => pitchOf(teeth) - MODULE * 2.05;   // … and where the rim ends

/** Turns a point around the middle into the first of `count` equal slices. Gives it along and across the slice. */
function slice(x: number, y: number, count: number, turn: number) {
    const r = length(x, y), step = ROUND / count, part = (Math.atan2(y, x) - turn) / step;
    const angle = (part - Math.round(part)) * step;
    return [r * Math.cos(angle), Math.abs(r * Math.sin(angle))];
}

/** A gear: a thick rim with teeth, the first of which points to `turn`, a thinner plate that can have
    round windows, and a hub with a hole. */
function gear(x: number, y: number, z: number, teeth: number, turn: number, windows = 0) {
    const r = length(x, y), pitch = pitchOf(teeth), inner = innerOf(teeth);
    const [along, across] = slice(x, y, teeth, turn);
    const tooth = Math.max(along - pitch - MODULE * 0.92, (across - MODULE * 0.74 + (along - pitch) * 0.36) * 0.94);
    const rim = thick(Math.max(Math.min(r - pitch + MODULE * 1.05, tooth), inner - r), z, 1.25, 0.25);
    const hub = thick(Math.max(r - 1.25, 0.5 - r), z, 1.6, 0.25);

    let plate = Math.max(r - inner - 0.2, 0.5 - r);
    if (windows) {
        const [out, side] = slice(x, y, windows, turn);
        plate = Math.max(plate, (inner - 1.25) * 0.4 - length(out - (inner + 1.25) / 2, side));
    }
    return Math.min(rim, hub, thick(plate, z, 0.55, 0.15));
}

/** Three gears: the big one turns two small ones, one of them red. */
const gears = model(0.5, 0.2, (t) => {
    const turn = t * 0.55, x0 = -3, y0 = 2.6;   // the big gear's angle and middle
    const [red, steel] = [-0.86, 0.27].map((towards) => ({
        x: x0 + Math.cos(towards) * (pitchOf(BIG) + pitchOf(SMALL)),
        y: y0 + Math.sin(towards) * (pitchOf(BIG) + pitchOf(SMALL)),
        // its teeth fall into the gaps of the big gear
        turn: towards + Math.PI + Math.PI / SMALL - (turn - towards) * BIG / SMALL,
    }));
    return [
        {
            material: "black",
            shape: (x, y, z) => gear(x - x0, y - y0, z, BIG, turn, 5),
            // the plate, so the rim and the hub stand out
            steelAt(x, y, z) {
                const r = length(x - x0, y - y0);
                return r > 1.3 && r < innerOf(BIG) && Math.abs(z) < 0.95;
            },
        },
        { material: "red", shape: (x, y, z) => gear(x - red.x, y - red.y, z, SMALL, red.turn) },
        { material: "steel", shape: (x, y, z) => gear(x - steel.x, y - steel.y, z, SMALL, steel.turn) },
    ];
});

const GLASS_Y = -1.7, GLASS = 5;       // the middle of the bulb's glass and its radius
const WAVE_Y = GLASS_Y + 0.2, WAVE = 3.2;   // the height of the wave and half its width
const PIECES = 28;                     // short lines the wave is made of
const LEAN = 0.36;                     // how far the bulb leans towards the eye, in radians

/** The bulb looks the same from every side. Leaning towards the eye makes its turning visible. */
const leaning = (shape: Shape): Shape => {
    const cos = Math.cos(LEAN), sin = Math.sin(LEAN);
    return (x, y, z) => shape(x, y * cos + z * sin, z * cos - y * sin);
};

/** The glass: a ball that runs softly into a neck. */
const flask = leaning((x, y, z) => {
    const r = length(x, z), v = y - GLASS_Y, soft = GLASS * 0.62;
    const ball = length(r, v) - GLASS, neck = thick(r - GLASS * 0.4, v - GLASS * 0.95, GLASS * 0.42, 0.3);
    const h = Math.max(soft - Math.abs(ball - neck), 0) / soft;
    return Math.min(ball, neck) - h * h * soft / 4;
});

/** The metal base: a collar, a screw thread and a contact at the end. */
const base = leaning((x, y, z) => {
    const r = length(x, z), v = y - 4.3;
    const wind = (v - 0.85) / 1.05 - Math.atan2(z, x) / ROUND;
    const groove = Math.abs(wind - Math.floor(wind) - 0.5) * 2;   // 0 on a ridge, 1 in a groove
    const screw = Math.max(r - 2.3 + 0.45 * groove, Math.abs(v - 1.9) - 1.5) * 0.7;
    const collar = thick(r - 2.4, v - 0.2, 0.4, 0.2);
    const cone = Math.max((r - 1.85 + (v - 3.4) * 1.1) * 0.67, 3.3 - v, v - 4.3);
    return Math.min(screw, collar, cone, length(r, v - 4.2) - 0.75);
});

/** The stem in the glass and two bent wires, each with a knob that holds an end of the wave. */
const holders = leaning((x, y, z) => {
    const side = Math.abs(x), end = WAVE + 0.1;
    const wires = length(Math.min(toLine(side, y, 0.6, 3.4, 2.3, 0.9), toLine(side, y, 2.3, 0.9, end, WAVE_Y)), z) - 0.27;
    const knobs = length(length(side - end, y - WAVE_Y), z) - 0.5;
    const stem = Math.max(length(x, z) - 1.2 + (4.4 - y) * 0.35, 2.9 - y, y - 4.8);
    return Math.min(wires, knobs, stem * 0.9);
});

/** A clear bulb with a thin wave of light that runs back and forth between two holders.
    The light fills the glass and leaves it in soft rings that fade on their way out. */
const bulb = model(0.7, 0.06, (t) => {
    const lit = 0.85 + 0.15 * Math.sin(t * 1.7), swell = 1.4 + 0.25 * Math.sin(t * 1.1);

    // the holders keep the wave's ends still, and it swings the most in the middle
    const points = Array.from({ length: PIECES + 1 }, (_, i) => {
        const x = (i / PIECES * 2 - 1) * WAVE, free = Math.sqrt(Math.max(0, Math.sin(i / PIECES * Math.PI)));
        const phase = x * 2.3 - 6 * Math.sin(t * 0.9) - t * 0.5;
        return [x, WAVE_Y + swell * free * Math.sin(phase), 0.6 * free * Math.cos(phase)];
    });

    return [
        {
            material: "glass",
            shape: flask,
            halo(away, y) {
                const ring = 0.5 + 0.5 * Math.sin(away * 1.9 - t * 2.6);
                const up = smooth((5.5 - y) / 8);   // the base keeps the light from going down
                return lit * up * (0.2 + 0.5 * ring) * Math.exp(-away * 0.36) * Math.min(1, 0.45 + away);
            },
        },
        {
            material: "red",
            inside: true,
            glow: lit,
            shape: leaning((x, y, z) => {
                let nearest = Infinity;   // squared
                for (let i = 0; i < PIECES; i++) {
                    const [ax, ay, az] = points[i], [bx, by, bz] = points[i + 1];
                    const u = bx - ax, v = by - ay, w = bz - az, px = x - ax, py = y - ay, pz = z - az;
                    const s = clamp((px * u + py * v + pz * w) / (u * u + v * v + w * w));
                    const dx = px - u * s, dy = py - v * s, dz = pz - w * s;
                    nearest = Math.min(nearest, dx * dx + dy * dy + dz * dz);
                }
                return Math.sqrt(nearest) - 0.26;
            }),
        },
        { material: "black", inside: true, shape: holders },
        { material: "black", shape: base },
    ];
}, -0.9);   // it opens turned a little to the side and comes round to the front

export const pictures = [headphones, gears, bulb];
