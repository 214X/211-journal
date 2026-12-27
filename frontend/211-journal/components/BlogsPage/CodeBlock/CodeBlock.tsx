import type { CSSProperties } from "react";
import { codeToTokens } from "shiki";

import CopyButton from "./CopyButton";
import styles from "./CodeBlock.module.css";

/* the languages a post can show, with the names readers know them by; text is what a program prints */
const languages = { cpp: "C++", text: "Terminal" };

/** A block of code that looks like VS Code: its colors, line numbers, the language's name and a copy button.
    Shiki reads the code with VS Code's own grammars and themes. This runs on the server,
    so the reader gets ready-colored text and none of Shiki itself.
    A block that continues an earlier one says with firstLine where its numbers start. */
export default async function CodeBlock({ code, language = "cpp", firstLine = 1 }: { code: string; language?: keyof typeof languages; firstLine?: number }) {
    const { tokens } = await codeToTokens(code, {
        lang: language,
        themes: { light: "light-plus", dark: "dark-plus" },
        defaultColor: false,   // every piece carries both colors, the CSS picks one by the site's theme
    });

    return (
        <div className={styles.codeBlock} translate="no">
            <div className={styles.bar}>
                <span>{languages[language]}</span>
                <CopyButton code={code} />
            </div>
            <pre className={styles.code} tabIndex={0}>
                <code style={{ counterReset: `line ${firstLine - 1}` }}>
                    {tokens.map((line, i) => (
                        <span key={i} className={styles.line}>
                            {line.map((token, j) => <span key={j} style={token.htmlStyle as CSSProperties}>{token.content}</span>)}
                            {"\n"}
                        </span>
                    ))}
                </code>
            </pre>
        </div>
    );
}
