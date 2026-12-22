/**
 * Page text written in Admin → Homepage → Pages, turned into blocks the storefront renders as React elements
 * (never as HTML, so nothing an editor types can inject markup or script):
 * - a blank line starts a new paragraph, a line starting with "## " is a heading;
 * - [label](url) is a link — only site paths ("/shop"), http(s) and mailto/tel addresses are allowed;
 * - {email}, {phone} and {site_name} are replaced with the store's details.
 */
export type Inline = { type: "text"; text: string } | { type: "link"; text: string; href: string };
export type Block = { type: "heading"; parts: Inline[] } | { type: "paragraph"; parts: Inline[] };
export interface PageTokens {
  email?: string | null;
  phone?: { display: string; href: string } | null;
  site_name?: string | null;
}

/** A link address that is safe to put in href; anything else is shown as plain text. */
export function safeHref(url: string): string | null {
  const value = url.trim();
  if (/^\/(?!\/)/.test(value)) return value;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value;
  return null;
}

function inline(text: string, tokens: PageTokens): Inline[] {
  const parts: Inline[] = [];
  const pattern = /\[([^\]\n]+)\]\(([^)\s]+)\)|\{(email|phone|site_name)\}/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ type: "text", text: text.slice(last, index) });
    if (match[1] !== undefined) {
      const href = safeHref(match[2]);
      parts.push(href ? { type: "link", text: match[1], href } : { type: "text", text: match[0] });
    } else if (match[3] === "email") {
      parts.push(tokens.email ? { type: "link", text: tokens.email, href: `mailto:${tokens.email}` } : { type: "text", text: "our team" });
    } else if (match[3] === "phone") {
      parts.push(tokens.phone ? { type: "link", text: tokens.phone.display, href: tokens.phone.href } : { type: "text", text: "our team" });
    } else {
      parts.push({ type: "text", text: tokens.site_name || "us" });
    }
    last = index + match[0].length;
  }
  if (last < text.length) parts.push({ type: "text", text: text.slice(last) });
  return parts;
}

export function parsePageText(body: string | null | undefined, tokens: PageTokens = {}): Block[] {
  if (!body) return [];
  const blocks: Block[] = [];
  for (const chunk of body.replace(/\r\n?/g, "\n").split(/\n\s*\n/)) {
    for (const [i, raw] of chunk.split("\n").entries()) {
      const line = raw.trimEnd();
      // A heading may sit directly above its paragraph without a blank line.
      if (line.startsWith("## ")) {
        blocks.push({ type: "heading", parts: inline(line.slice(3).trim(), tokens) });
        continue;
      }
      if (!line.trim()) continue;
      const previous = blocks[blocks.length - 1];
      if (i > 0 && previous?.type === "paragraph") {
        previous.parts.push({ type: "text", text: "\n" }, ...inline(line, tokens));
      } else {
        blocks.push({ type: "paragraph", parts: inline(line, tokens) });
      }
    }
  }
  return blocks;
}

/** "2026-09-16" → "September 16, 2026" (calendar date, no time-zone shift). */
export function formatPageDate(value: string | null | undefined): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : new Intl.DateTimeFormat("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" }).format(date);
}

/** Plain text of a page body, for meta descriptions. */
export function pagePlainText(body: string | null | undefined): string {
  return (body ?? "").replace(/^## /gm, "").replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, "$1").replace(/\{(email|phone|site_name)\}/g, "").replace(/\s+/g, " ").trim();
}
