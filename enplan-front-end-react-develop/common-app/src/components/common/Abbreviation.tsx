import React, { useEffect, useRef, useState } from 'react';

export interface AbbreviationProps {
  text?: string | null;
  style?: React.CSSProperties;
  className?: string;
  tabIndexWhenTruncated?: number | null;
}

const Abbreviation: React.FC<AbbreviationProps> = ({
  text,
  style,
  className,
  tabIndexWhenTruncated = 0,
}) => {
  const elRef = useRef<HTMLElement | null>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  const checkTruncation = () => {
    const el = elRef.current;
    if (!el) {
      setIsTruncated(false);
      return;
    }
    setIsTruncated(el.scrollWidth > el.clientWidth);
  };

  useEffect(() => {
    const el = elRef.current;
    if (!el) return undefined;

    let ro: ResizeObserver | null = null;
    if ((window as any).ResizeObserver) {
      ro = new (window as any).ResizeObserver(() => checkTruncation());
      if (ro) ro.observe(el);
    } else {
      window.addEventListener('resize', checkTruncation);
    }

    checkTruncation();

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', checkTruncation);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const baseStyle: React.CSSProperties = {
    display: 'block',
    width: '100%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    verticalAlign: 'middle',
    ...style,
  };

  if (!text) return <span>N/A</span>;

  return isTruncated ? (
    <abbr
      ref={elRef as any}
      title={text}
      tabIndex={tabIndexWhenTruncated ?? undefined}
      aria-label={text}
      className={className}
      style={{ ...baseStyle, pointerEvents: 'auto' }}
    >
      {text}
    </abbr>
  ) : (
    <span ref={elRef as any} className={className} style={baseStyle}>
      {text}
    </span>
  );
};

export default Abbreviation;
