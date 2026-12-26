import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";

export default function Markdown({ children }) {
  return (
    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{children}</ReactMarkdown>
  );
}
