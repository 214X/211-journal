'use client';

import { useSyncExternalStore } from "react";

/*
 * The open album lives in the URL: /gallery?album=akvaryum
 * so a link opens it directly and the browser's back button closes it.
 * Read from window.location (not useSearchParams), so the gallery can still be
 * prerendered without a Suspense boundary.
 */

const PARAM = "album";
const listeners = new Set<() => void>();
let openedHere = false;   // true when our click added the history entry

function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("popstate", listener);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("popstate", listener);
    };
}

const notify = () => listeners.forEach(listener => listener());
const read = () => new URLSearchParams(window.location.search).get(PARAM);

export function useAlbumParam() {
    return useSyncExternalStore(subscribe, read, () => null);
}

export function openAlbum(slug: string) {
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, slug);
    window.history.pushState(null, "", url);
    openedHere = true;
    notify();
}

export function closeAlbum() {
    // we added the entry: step back, so "back" after closing doesn't reopen the album
    if (openedHere) {
        openedHere = false;
        window.history.back();   // popstate tells the listeners
        return;
    }
    // came in through a link: remove the param without leaving the site
    const url = new URL(window.location.href);
    url.searchParams.delete(PARAM);
    window.history.replaceState(null, "", url);
    notify();
}
