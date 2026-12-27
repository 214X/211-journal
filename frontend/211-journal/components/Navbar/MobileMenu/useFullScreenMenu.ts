import { useEffect, type RefObject } from "react";

const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];

type FullScreenMenu = {
    open: boolean;
    setOpen: (open: boolean) => void;   // the setter of a useState, so it never changes
    panelRef: RefObject<HTMLElement | null>;
    toggleRef: RefObject<HTMLElement | null>;
};

/** What every menu that covers the screen of a phone does while it is open:
    the page behind holds still, and Esc or a wider window closes it. */
export function useFullScreenMenu({ open, setOpen, panelRef, toggleRef }: FullScreenMenu) {
    // Only the scrolling is blocked: with "overflow: hidden" the page would shift where a scrollbar takes room.
    useEffect(() => {
        if (!open) return;

        const onMove = (event: WheelEvent | TouchEvent) => {
            const panel = panelRef.current;
            // a list longer than the screen still scrolls, but only from inside it
            const panelScrolls = panel !== null && panel.scrollHeight > panel.clientHeight && panel.contains(event.target as Node);
            const zooms = "touches" in event ? event.touches.length > 1 : event.ctrlKey;
            if (!panelScrolls && !zooms) event.preventDefault();
        };
        const onScrollKey = (event: KeyboardEvent) => {
            if (SCROLL_KEYS.includes(event.key)) event.preventDefault();
        };
        document.addEventListener("wheel", onMove, { passive: false });
        document.addEventListener("touchmove", onMove, { passive: false });
        document.addEventListener("keydown", onScrollKey);
        return () => {
            document.removeEventListener("wheel", onMove);
            document.removeEventListener("touchmove", onMove);
            document.removeEventListener("keydown", onScrollKey);
        };
    }, [open, panelRef]);

    // Esc closes, and so does a window wide enough for the navbar
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setOpen(false);
            toggleRef.current?.focus();
        };
        const wide = window.matchMedia("(min-width: 1150px)");
        const onWide = () => setOpen(false);

        document.addEventListener("keydown", onKeyDown);
        wide.addEventListener("change", onWide);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            wide.removeEventListener("change", onWide);
        };
    }, [open, setOpen, toggleRef]);
}
