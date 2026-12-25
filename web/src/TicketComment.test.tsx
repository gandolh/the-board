import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TicketComment } from "./TicketComment";

describe("a ticket's comment", () => {
  it("keeps the lines its author broke", () => {
    const html = renderToStaticMarkup(
      <TicketComment
        comment={{
          id: 1,
          author: "builder-a",
          body: "Commits: abc1234\nChecks run: npm run check",
          role: null,
          move: null,
          createdAt: "2026-11-11T02:30:00.000Z",
        }}
      />,
    );
    const body = /<div class="([^"]*)"><p>Commits: abc1234\nChecks run: npm run check<\/p><\/div>/.exec(html);
    expect(body?.[1]?.split(" ")).toEqual(
      expect.arrayContaining(["[&amp;&gt;p]:whitespace-pre-line", "[&amp;&gt;p_br]:hidden"]),
    );
  });
});
