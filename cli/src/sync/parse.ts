export const SUMMARY_MAX = 600;

export function briefTitle(markdown: string, slug: string): string {
  const h1 = /^#\s+(.+?)\s*#*\s*$/m.exec(markdown)?.[1];
  if (!h1) return slugWords(slug);
  const stripped = h1.replace(/^(?:(?:task|brief|wave)\s+)?\d+\s*[—–:-]\s*/i, "").trim();
  return stripped || h1.trim();
}

export function slugWords(slug: string): string {
  const words = slug.replace(/[-_]+/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : slug;
}

export function unlink(text: string): string {
  return text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1");
}

function paragraphAt(lines: string[], start: number, skip: (line: string) => boolean = () => false): string | null {
  let i = start;
  while (i < lines.length && (lines[i]?.trim() === "" || skip(lines[i] ?? ""))) i++;
  const paragraph: string[] = [];
  for (; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (line.trim() === "" || /^#{1,6}\s/.test(line)) break;
    paragraph.push(line.trim());
  }
  return paragraph.length ? paragraph.join(" ") : null;
}

export function cut(text: string, max = SUMMARY_MAX): string {
  if (text.length <= max) return text;
  const window = text.slice(0, max);
  const sentenceEnd = Math.max(window.lastIndexOf(". "), window.lastIndexOf("! "), window.lastIndexOf("? "));
  if (sentenceEnd > max / 3) return window.slice(0, sentenceEnd + 1);
  const space = window.lastIndexOf(" ");
  return `${window.slice(0, space > 0 ? space : max).trimEnd()}…`;
}

const STATUS_LINE = /^\s*\**\s*(?:status|blocked[ -]by)\**\s*:/i;

export function briefSummary(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const sectionStart = (name: RegExp) => {
    const index = lines.findIndex((line) => /^##\s+/.test(line) && name.test(line.replace(/^##\s+/, "")));
    return index === -1 ? null : index + 1;
  };
  const start = sectionStart(/^(project\s+)?context\b/i) ?? sectionStart(/^problem\b/i);
  let paragraph = start === null ? null : paragraphAt(lines, start);
  if (paragraph === null) {
    const h1 = lines.findIndex((line) => /^#\s+/.test(line));
    paragraph = paragraphAt(lines, h1 + 1, (line) => STATUS_LINE.test(line));
  }
  return paragraph ? cut(unlink(paragraph)) : "";
}

const CLOSED_TODO = new Set(["dropped", "closed", "promoted", "done"]);

export function frontmatter(markdown: string): { fields: Map<string, string>; body: string } {
  const lines = markdown.split(/\r?\n/);
  const fields = new Map<string, string>();
  if (lines[0]?.trim() !== "---") return { fields, body: markdown };
  const end = lines.findIndex((line, i) => i > 0 && line.trim() === "---");
  if (end === -1) return { fields, body: markdown };
  for (const line of lines.slice(1, end)) {
    const match = /^([A-Za-z_][\w-]*)\s*:\s*(.*?)\s*$/.exec(line);
    if (match) fields.set((match[1] ?? "").toLowerCase(), (match[2] ?? "").replace(/^(['"])(.*)\1$/, "$2"));
  }
  return { fields, body: lines.slice(end + 1).join("\n") };
}

export function todoStatus(markdown: string): string | null {
  const { fields, body } = frontmatter(markdown);
  const word = (value: string) => /[A-Za-z]+/.exec(value.replace(/\*/g, ""))?.[0]?.toLowerCase() ?? null;
  const declared = fields.get("status");
  if (declared !== undefined) return word(declared);
  const lines = body.split(/\r?\n/);
  const title = lines.findIndex((line) => /^#\s+/.test(line));
  const near = lines
    .slice(title + 1)
    .filter((line) => line.trim() !== "")
    .slice(0, 5);
  const line = near.find((candidate) => /^\s*\**status\**\s*:/i.test(candidate));
  return line === undefined ? null : word(line.replace(/^\s*\**status\**\s*:/i, ""));
}

export function todoIsOpen(markdown: string): boolean {
  const status = todoStatus(markdown);
  return status === null || !CLOSED_TODO.has(status);
}

export function todoTitle(markdown: string, slug: string): string {
  const { fields, body } = frontmatter(markdown);
  const title = fields.get("title")?.trim();
  if (title) return title;
  return /^#\s+(.+?)\s*#*\s*$/m.exec(body)?.[1]?.trim() || slug;
}

export function todoSummary(markdown: string): string {
  return briefSummary(frontmatter(markdown).body);
}

export const BLOCKED_BY_MAX = 120;

export function cleanCondition(raw: string): string | null {
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text) return null;
  return text.length > BLOCKED_BY_MAX ? text.slice(0, BLOCKED_BY_MAX).trimEnd() : text;
}

export function blockedBy(markdown: string): string | null {
  const { fields, body } = frontmatter(markdown);
  const declared = fields.get("blocked-by");
  if (declared !== undefined) return cleanCondition(declared);
  const lines = body.split(/\r?\n/);
  const title = lines.findIndex((line) => /^#\s+/.test(line));
  const near = lines
    .slice(title + 1)
    .filter((line) => line.trim() !== "")
    .slice(0, 5);
  for (const line of near) {
    const match = /^blocked[ -]by\s*\**\s*:\s*\**\s*(.*)$/i.exec(line.trim().replace(/^\*+\s*/, ""));
    if (match) return cleanCondition((match[1] ?? "").replace(/\*+$/, ""));
  }
  return null;
}
