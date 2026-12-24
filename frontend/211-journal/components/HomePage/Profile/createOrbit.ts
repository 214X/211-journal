/*
 * Solids made of dots that travel around the photo: behind it on the far side, over its lower edge on
 * the near side. There are two canvases, one behind the photo and one in front, so the photo itself
 * stays a normal element that can be clicked. The dots are the ones of the hero (HomeHero/createDots.ts).
 */
import { axesOf, cube, octahedron, planet, pyramid, torus, type Axes, type Solid } from "./solids";

type Options = {
    back: HTMLCanvasElement;
    front: HTMLCanvasElement;
    photo: HTMLElement;
    /** The dots fade out around it. */
    text: HTMLElement;
    /** The dots move away from the pointer anywhere in here. */
    area: HTMLElement;
};

type Traveller = { solid: Solid; tilt: number; red?: boolean };
type Placed = { solid: Solid; red: boolean; x: number; y: number; radius: number; depth: number; axes: Axes; edge: number };
type Dot = { x: number; y: number; fade: number };

const TRAVELLERS: Traveller[] = [
    { solid: cube, tilt: 0.55, red: true },
    { solid: torus, tilt: 0.95 },
    { solid: octahedron, tilt: 0.55, red: true },
    // these two are left out where there is no room for five
    { solid: planet, tilt: 0.42 },
    { solid: pyramid, tilt: 0.55 },
];
const NARROW = 500;          // px; below this there are three solids and smaller cells
const TRAVEL = 0.16;         // radians a second around the photo
const NEARER = 0.34;         // how much larger a solid is at its nearest, and smaller at its farthest
const TURN = 0.45;           // … and around themselves

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (from: number, to: number, v: number) => {
    const k = clamp((v - from) / (to - from));
    return k * k * (3 - 2 * k);
};

export function createOrbit({ back, front, photo, text, area }: Options) {
    const behind = back.getContext("2d")!, ahead = front.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let clock = 0, last = 0, frame = 0, visible = false;

    /* ---- sizes and colors, only read when they change ---- */
    let width = 0, height = 0, cell = 0;
    let middleX = 0, middleY = 0, photoSize = 0;
    let dots: Dot[] = [];
    let field = "", foreground = "", accent = "", background = "";

    function measure() {
        const box = back.getBoundingClientRect(), p = photo.getBoundingClientRect(), t = text.getBoundingClientRect();
        width = box.width;
        height = box.height;
        photoSize = p.width;
        const left = p.left - box.left, top = p.top - box.top;
        middleX = left + p.width / 2;
        middleY = top + p.height / 2;

        const scale = Math.min(2, window.devicePixelRatio || 1);
        for (const canvas of [back, front]) {
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
        }

        // the grid starts at the photo's corner, so the photo's edges fall between two dots
        cell = width < NARROW ? 5.4 : 6;
        const textLeft = t.left - box.left, textTop = t.top - box.top;
        dots = [];
        for (let y = top % cell + cell / 2; y < height; y += cell) for (let x = left % cell + cell / 2; x < width; x += cell) {
            const toText = Math.hypot(
                Math.max(textLeft - x, x - textLeft - t.width, 0),
                Math.max(textTop - y, y - textTop - t.height, 0),
            );
            // an oval around the photo's middle, so there is as much of the field above the photo as below it
            const toMiddle = Math.hypot((x - middleX) / Math.min(width / 2, photoSize * 2.4), (y - middleY) / (height / 2));
            const fade = (1 - smooth(0.6, 1, toMiddle)) * smooth(2, 26, toText);
            dots.push({ x, y, fade });
        }
    }

    function readColors() {
        const style = getComputedStyle(back);
        field = style.color;
        foreground = style.getPropertyValue("--foreground");
        accent = style.getPropertyValue("--accent-text");
        background = style.getPropertyValue("--background");
    }

    /* ---- the pointer ---- */
    let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0, push = 0, near = 0;

    function onPointerMove(event: PointerEvent) {
        const box = back.getBoundingClientRect();
        targetX = event.clientX - box.left;
        targetY = event.clientY - box.top;
        // comes in at the pointer instead of flying there from its last place
        if (!near && push < 0.05) {
            pointerX = targetX;
            pointerY = targetY;
        }
        near = 1;
    }
    const onPointerLeave = () => { near = 0; };

    /* ---- drawing ---- */
    function circle(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
        context.beginPath();
        context.arc(x, y, radius, 0, 7);
        context.fill();
    }

    function drawStrong(context: CanvasRenderingContext2D, x: number, y: number, strength: number, red: boolean) {
        context.globalAlpha = Math.min(1, strength * 1.7);
        context.fillStyle = red ? accent : foreground;
        circle(context, x, y, cell * (0.09 + 0.31 * strength));
    }

    /** Where a dot stands while the pointer is near it. */
    function giveWay(x: number, y: number): [number, number] {
        const dx = x - pointerX, dy = y - pointerY, distance = Math.hypot(dx, dy) || 1;
        const reach = distance / cell * 0.714;   // the hero's units, so both fields give way the same
        const away = push * Math.exp(-reach * reach * 0.09) * cell * 1.5;
        return [x + dx / distance * away, y + dy / distance * away];
    }

    /** Where every solid is now, the nearest one first. */
    function place(): Placed[] {
        const narrow = width < NARROW, count = narrow ? 3 : TRAVELLERS.length;
        const reachX = Math.min(width / 2 - photoSize * 0.28 - cell * 2, photoSize * 1.5);
        // a little higher on the far side: the solids are small there, and the photo would hide most of them
        const reachUp = photoSize * 0.63, reachDown = photoSize * 0.56;
        return TRAVELLERS.slice(0, count).map(({ solid, tilt, red = false }, i) => {
            const angle = clock * TRAVEL + i * Math.PI * 2 / count + 0.5;
            const depth = Math.sin(angle);   // -1 on the far side, 1 on the near side
            const radius = photoSize * 0.205 * (1 + NEARER * depth);
            return {
                solid, red, depth, radius,
                x: middleX + Math.cos(angle) * reachX,
                y: middleY + (depth < 0 ? reachUp : reachDown) * depth + Math.sin(clock * 0.8 + i * 1.9) * 3,
                axes: axesOf(clock * TURN + i, tilt),
                edge: Math.max(0.075, 0.62 * cell / radius),
            };
        }).sort((a, b) => b.depth - a.depth);
    }

    function draw(dt: number) {
        if (!width) return;
        for (const context of [behind, ahead]) {
            context.setTransform(back.width / width, 0, 0, back.height / height, 0, 0);
            context.clearRect(0, 0, width, height);
        }

        const follow = 1 - Math.exp(-dt * 9);
        pointerX += (targetX - pointerX) * follow;
        pointerY += (targetY - pointerY) * follow;
        push += (near - push) * follow;

        const solids = place();
        const inFront: { x: number; y: number; strength: number; red: boolean }[] = [];

        for (const { x, y, fade } of dots) {
            const [px, py] = giveWay(x, y);

            if (fade > 0.01) {
                const ripple = Math.hypot(x - middleX, y - middleY) / cell * 0.714;
                const swell = calm ? 0 : 0.5 + 0.5 * Math.sin(ripple * 0.9 - clock * 1.6);
                behind.globalAlpha = fade;
                behind.fillStyle = field;
                circle(behind, px, py, cell * (0.12 + 0.04 * swell));
            }

            for (const { solid, red, depth, radius, axes, edge, ...at } of solids) {
                const u = (x - at.x) / radius, v = (y - at.y) / radius;
                if (u * u + v * v > 1.12) continue;
                const strength = solid(u, v, axes, edge);
                if (strength <= 0.03) continue;
                if (depth > 0) inFront.push({ x: px, y: py, strength, red });
                else drawStrong(behind, px, py, strength, red);
                break;
            }
        }

        // a solid in front hides the photo behind it: first the page's color, then its dots
        ahead.globalAlpha = 1;
        ahead.fillStyle = background;
        for (const { x, y } of inFront) circle(ahead, x, y, cell * 0.74);
        for (const { x, y, strength, red } of inFront) drawStrong(ahead, x, y, strength, red);
    }

    function tick(now: number) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        clock += dt;
        draw(dt);
        frame = visible ? requestAnimationFrame(tick) : 0;
    }

    /* ---- nothing runs while the photo is off screen ---- */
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
        readColors();
        draw(0);
    });

    readColors();
    onScreen.observe(back);
    [back, photo, text].forEach((element) => onResize.observe(element));
    onTheme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (!calm) {
        area.addEventListener("pointermove", onPointerMove);
        area.addEventListener("pointerleave", onPointerLeave);
        area.addEventListener("pointercancel", onPointerLeave);
    }

    return function destroy() {
        cancelAnimationFrame(frame);
        visible = false;
        onScreen.disconnect();
        onResize.disconnect();
        onTheme.disconnect();
        area.removeEventListener("pointermove", onPointerMove);
        area.removeEventListener("pointerleave", onPointerLeave);
        area.removeEventListener("pointercancel", onPointerLeave);
    };
}
