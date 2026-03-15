import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import 'katex/dist/katex.min.css';

interface MathTextProps {
  children: string;
  className?: string;
  inline?: boolean;
}

export const MathText: React.FC<MathTextProps> = ({ children, className, inline }) => {
  let content = (children || '').replace(/<br\s*\/?>/gi, '\n\n');
  
  // Highlight specific text
  content = content.replace(/(Leave all answers to 2 decimal places)/gi, '<mark style="background-color: #ffff00;">$1</mark>');

  const Wrapper = inline ? 'span' : 'div';
  return (
    <Wrapper className={`math-content ${className || ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeRaw]}
        components={inline ? { p: React.Fragment } : undefined}
      >
        {content}
      </ReactMarkdown>
    </Wrapper>
  );
};
