import { useEffect, useRef, useState } from "react";

/** Tells whether an element is on screen, so its animation can rest while nobody sees it. */
export function useOnScreen<T extends Element>() {
    const ref = useRef<T>(null);
    const [onScreen, setOnScreen] = useState(false);

    useEffect(() => {
        if (!ref.current) return;
        const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.2 });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return [ref, onScreen] as const;
}
