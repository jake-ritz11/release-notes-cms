import { Fragment } from "react";

const ISSUE = /anthropics\/claude-code#(\d+)/g;

function withIssues(text: string, key: string) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(ISSUE)) {
    parts.push(text.slice(last, m.index));
    parts.push(
      <a key={`${key}-${m.index}`} href={`https://github.com/anthropics/claude-code/issues/${m[1]}`}>
        #{m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return parts;
}

/** A note's text: backticks become code, issue references become links. */
export function NoteText({ text }: { text: string }) {
  return text.split("`").map((part, i) =>
    i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{withIssues(part, String(i))}</Fragment>,
  );
}
