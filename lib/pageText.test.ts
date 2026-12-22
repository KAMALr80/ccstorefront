import { describe, expect, it } from "vitest";
import { formatPageDate, pagePlainText, parsePageText, safeHref } from "./pageText";

describe("parsePageText", () => {
  it("splits paragraphs and headings", () => {
    const blocks = parsePageText("First para.\n\n## Heading\n\nSecond\nline two.");
    expect(blocks.map((b) => b.type)).toEqual(["paragraph", "heading", "paragraph"]);
    expect(blocks[2].parts).toEqual([{ type: "text", text: "Second" }, { type: "text", text: "\n" }, { type: "text", text: "line two." }]);
  });

  it("treats a heading right above its paragraph as a heading", () => {
    expect(parsePageText("## Title\nBody").map((b) => b.type)).toEqual(["heading", "paragraph"]);
  });

  it("makes safe links and refuses script links", () => {
    expect(parsePageText("[Shop](/shop) and [x](javascript:alert(1))")[0].parts).toEqual([
      { type: "link", text: "Shop", href: "/shop" },
      { type: "text", text: " and " },
      { type: "text", text: "[x](javascript:alert(1)" },
      { type: "text", text: ")" },
    ]);
  });

  it("fills store details, or a neutral word when missing", () => {
    const tokens = { email: "sales@shop.test", phone: { display: "+1 555-0100", href: "tel:+15550100" }, site_name: "Shop" };
    expect(parsePageText("Mail {email}, call {phone} at {site_name}.", tokens)[0].parts).toEqual([
      { type: "text", text: "Mail " },
      { type: "link", text: "sales@shop.test", href: "mailto:sales@shop.test" },
      { type: "text", text: ", call " },
      { type: "link", text: "+1 555-0100", href: "tel:+15550100" },
      { type: "text", text: " at " },
      { type: "text", text: "Shop" },
      { type: "text", text: "." },
    ]);
    expect(parsePageText("Contact {email}.")[0].parts[1]).toEqual({ type: "text", text: "our team" });
  });

  it("keeps HTML as text", () => {
    expect(parsePageText("<script>x</script>")[0].parts).toEqual([{ type: "text", text: "<script>x</script>" }]);
  });

  it("returns nothing for an empty body", () => {
    expect(parsePageText(null)).toEqual([]);
    expect(parsePageText("  \n\n ")).toEqual([]);
  });
});

describe("helpers", () => {
  it("allows only site paths, web, mail and phone links", () => {
    expect(safeHref("/contact")).toBe("/contact");
    expect(safeHref("//evil.test")).toBeNull();
    expect(safeHref("https://a.test")).toBe("https://a.test");
    expect(safeHref("data:text/html,x")).toBeNull();
  });

  it("formats the last-updated date without shifting the day", () => {
    expect(formatPageDate("2026-09-16")).toBe("September 16, 2026");
    expect(formatPageDate("16/09/2026")).toBeNull();
  });

  it("gives plain text for descriptions", () => {
    expect(pagePlainText("## Hi\n\nSee [shop](/shop) or {email}.")).toBe("Hi See shop or .");
  });
});
