import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

/**
 * Renders a Markdown string as clean HTML. Raw HTML in the source is NOT
 * rendered (escaped), so pasted content is safe. Styling lives in globals.css
 * under `.md-content`. Handles AI-pasted text: bullets, numbered lists,
 * headings, bold/italic, links, tables and emoji.
 */
export function Markdown({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <div className={`md-content ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
