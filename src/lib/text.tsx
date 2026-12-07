import type { ReactNode } from "react";

/**
 * Renders the plain text typed into the admin as paragraphs and bullet lists.
 * Blank line = new paragraph; lines starting with "- " or "* " = bullet list; **bold** supported.
 * No HTML is ever interpreted, so admin input can't inject markup.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = text.replace(/\r\n/g, "\n").trim().split(/\n{2,}/);
  if (!text.trim()) return null;
  return (
    <div className={className}>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        if (/^#{2,3}\s/.test(lines[0])) {
          const [head, ...rest] = lines;
          return (
            <div key={i}>
              <h3>{inline(head.replace(/^#+\s*/, ""))}</h3>
              {rest.length > 0 && <p>{withBreaks(rest)}</p>}
            </div>
          );
        }
        return <p key={i}>{withBreaks(lines)}</p>;
      })}
    </div>
  );
}

function withBreaks(lines: string[]): ReactNode[] {
  return lines.flatMap((l, i) => (i === 0 ? [inline(l)] : [<br key={"br" + i} />, inline(l)]));
}

function inline(s: string): ReactNode {
  const parts = s.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => (p.startsWith("**") && p.endsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p));
}

export function excerpt(text: string, words = 24): string {
  const w = text.replace(/\s+/g, " ").trim().split(" ");
  return w.length > words ? w.slice(0, words).join(" ") + "…" : w.join(" ");
}
