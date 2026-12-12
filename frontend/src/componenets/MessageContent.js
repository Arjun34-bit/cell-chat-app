import React from "react";

const inlineParts = (text) => {
  const pattern = /(\*\*.+?\*\*|\[u\].+?\[\/u\])/g;
  return text.split(pattern).filter(Boolean).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("[u]") && part.endsWith("[/u]")) return <u key={index}>{part.slice(3, -4)}</u>;
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
};

const MessageContent = ({ content = "" }) => {
  const lines = content.split("\n");
  return <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{lines.map((line, index) => line.startsWith("- ")
    ? <span key={index} style={{ display: "list-item", marginLeft: 20 }}>{inlineParts(line.slice(2))}</span>
    : <React.Fragment key={index}>{inlineParts(line)}{index < lines.length - 1 && <br />}</React.Fragment>)}</span>;
};

export default MessageContent;
