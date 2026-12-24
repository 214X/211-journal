import type { Photo } from "./types";

const PILE_SIZE = 3;

export const ratioOf = ({ src }: Photo) => src.width / src.height;

/**
 * The photos that make up an album's pile, top first, as indexes into `photos`.
 * The first photo is the cover; the ones behind it lie the same way (all portrait or all landscape).
 */
export function pileCards(photos: Photo[]): number[] {
    const isPortrait = (photo: Photo) => ratioOf(photo) < 1;
    return photos
        .map((_, i) => i)
        .filter(i => isPortrait(photos[i]) === isPortrait(photos[0]))
        .slice(0, PILE_SIZE);
}
