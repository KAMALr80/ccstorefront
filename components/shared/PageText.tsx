import { Fragment } from "react";
import Link from "next/link";
import { parsePageText, type Inline, type PageTokens } from "@/lib/pageText";

function Parts({ parts }: { parts: Inline[] }) {
  return parts.map((part, i) => {
    if (part.type === "text") return part.text === "\n" ? <br key={i} /> : <Fragment key={i}>{part.text}</Fragment>;
    return part.href.startsWith("/") ? <Link key={i} href={part.href}>{part.text}</Link> : <a key={i} href={part.href} {...(/^https?:/i.test(part.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{part.text}</a>;
  });
}

/** Page text from Admin → Homepage → Pages, rendered as elements (see lib/pageText.ts). */
export function PageText({ body, tokens }: { body: string | null | undefined; tokens?: PageTokens }) {
  return parsePageText(body, tokens).map((block, i) =>
    block.type === "heading" ? <h2 key={i}><Parts parts={block.parts} /></h2> : <p key={i}><Parts parts={block.parts} /></p>,
  );
}
