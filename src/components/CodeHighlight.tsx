
import React, { useEffect, useState } from 'react';
import { getHighlighter } from 'shiki';
import typeCLang from './type-c.tmLanguage.json';


interface CodeHighlightProps {
    code: string;
    language: string;
}

// The colours of code, one palette per site theme. Only the token colours are
// used: the block's background comes from the site (--code-bg in globals.css).
const THEMES = { dark: 'kanagawa-wave', light: 'kanagawa-lotus' } as const;

// One highlighter for the whole page, created on first use.
let highlighterPromise: ReturnType<typeof getHighlighter> | null = null;
const loadHighlighter = () => {
    if (!highlighterPromise) {
        highlighterPromise = getHighlighter({
            // The Type-C grammar is named "tc"; posts may also write type-c or typec.
            langs: [{ ...(typeCLang as any), aliases: ['type-c', 'typec'] }, "typescript", "javascript", "c", "cpp", "json", "bash", "python", "asm"],
            themes: [THEMES.dark, THEMES.light],
            langAlias: { nasm: 'asm' },
        });
    }
    return highlighterPromise;
};

const CodeHighlight: React.FC<CodeHighlightProps> = ({ code, language }) => {
    const [highlightedCode, setHighlightedCode] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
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
                    themes: THEMES,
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

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(activeCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // No clipboard here (an old browser, or not a secure page): the code can still be selected.
        }
    };

    return (
        <div className='code-block w-full'>
            {/* Until the highlighter is ready (or if it fails), show the code as plain text. */}
            {highlightedCode === null
                ? <pre className='w-full'><code>{activeCode}</code></pre>
                : <div className='w-full' dangerouslySetInnerHTML={{ __html: highlightedCode }} />}
            <button type='button' className='code-copy' onClick={copy} aria-live='polite'>
                {copied ? 'copied' : 'copy'}
            </button>
        </div>
    );
};

export default CodeHighlight;
