import React from 'react';

// Marca original: apps/web/components/brand.tsx. Sem dependência de Next.js.
export function Brand({ navigate, homeHref = '/' }) {
  return (
    <a
      className="brand"
      href={homeHref}
      onClick={navigate}
      aria-label="DevLeague — início"
    >
      <svg
        className="brand-symbol"
        aria-hidden="true"
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
      >
        <path
          d="m11 6-9 10 9 10M21 6l9 10-9 10M19 3l-6 26"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="brand-name" translate="no">
        DevLeague
      </span>
    </a>
  );
}

export function ProductLink({ href, navigate, primary = false, children }) {
  return (
    <a
      className={`button ${primary ? 'primary' : 'secondary'}`}
      href={href}
      onClick={navigate}
    >
      {children}
    </a>
  );
}

// Texto permanece em nós React. Nenhum HTML de exemplos é interpretado.
export function HighlightedCode({ children }) {
  const parts = String(children).split(
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\n]*|\b(?:const|let|await|async|function|return|if|else|import|from|export|throw|new|true|false|null)\b|\b\d+\b)/g
  );
  return (
    <code>
      {parts.map((part, index) => {
        const style = /^\/\//.test(part)
          ? 'comment'
          : /^["']/.test(part)
            ? 'string'
            : /^\d+$/.test(part)
              ? 'number'
              : /^(const|let|await|async|function|return|if|else|import|from|export|throw|new|true|false|null)$/.test(
                    part
                  )
                ? 'keyword'
                : undefined;
        return style ? (
          <span key={index} className={`syntax-${style}`}>
            {part}
          </span>
        ) : (
          part
        );
      })}
    </code>
  );
}
