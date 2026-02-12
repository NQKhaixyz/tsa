'use client';

import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathRendererProps {
  text: string;
  className?: string;
}

/**
 * Parses text for block math ($$...$$) and inline math ($...$),
 * rendering them via KaTeX. Non-math text is passed through as HTML.
 */
function renderMathInText(text: string): string {
  // Split on block math first: $$...$$
  const blockParts = text.split(/(\$\$[\s\S]*?\$\$)/g);

  const processed = blockParts.map((part) => {
    // Block math
    const blockMatch = part.match(/^\$\$([\s\S]*?)\$\$$/);
    if (blockMatch) {
      try {
        return katex.renderToString(blockMatch[1].trim(), {
          displayMode: true,
          throwOnError: false,
          trust: true,
        });
      } catch (e) {
        return `<span class="text-red-500 text-sm">[Lỗi toán học: ${blockMatch[1]}]</span>`;
      }
    }

    // Within non-block text, handle inline math: $...$
    return part.replace(/\$([^\$\n]+?)\$/g, (_match, tex: string) => {
      try {
        return katex.renderToString(tex.trim(), {
          displayMode: false,
          throwOnError: false,
          trust: true,
        });
      } catch (e) {
        return `<span class="text-red-500 text-sm">[Lỗi: ${tex}]</span>`;
      }
    });
  });

  return processed.join('');
}

export function MathRenderer({ text, className }: MathRendererProps) {
  const rendered = useMemo(() => renderMathInText(text), [text]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: rendered }}
    />
  );
}
