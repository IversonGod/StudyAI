import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

interface MarkdownMessageProps {
  content: string;
  variant?: "ai" | "user";
  className?: string;
}

export function MarkdownMessage({ content, variant = "ai", className }: MarkdownMessageProps) {
  return (
    <div
      className={cn(
        "markdown-body",
        variant === "user" && "markdown-body-invert",
        className
      )}
    >
      <ReactMarkdown
        components={{
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-80">
              {children}
            </a>
          ),
          code: ({ children, className }) => {
            const isBlock = /language-/.test(className || "");
            if (isBlock) {
              return (
                <code className={cn("block overflow-x-auto", className)}>
                  {children}
                </code>
              );
            }
            return <code className="px-1.5 py-0.5 rounded-md bg-white/10 text-[0.85em]">{children}</code>;
          },
          pre: ({ children }) => (
            <pre className="mt-2 mb-3 p-3 rounded-lg bg-black/40 border border-white/[0.08] overflow-x-auto text-xs leading-relaxed">
              {children}
            </pre>
          ),
          ul: ({ children }) => (
            <ul className="my-2 ml-4 space-y-1 list-disc">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-2 ml-4 space-y-1 list-decimal">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-white/15 px-3 py-1.5 text-left font-semibold">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border border-white/15 px-3 py-1.5">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}