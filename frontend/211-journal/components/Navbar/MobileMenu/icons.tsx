/* The two themes, in the same style as the theme button's drawing. */

export function SunIcon() {
    return (
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
            <circle cx="16" cy="16" r="8.5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                <circle key={angle} cx="16" cy="3.2" r="2.3" transform={`rotate(${angle} 16 16)`} />
            ))}
        </svg>
    );
}

export function MoonIcon() {
    return (
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
            <path d="M26.5 20.6A12 12 0 1 1 14.6 4.2A9.8 9.8 0 0 0 26.5 20.6Z" />
        </svg>
    );
}
