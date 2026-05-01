import { useState, useEffect, useRef } from 'react';

interface StoryPanelProps {
  text: string;
  onComplete?: () => void;
  skip?: boolean;
}

export default function StoryPanel({ text, onComplete, skip = false }: StoryPanelProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const indexRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    indexRef.current = 0;
    setDisplayedText('');
    setIsComplete(false);
  }, [text]);

  useEffect(() => {
    if (skip) {
      setDisplayedText(text);
      setIsComplete(true);
      onComplete?.();
      return;
    }

    if (indexRef.current >= text.length) {
      setIsComplete(true);
      onComplete?.();
      return;
    }

    const interval = setInterval(() => {
      if (indexRef.current < text.length) {
        const nextChar = text[indexRef.current];
        if (nextChar !== undefined) {
          setDisplayedText(prev => prev + nextChar);
        }
        indexRef.current++;
      } else {
        clearInterval(interval);
        setIsComplete(true);
        onComplete?.();
      }
    }, 18); // 略慢一点，让节奏有沉浸感

    return () => clearInterval(interval);
  }, [text, skip, onComplete]);

  // 自动滚动到底部
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [displayedText]);

  // Markdown 风格渲染（** 加粗 + \n 换行）
  const renderedText = displayedText
    .split('\n')
    .map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const rendered = parts.map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong
              key={j}
              className="font-bold"
              style={{ color: '#fcd34d' }}
            >
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      });
      return (
        <span key={i}>
          {rendered}
          {i < text.split('\n').length - 1 && <br />}
        </span>
      );
    });

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-5 py-4 cursor-pointer"
      onClick={() => {
        if (!isComplete) {
          // 点击跳过打字效果
          setDisplayedText(text);
          setIsComplete(true);
          indexRef.current = text.length;
          onComplete?.();
        }
      }}
    >
      <div className="max-w-2xl mx-auto">
        <p
          className="text-[15px] leading-[1.9] text-fire-text/95"
          style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
        >
          {renderedText}
          {!isComplete && (
            <span
              className="inline-block w-1 h-4 ml-0.5 align-middle"
              style={{
                background: 'var(--fire)',
                animation: 'blink 0.8s steps(1) infinite',
              }}
            />
          )}
        </p>
      </div>
    </div>
  );
}
