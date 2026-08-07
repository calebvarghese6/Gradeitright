import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

type Block =
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string };

function parseMarkdownLite(markdown: string): Block[] {
  const blocks: Block[] = [];
  let currentList: string[] = [];
  let currentPara: string[] = [];

  function flushList() {
    if (currentList.length > 0)
      blocks.push({ type: "list", items: currentList });
    currentList = [];
  }
  function flushPara() {
    if (currentPara.length > 0) {
      blocks.push({ type: "paragraph", text: currentPara.join(" ") });
    }
    currentPara = [];
  }

  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trim();
    if (line === "") {
      flushList();
      flushPara();
      continue;
    }

    const headingMatch = line.match(/^#{1,6}\s+(.*)$/);
    if (headingMatch?.[1]) {
      flushList();
      flushPara();
      blocks.push({ type: "heading", text: headingMatch[1] });
      continue;
    }

    const boldOnlyMatch = line.match(/^\*\*(.+)\*\*:?$/);
    if (boldOnlyMatch?.[1] && currentList.length === 0) {
      flushPara();
      blocks.push({ type: "heading", text: boldOnlyMatch[1] });
      continue;
    }

    const bulletMatch = line.match(/^[-*]\s+(.*)$/);
    if (bulletMatch?.[1]) {
      flushPara();
      currentList.push(bulletMatch[1]);
      continue;
    }

    flushList();
    currentPara.push(line);
  }
  flushList();
  flushPara();

  return blocks;
}

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
    const key = `${i}-${part.slice(0, 8)}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={key} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

export function MarkdownLite({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const blocks = parseMarkdownLite(text);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {blocks.map((block, i) => {
        const key = `${block.type}-${i}`;
        if (block.type === "heading") {
          return (
            <div key={key} className="flex items-center gap-2 pt-2 first:pt-0">
              <span className="h-3.5 w-1 shrink-0 rounded-full bg-gradient-to-b from-blue-600 to-violet-600" />
              <h3 className="text-sm font-semibold">
                {renderInline(block.text)}
              </h3>
            </div>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={key} className="flex flex-col gap-1.5 pl-3.5">
              {block.items.map((item) => (
                <li
                  key={item}
                  className="flex gap-2 text-sm leading-relaxed text-foreground"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet-500" />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p
            key={key}
            className="text-sm leading-relaxed text-muted-foreground"
          >
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}
