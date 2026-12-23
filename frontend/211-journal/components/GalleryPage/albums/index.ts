import type { Album } from "../types";
import aquarium from "./aquarium";
import greece from "./greece";

// add every new album here; the order doesn't matter, the list is sorted below
const all: Album[] = [aquarium, greece];

// newest first, by date added (ISO dates sort correctly as plain strings)
const byNewest = (a: { addedAt: string }, b: { addedAt: string }) =>
    b.addedAt.localeCompare(a.addedAt);

export const albums: Album[] = all
    .map(album => ({ ...album, photos: [...album.photos].sort(byNewest) }))
    .sort(byNewest);
