import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MarkdownText } from "./MarkdownText";

const KEEP = ["[&amp;&gt;p]:whitespace-pre-line", "[&amp;&gt;p_br]:hidden"];

const classes = (html: string) => (/^<div class="([^"]*)"/.exec(html)?.[1] ?? "").split(" ");

describe("markdown text", () => {
  it("keeps the line breaks of its own paragraphs when asked, and shows a hard break once", () => {
    expect(classes(renderToStaticMarkup(<MarkdownText keepLines>a</MarkdownText>))).toEqual(
      expect.arrayContaining(KEEP),
    );
  });

  it("joins the lines of a hand-wrapped text otherwise", () => {
    const look = classes(renderToStaticMarkup(<MarkdownText>a</MarkdownText>));
    expect(look).toContain("wrap-anywhere");
    for (const name of KEEP) expect(look).not.toContain(name);
  });
});
