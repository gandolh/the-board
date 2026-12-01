import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["meta", "small", "body", "heading", "title", "display"],
      radius: ["badge", "card", "band", "pill"],
      shadow: ["card", "panel", "sheet"],
      "font-weight": ["strong"],
    },
    classGroups: {
      z: [{ z: ["cell", "columns", "top", "panel"] }],
    },
  },
  override: {
    conflictingClassGroups: { "font-size": [] },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
