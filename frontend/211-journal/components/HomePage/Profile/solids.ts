/*
 * The solids that travel around the photo. Each one answers a single question for a point on the
 * screen: how strong is the dot here, from 0 (nothing) to 1? The faces that look at the light are stronger.
 * A solid sits in a circle of radius 1. x runs right, y down, z towards the viewer.
 */
type Vector = [number, number, number];
/** The solid's own x, y and z axes, as seen on the screen. */
export type Axes = [Vector, Vector, Vector];
/** edge: how wide the bright line along an edge is. */
export type Solid = (x: number, y: number, axes: Axes, edge: number) => number;

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: Vector): Vector => {
    const length = Math.hypot(...v);
    return [v[0] / length, v[1] / length, v[2] / length];
};

/** turn: around its own upright axis. tilt: towards the viewer. */
export function axesOf(turn: number, tilt: number): Axes {
    const c = Math.cos(turn), s = Math.sin(turn), ct = Math.cos(tilt), st = Math.sin(tilt);
    return [[c, s * st, s * ct], [0, ct, -st], [-s, c * st, c * ct]];
}

const toSolid = (axes: Axes, x: number, y: number): Vector =>
    [axes[0][0] * x + axes[0][1] * y, axes[1][0] * x + axes[1][1] * y, axes[2][0] * x + axes[2][1] * y];
const towardsViewer = (axes: Axes): Vector => [axes[0][2], axes[1][2], axes[2][2]];
const along = (from: Vector, direction: Vector, z: number): Vector =>
    [from[0] + direction[0] * z, from[1] + direction[1] * z, from[2] + direction[2] * z];

const LIGHT = unit([0.72, -0.36, 0.6]);   // from the top right, in front
const lit = (normal: Vector) => 0.15 + 0.8 * Math.max(0, dot(normal, LIGHT));
const litInSolid = (axes: Axes, n: Vector) => lit([
    n[0] * axes[0][0] + n[1] * axes[1][0] + n[2] * axes[2][0],
    n[0] * axes[0][1] + n[1] * axes[1][1] + n[2] * axes[2][1],
    n[0] * axes[0][2] + n[1] * axes[1][2] + n[2] * axes[2][2],
]);

/* ---- solids with flat faces: a face is the way it looks and its distance from the middle ---- */
type Face = { normal: Vector; distance: number };

function flatFaced(faces: Face[]): Solid {
    return (x, y, axes, edge) => {
        const from = toSolid(axes, x, y), direction = towardsViewer(axes);

        // the line of sight is inside the solid between "back" and "front"
        let front = Infinity, back = -Infinity, seen = faces[0];
        for (const face of faces) {
            const height = dot(face.normal, from), slope = dot(face.normal, direction);
            if (Math.abs(slope) < 1e-5) {
                if (height > face.distance) return 0;
                continue;
            }
            const z = (face.distance - height) / slope;
            if (slope < 0) back = Math.max(back, z);
            else if (z < front) {
                front = z;
                seen = face;
            }
        }
        if (front < back) return 0;

        // how far the nearest edge of the seen face is
        const point = along(from, direction, front);
        let gap = Infinity;
        for (const face of faces) {
            if (face === seen) continue;
            const cos = dot(face.normal, seen.normal), sin2 = 1 - cos * cos;
            if (sin2 > 1e-4) gap = Math.min(gap, (face.distance - dot(face.normal, point)) / Math.sqrt(sin2));
        }
        const strength = litInSolid(axes, seen.normal);
        return gap < edge ? Math.max(strength, 0.8) : strength;
    };
}

const SIDES: Vector[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export const cube = flatFaced(SIDES.map((normal) => ({ normal, distance: 0.6 })));

const CORNERS = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z): Vector => [x, y, z])));
export const octahedron = flatFaced(CORNERS.map((corner) => ({ normal: unit(corner), distance: 0.577 })));

const SLOPES: Vector[] = [[0.896, -0.445, 0], [-0.896, -0.445, 0], [0, -0.445, 0.896], [0, -0.445, -0.896]];
export const pyramid = flatFaced([
    { normal: [0, 1, 0], distance: 0.52 },
    ...SLOPES.map((normal) => ({ normal, distance: 0.423 })),
]);

/* ---- a ball with a flat ring around it ---- */
const BALL = 0.5, RING_FROM = 0.8, RING_TO = 1.03, GAP_FROM = 0.6;

export const planet: Solid = (x, y, axes, edge) => {
    const r = Math.hypot(x, y);
    const ballZ = r <= BALL ? Math.sqrt(BALL * BALL - r * r) : -Infinity;

    const up = axes[1];
    const ringZ = -(up[0] * x + up[1] * y) / up[2];
    const onRing = Math.hypot(x, y, ringZ);
    if (onRing < RING_TO && ringZ > ballZ) {
        if (onRing > RING_FROM) return 0.95;
        if (onRing > GAP_FROM) return 0;   // the empty gap keeps the ring apart from the ball
    }
    if (r > BALL) return 0;
    const strength = lit([x / BALL, y / BALL, ballZ / BALL]);
    return r > BALL - edge * 0.9 ? Math.max(strength, 0.62) : strength;
};

/* ---- a thick ring: steps along the line of sight until it touches ---- */
const TUBE_AT = 0.66, TUBE = 0.31;

export const torus: Solid = (x, y, axes) => {
    if (x * x + y * y > 0.97) return 0;
    const from = toSolid(axes, x, y), direction = towardsViewer(axes);
    let z = 1;
    for (let step = 0; step < 26 && z > -1; step++) {
        const p = along(from, direction, z);
        const out = Math.hypot(p[0], p[2]) || 1;
        const distance = Math.hypot(out - TUBE_AT, p[1]) - TUBE;
        if (distance < 0.012) {
            const k = 1 - TUBE_AT / out;
            return litInSolid(axes, unit([p[0] * k, p[1], p[2] * k]));
        }
        z -= distance;
    }
    return 0;
};
