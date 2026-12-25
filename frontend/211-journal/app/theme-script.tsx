'use client';

import { useLayoutEffect } from "react";

// Must stay in sync with the ThemeProvider settings in providers.tsx (storageKey, attribute).
// Also runs as an inline script, from its own source text: it can use nothing from outside itself.
function applyTheme() {
    try {
        let theme = localStorage.getItem('theme') || 'system';
        if (theme === 'system') {
            theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        if (theme === 'light' || theme === 'dark') {
            document.documentElement.setAttribute('data-theme', theme);
            document.documentElement.style.colorScheme = theme;
        }
    } catch {}
}

// Runs in <head>, before <body> exists, so the first paint already has the right theme.
const script = `(${applyTheme.toString()})()`;

export default function ThemeScript() {
    // Changing the language mounts <html> again, without its theme. next-themes puts it back only
    // after a paint, which made the theme switch in the mobile menu blink; this is before it.
    useLayoutEffect(applyTheme, []);

    return (
        <script
            // Same trick as providers.tsx: executable only in SSR HTML
            type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
            // The type differs between server and client on purpose
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: script }}
        />
    );
}
