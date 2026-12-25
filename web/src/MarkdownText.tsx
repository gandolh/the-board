import type { ReactNode } from "react";
import Markdown from "react-markdown";
import { cn } from "./lib/cn";

const LOOK = [
  "wrap-anywhere [&>:first-child]:mt-0 [&>:last-child]:mb-0",
  "[&_:is(blockquote,ol,p,pre,ul)]:my-2 [&_:is(h1,h2,h3,h4,h5,h6)]:my-2 [&_:is(h1,h2,h3,h4,h5,h6)]:font-bold",
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:ml-5",
  "[&_a]:text-accent [&_a]:underline",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-badge [&_pre]:bg-surface-sunk [&_pre]:p-2",
].join(" ");

const KEEP_LINES = "[&>p]:whitespace-pre-line [&>p_br]:hidden";

export function MarkdownText({ children, keepLines }: { children: string; keepLines?: boolean }): ReactNode {
  return (
    <div className={cn(LOOK, keepLines && KEEP_LINES)}>
      <Markdown skipHtml>{children}</Markdown>
    </div>
  );
}
