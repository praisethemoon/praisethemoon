
import React, { useEffect, useState } from 'react';
import { getHighlighter } from 'shiki';
import typeCLang from './type-c.tmLanguage.json';


interface CodeHighlightProps {
    code: string;
    language: string;
}

// One highlighter for the whole page, created on first use.
let highlighterPromise: ReturnType<typeof getHighlighter> | null = null;
const loadHighlighter = () => {
    if (!highlighterPromise) {
        highlighterPromise = getHighlighter({
            langs: [typeCLang as any, "typescript", "javascript", "c", "cpp", "json", "bash", "python"],
            themes: ['vitesse-dark', 'vitesse-light'],
            langAlias: {
                "tc": "type-c"
            }
        });
    }
    return highlighterPromise;
};

const CodeHighlight: React.FC<CodeHighlightProps> = ({ code, language }) => {
    const [highlightedCode, setHighlightedCode] = useState<string | null>(null);
    // remove trailing empty lines
    const activeCode = String(code ?? '').replace(/\n+$/, '');

    useEffect(() => {
        let cancelled = false;
        const highlightCode = async () => {
            try {
                const highlighter = await loadHighlighter();
                // Both palettes are emitted as CSS variables (--shiki-dark / --shiki-light);
                // globals.css picks one from the site theme.
                const html = highlighter.codeToHtml(activeCode, {
                    lang: language,
                    themes: { dark: 'vitesse-dark', light: 'vitesse-light' },
                    defaultColor: false,
                });
                if (!cancelled) setHighlightedCode(html);
            } catch (error) {
                console.error("Error highlighting code with Shiki:", error);
            }
        };

        highlightCode();
        return () => {
            cancelled = true;
        };
    }, [activeCode, language]);

    // Until the highlighter is ready (or if it fails), show the code as plain text.
    if (highlightedCode === null) {
        return <pre className='w-full'><code>{activeCode}</code></pre>;
    }

    return <div className='w-full' dangerouslySetInnerHTML={{ __html: highlightedCode }} />;
};

export default CodeHighlight;
