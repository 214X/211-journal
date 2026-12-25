import type { CSSProperties, ReactNode } from "react";

import styles from "./Guide.module.css";

/* An arrow on a grid of 9 × 7 dots: a shaft that grows toward its head. */
const SHAFT = Array.from({ length: 9 }, (_, column) => ({ column, row: 3, radius: 0.7 + column * 0.09 }));
const HEAD = [[5, 0], [6, 1], [7, 2], [7, 4], [6, 5], [5, 6]].map(([column, row]) => ({ column, row, radius: 1.4 }));

/** The tilted red label at a stop of the route. The link around it is what gets clicked. */
export default function Label({ children }: { children: ReactNode }) {
    return (
        <span className={styles.label}>
            {children}
            <svg viewBox="0 0 27 21" fill="currentColor" aria-hidden="true">
                {[...SHAFT, ...HEAD].map(({ column, row, radius }) => (
                    <circle
                        key={`${column}-${row}`}
                        cx={column * 3 + 1.5}
                        cy={row * 3 + 1.5}
                        r={radius}
                        style={{ "--column": column } as CSSProperties}
                    />
                ))}
            </svg>
        </span>
    );
}
