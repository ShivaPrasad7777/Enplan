import React from 'react';
let __efsSkeletonIdCounter = 0;
import './SkeletonList.scss';

interface SkeletonListProps {
  rows?: number; // number of small rows under the top block
  rowHeight?: number;
  avatar?: boolean;
  className?: string;
  topHeight?: number; // height of the large top block
  padding?: number; // wrapper padding
  gap?: number; // vertical gap between items
  dividerHeight?: number; // spacer between top block and rows
  avatarSize?: number;
  topBorderRadius?: number;
  lineBorderRadius?: number;
  'data-testid'?: string;
  // New: explicit layout blocks. Each block may specify a fixed height (px) or be a flex-fill block when height omitted.
  blocks?: Array<{ height?: number; avatar?: boolean }>;
  // Allow skeleton to visually extend horizontally beyond the container (px)
  extendHorizontal?: number;
}

const SkeletonList: React.FC<SkeletonListProps> = ({
  rows = 4,
  rowHeight = 34,
  avatar = false,
  className,
  topHeight = 140,
  padding = 12,
  gap = 8,
  dividerHeight = 12,
  avatarSize = 28,
  topBorderRadius = 6,
  lineBorderRadius = 4,
  blocks,
  extendHorizontal = 0,
  ['data-testid']: testId
}) => {
  // Base ID ref used for keys in both rendering paths. Must be a top-level hook.
  const baseIdRef = React.useRef<string | null>(null);
  if (!baseIdRef.current) {
    __efsSkeletonIdCounter += 1;
    baseIdRef.current = `efs-${__efsSkeletonIdCounter}`;
  }
  // If explicit blocks provided, render them in column; blocks without height will flex-fill remaining space.
  const renderBlocks = () => {
    /* istanbul ignore next */
    const items = Array.isArray(blocks) ? blocks : [];
    // baseIdRef is declared at component scope to comply with React Hooks rules

    return items.map((blk, idx) => {
    const key = `${baseIdRef.current}-blk-${blk.height ?? 'flex'}-${blk.avatar ? 1 : 0}-${idx}`;
      if (typeof blk.height === 'number') {
        return (
          <div key={key} style={{ height: blk.height }} className="efs-skeletonRow">
            {blk.avatar && <div className="efs-avatar" style={{ width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }} />}
            <div className="efs-line" style={{ height: blk.height, borderRadius: lineBorderRadius }} />
          </div>
        );
      }
      // flex-fill block
      return (
        <div key={key} style={{ display: 'flex', flex: 1, alignItems: 'stretch' }}>
          <div style={{ flex: 1 }} className="efs-line" />
        </div>
      );
    });
  };

  // Backwards-compatible rendering: top block + divider + rows
  // Only use the fallback layout when `blocks` is undefined. If `blocks` is an
  // empty array we intentionally fall-through so `renderBlocks()` runs (helpful
  // for testing and for explicit empty layouts).
  if (blocks === undefined) {
    const arr = Array.from({ length: rows });
    return (
      <div
        className={"efs-skeletonWrapper " + (className ?? '')}
        data-testid={testId ?? 'skeleton-list'}
        style={{ padding: `${padding}px`, gap: `${gap}px`, marginLeft: `-${extendHorizontal}px`, marginRight: `-${extendHorizontal}px` }}
      >
        {/* Top large rectangle to mimic image/header */}
        <div style={{ height: topHeight, borderRadius: topBorderRadius, overflow: 'hidden', background: 'transparent' }}>
          <div className="efs-line" style={{ height: '100%', borderRadius: topBorderRadius }} />
        </div>

        {/* Divider-ish spacing */}
        <div style={{ height: dividerHeight }} />

        {/* Small rows that mimic text lines */}
        {arr.map((_, i) => (
          <div key={`${baseIdRef.current}-row-${rowHeight}-${i}`} className="efs-skeletonRow" style={{ height: rowHeight }}>
            {avatar && (
              <div
                className="efs-avatar"
                style={{ width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }}
              />
            )}
            <div className="efs-line" style={{ height: rowHeight, borderRadius: lineBorderRadius }} />
          </div>
        ))}
      </div>
    );
  }

  const wrapperStyle = { padding: `${padding}px`, gap: `${gap}px`, display: 'flex', flexDirection: 'column', height: '100%', marginLeft: `-${extendHorizontal}px`, marginRight: `-${extendHorizontal}px` } as React.CSSProperties;

  /* istanbul ignore next */
  return (
    <div className={"efs-skeletonWrapper " + (className ?? '')} data-testid={testId ?? 'skeleton-list'} style={wrapperStyle}>
      {renderBlocks()}
    </div>
  );
};

export default SkeletonList;
