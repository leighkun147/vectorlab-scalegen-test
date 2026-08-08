import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export default function LatexText({ text }) {
  if (!text) return null;
  const strText = String(text);

  // Match $$...$$, $...$, \(...\), \[...\]
  const regex = /(\$\$.*?\$\$|\$.*?\$|\\\(.*?\\\)|\\\[.*?\\\])/gs;
  const parts = strText.split(regex);

  return (
    <span>
      {parts.map((part, i) => {
        if (!part) return null;

        // Block math $$...$$ or \[...\]
        if ((part.startsWith('$$') && part.endsWith('$$')) || (part.startsWith('\\[') && part.endsWith('\\]'))) {
          const math = part.startsWith('$$') ? part.slice(2, -2) : part.slice(2, -2);
          try {
            const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
            return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
          } catch (e) {
            return <code key={i}>{part}</code>;
          }
        } 
        // Inline math $...$ or \(...\)
        else if ((part.startsWith('$') && part.endsWith('$')) || (part.startsWith('\\(') && part.endsWith('\\)'))) {
          const math = part.startsWith('$') ? part.slice(1, -1) : part.slice(2, -2);
          try {
            const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
            return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
          } catch (e) {
            return <code key={i}>{part}</code>;
          }
        } 
        // Regular text + markdown bold formatting **bold**
        else {
          const boldParts = part.split(/(\*\*.*?\*\*)/g);
          return (
            <span key={i}>
              {boldParts.map((bPart, bIdx) => {
                if (bPart.startsWith('**') && bPart.endsWith('**')) {
                  return <strong key={bIdx}>{bPart.slice(2, -2)}</strong>;
                }
                return bPart.split('\n').map((line, lIdx) => (
                  <React.Fragment key={lIdx}>
                    {lIdx > 0 && <br />}
                    {line}
                  </React.Fragment>
                ));
              })}
            </span>
          );
        }
      })}
    </span>
  );
}
