import { cn } from "@/lib/utils";
import "github-markdown-css/github-markdown.css";
import RMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface IProps {
  content: string;
  className?: string;
}

export default function Markdown({ content, className }: IProps) {
  return (
    <div className={cn("markdown-body", className)}>
      <RMarkdown remarkPlugins={[remarkGfm]}>{content}</RMarkdown>
    </div>
  );
}
