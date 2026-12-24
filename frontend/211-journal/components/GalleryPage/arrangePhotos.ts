/*
 * Arranges an album's photos by itself: they fill the whole width, in their own order, never cropped.
 *
 * The page is a stack of blocks. A block is either
 *   - a row: photos side by side, all equally tall, or
 *   - a big photo with two rows beside it.
 * Of all the ways to cut the album into blocks, the one whose photos stay closest to
 * the wanted size wins. It only needs the photos' shapes, so a new album arranges itself.
 */

/** A length that is part of the page's width plus some gaps, so CSS can work it out on any screen. */
type Length = { width: number; gaps: number };
type Box = { x: Length; y: Length; w: Length; h: Length };
type Block = { big: boolean; boxes: Box[]; height: Length; cost: number };

export type Arrangement = { boxes: Box[]; height: Length };

const GAP = 0.01;             // a gap next to the page's width, only to compare sizes
const MAX_ROW = 8;            // photos in one row
const MAX_SIDE_ROW = 3;       // photos in one row beside a big photo
const TALLEST = 2.3;          // times the wanted height: a lone photo stops here instead of filling the width
const BIG_PHOTO_COST = 0.02;  // plain rows win when both look about equally good

const length = (width: number, gaps = 0): Length => ({ width, gaps });
const add = (a: Length, b: Length) => length(a.width + b.width, a.gaps + b.gaps);
const times = (a: Length, n: number) => length(a.width * n, a.gaps * n);
const sizeOf = (a: Length) => a.width + a.gaps * GAP;
const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0);

const ZERO = length(0);
const ONE_GAP = length(0, 1);

/** How far a height is from the wanted one: twice as tall is as bad as half as tall. */
const miss = (height: Length, wanted: number) => Math.log(sizeOf(height) / wanted) ** 2;

/** Photos side by side, starting at (x, y) and filling `width`, unless that makes them taller than `tallest`. */
function row(ratios: number[], x: Length, y: Length, width: Length, tallest = Infinity) {
    let height = times(add(width, length(0, 1 - ratios.length)), 1 / sum(ratios));
    if (sizeOf(height) > tallest) height = length(tallest);

    const boxes = ratios.map(ratio => {
        const box = { x, y, w: times(height, ratio), h: height };
        x = add(add(x, box.w), ONE_GAP);
        return box;
    });
    return { boxes, height };
}

function rowBlock(ratios: number[], wanted: number): Block {
    const { boxes, height } = row(ratios, ZERO, ZERO, length(1), wanted * TALLEST);
    return { big: false, boxes, height, cost: ratios.length * miss(height, wanted) };
}

/** The first photo is big; `upper` of the others stand in the row at the top, the rest in the row under it. */
function bigBlock([big, ...others]: number[], upper: number, wanted: number): Block {
    const top = others.slice(0, upper), bottom = others.slice(upper);

    // The two rows and the gap between them are as tall as the big photo, and together they fill the width.
    // Written out as an equation, that gives the width left for the rows.
    const perWidth = 1 / sum(top) + 1 / sum(bottom);
    const perGap = 1 - (top.length - 1) / sum(top) - (bottom.length - 1) / sum(bottom);
    const side = times(length(1, -1 - big * perGap), 1 / (1 + big * perWidth));

    const height = add(times(side, perWidth), length(0, perGap));
    const bigBox = { x: ZERO, y: ZERO, w: times(height, big), h: height };
    const x = add(bigBox.w, ONE_GAP);
    const first = row(top, x, ZERO, side);
    const second = row(bottom, x, add(first.height, ONE_GAP), side);

    return {
        big: true,
        boxes: [bigBox, ...first.boxes, ...second.boxes],
        height,
        cost: BIG_PHOTO_COST
            + miss(height, wanted * 2)   // it stands beside two rows, so it may be twice as tall
            + top.length * miss(first.height, wanted)
            + bottom.length * miss(second.height, wanted),
    };
}

/**
 * `ratios`: width / height of every photo.
 * `rowShape`: width / height a full row should have. Higher: smaller photos, more of them in a row.
 */
export function arrangePhotos(ratios: number[], rowShape: number): Arrangement {
    const wanted = 1 / rowShape;   // height of a row, next to the page's width

    // best[n]: the best blocks for the first n photos
    const best: { cost: number; blocks: Block[] }[] = [{ cost: 0, blocks: [] }];
    for (let end = 1; end <= ratios.length; end++) {
        best[end] = { cost: Infinity, blocks: [] };
        const consider = (start: number, block: Block) => {
            const cost = best[start].cost + block.cost;
            if (cost < best[end].cost) best[end] = { cost, blocks: [...best[start].blocks, block] };
        };

        for (let count = 1; count <= Math.min(MAX_ROW, end); count++) {
            const start = end - count;
            const part = ratios.slice(start, end);
            consider(start, rowBlock(part, wanted));
            for (let upper = 1; upper <= MAX_SIDE_ROW; upper++) {
                const lower = count - 1 - upper;
                if (lower >= 1 && lower <= MAX_SIDE_ROW) consider(start, bigBlock(part, upper, wanted));
            }
        }
    }

    // put the blocks under each other; every second big photo stands on the right
    const boxes: Box[] = [];
    let y = ZERO, bigOnes = 0;
    for (const block of best[ratios.length].blocks) {
        const mirrored = block.big && bigOnes++ % 2 === 1;
        const side = mirrored ? times(add(block.boxes[0].w, ONE_GAP), -1) : ZERO;
        block.boxes.forEach((box, i) => {
            const x = !mirrored ? box.x : i === 0 ? add(length(1), times(box.w, -1)) : add(box.x, side);
            boxes.push({ ...box, x, y: add(y, box.y) });
        });
        y = add(add(y, block.height), ONE_GAP);
    }
    return { boxes, height: add(y, length(0, -1)) };
}

/** For CSS: the width is its container's (cqi), the gap is --gap. */
export const toCss = ({ width, gaps }: Length) =>
    `calc(${(width * 100).toFixed(4)}cqi + ${gaps.toFixed(4)} * var(--gap))`;
