import { flushSync } from "react-dom";

/** Changes the theme, showing the new one through a circle that grows out of the given element
 *  until it covers the page. The circle itself is in globals.css ("THEME CHANGE"). */
export function revealTheme(origin: HTMLElement, theme: "light" | "dark", applyTheme: () => void) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.startViewTransition || reducedMotion) {
        applyTheme();
        return;
    }

    const root = document.documentElement;
    const { left, top, width, height } = origin.getBoundingClientRect();

    root.style.setProperty("--reveal-x", `${left + width / 2}px`);
    root.style.setProperty("--reveal-y", `${top + height / 2}px`);
    // far larger than the screen, because only the middle of the circle is fully opaque
    root.style.setProperty("--reveal-size", `${Math.max(window.innerWidth, window.innerHeight) * 6.5}px`);
    root.dataset.themeReveal = theme;

    const transition = document.startViewTransition(() => {
        flushSync(applyTheme);
        // next-themes sets this in an effect; the browser needs it now, for its picture of the new page
        root.dataset.theme = theme;
        root.style.colorScheme = theme;
    });

    transition.ready.then(() => startWhenDrawn(root), () => {});

    const cleanUp = () => {
        // a second click may have started another reveal in the meantime
        if (root.dataset.themeReveal === theme) delete root.dataset.themeReveal;
    };
    transition.finished.then(cleanUp, cleanUp);
}

/** The first frames of a reveal can take long, because the browser gets its graphics ready in them.
 *  Holds the circle at its smallest until they are on the screen, so that it never skips ahead. */
async function startWhenDrawn(root: HTMLElement) {
    const reveal = root.getAnimations({ subtree: true })
        .find((animation) => (animation as CSSAnimation).animationName === "theme-reveal");
    if (!reveal) return;

    reveal.pause();
    reveal.currentTime = 40;   // not 0: the circle must be there to be drawn
    for (let frame = 0; frame < 4; frame++) {
        await new Promise(requestAnimationFrame);
    }
    reveal.play();
}
