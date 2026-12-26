/**
 * Renders a long-form policy/terms body stored in the admin as plain text
 * with light Markdown: `## H2`, `### H3`, `- list item`, `**bold**` and
 * `[link](href)`. Paragraphs are separated by blank lines. Everything is
 * written to the page via dangerouslySetInnerHTML — the source is trusted
 * admin-authored content, not user input.
 */

function inline(src: string): string {
  return src
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-ember hover:underline">$1</a>');
}

export function RichPolicyBody({ source }: { source: string }) {
  const blocks = source.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);

  return (
    <div className="space-y-4">
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) {
          return (
            <h2
              key={i}
              className="mt-10 font-display text-[22px] text-stone-900"
              dangerouslySetInnerHTML={{ __html: inline(block.slice(3)) }}
            />
          );
        }
        if (block.startsWith("### ")) {
          return (
            <h3
              key={i}
              className="mt-6 font-display text-[17px] text-stone-900"
              dangerouslySetInnerHTML={{ __html: inline(block.slice(4)) }}
            />
          );
        }
        const lines = block.split("\n");
        if (lines.length > 0 && lines.every((l) => l.trim().startsWith("- "))) {
          const items = lines
            .map((l) => `<li>${inline(l.trim().slice(2))}</li>`)
            .join("");
          return (
            <ul
              key={i}
              className="list-disc space-y-2 pl-6 text-[15px] leading-relaxed text-stone-600"
              dangerouslySetInnerHTML={{ __html: items }}
            />
          );
        }
        const html = inline(block).replace(/\n/g, "<br />");
        return (
          <p
            key={i}
            className="text-[15px] leading-relaxed text-stone-600"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </div>
  );
}
