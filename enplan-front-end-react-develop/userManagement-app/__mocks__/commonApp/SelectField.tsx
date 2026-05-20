import React, { useRef, useEffect, useState } from 'react';

const SelectField = ({ 
  label, 
  value, 
  onChange, 
  error, 
  errorMessage, 
  placeholder, 
  required, 
  disabled,
  options,
  timePicker // when true, render a compact vertical time-picker mock
}: any) => {
  const toValue = (option: any) => {
    if (option === null || option === undefined) return '';
    if (typeof option === 'string' || typeof option === 'number') return String(option);
    if (typeof option.value !== 'undefined') return String(option.value);
    if (typeof option.label !== 'undefined') return String(option.label);
    try { return JSON.stringify(option); } catch (e) { return String(option); }
  };

  const toLabel = (option: any) => {
    if (option === null || option === undefined) return '';
    if (typeof option === 'string' || typeof option === 'number') return String(option);
    if (typeof option.label !== 'undefined') return String(option.label);
    if (typeof option.value !== 'undefined') return String(option.value);
    try { return JSON.stringify(option); } catch (e) { return String(option); }
  };

  const handleChange = (e: any) => {
    onChange(e.target.value);
  };

  // time picker helpers
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

  // --- hooks for timePicker (must be at top-level of component) ---
  const colsTop: any[] = Array.isArray(options) ? options : [];
  const curValuesTop = Array.isArray(value) ? value : (typeof value === 'string' && value ? value.split(',') : []);
  const rowHeight = 36;
  const visibleRows = 3;

  const [selectedIdxs, setSelectedIdxs] = useState<number[]>(() => colsTop.map((col, i) => {
    const cur = curValuesTop[i] || col[Math.floor(col.length/2)];
    const idx = Math.max(0, col.indexOf(cur));
    return idx;
  }));

  useEffect(() => {
    const vals = selectedIdxs.map((si, i) => (colsTop[i] && colsTop[i][si] ? colsTop[i][si] : ''));
    onChange(vals);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIdxs.join('|')]);

  const clampIdx = (colIdx: number, idx: number) => {
    const max = Math.max(0, (colsTop[colIdx] || []).length - 1);
    return Math.max(0, Math.min(max, idx));
  };

  const changeBy = (colIdx: number, delta: number) => {
    setSelectedIdxs(prev => {
      const next = [...prev];
      next[colIdx] = clampIdx(colIdx, (next[colIdx] ?? 0) + delta);
      return next;
    });
  };

  // Dragging ref and handlers for per-column thumb
  const draggingRef = useRef<{col: number|null, startY: number, startIdx: number, trackTop: number, trackHeight: number} | null>(null);

  const onThumbPointerDownRoot = (e: React.PointerEvent, colIdx: number, trackTop: number, trackHeight: number) => {
    const el = e.currentTarget as Element;
    el.setPointerCapture?.(e.pointerId);
    draggingRef.current = { col: colIdx, startY: e.clientY, startIdx: selectedIdxs[colIdx], trackTop, trackHeight };
  };

  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      if (!draggingRef.current) return;
      const d = draggingRef.current;
      const dy = ev.clientY - d.startY;
      const col = d.col!;
      const items = colsTop[col] || [];
      const maxIdx = Math.max(0, items.length - 1);
      if (maxIdx === 0) return;
      const thumbH = 28;
      const inner = Math.max(4, d.trackHeight - thumbH);
      const step = inner / maxIdx;
      const deltaIdx = Math.round(dy / step);
      const newIdx = clampIdx(col, d.startIdx + deltaIdx);
      setSelectedIdxs(prev => {
        const next = [...prev]; next[col] = newIdx; return next;
      });
    };

    const onUp = (_ev: PointerEvent) => { draggingRef.current = null; };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [colsTop, selectedIdxs]);

  const renderTimePicker = () => {
    // Expect `options` to be an array of columns, each column is array of items
    const cols = colsTop;

    return (
      <div style={{display: 'flex', gap: 18, alignItems: 'center', padding: 8, background: '#fff', borderRadius: 8}}>
        {cols.map((col, colIdx) => {
          const items = col || [];
          const maxIdx = Math.max(0, items.length - 1);
          const thumbH = 28;
          const trackH = rowHeight * visibleRows - 8; // inner track height
          const inner = Math.max(4, trackH - thumbH);
          const step = maxIdx > 0 ? inner / maxIdx : 0;
          const topOffset = step * (selectedIdxs[colIdx] ?? 0);
          return (
            <div key={colIdx} style={{width: 64, textAlign: 'center', userSelect: 'none', position: 'relative'}}>
              <div style={{height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <button aria-label={`inc-${colIdx}`} onClick={() => changeBy(colIdx, 1)} style={{background: 'transparent', border: 'none', cursor: 'pointer', padding: 4}}>
                  <div style={{width:0,height:0,borderLeft:'6px solid transparent',borderRight:'6px solid transparent',borderBottom:'8px solid #777',margin: '0 auto'}} />
                </button>
              </div>

              <div style={{height: rowHeight * visibleRows, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0}}>
                  {[-1, 0, 1].map(offset => {
                    const idx = clampIdx(colIdx, (selectedIdxs[colIdx] ?? 0) + offset);
                    const text = items[idx] ?? '';
                    const isCenter = offset === 0;
                    return (
                      <div key={offset} style={{height: rowHeight, minWidth: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isCenter ? '#f3f5f7' : 'transparent', borderRadius: 6, margin: 4}}>
                        <div style={{padding: '6px 8px', color: '#333'}}>{text}</div>
                      </div>
                    );
                  })}
                </div>
                  {/* centered vertical track with draggable pill */}
                  <div style={{position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: '50%', translate: '0 -50%', height: trackH, width: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <div style={{width: 6, height: '100%', background: '#eee', borderRadius: 12}} />
                    <div
                      onPointerDown={(e) => onThumbPointerDownRoot(e, colIdx, 0, trackH)}
                      style={{position: 'absolute', top: topOffset - (thumbH/2) + (trackH/2), width: 12, height: thumbH, borderRadius: 8, background: '#999', boxShadow: '0 1px 2px rgba(0,0,0,0.12)', cursor: 'grab'}}
                    />
                  </div>
              </div>

              <div style={{height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <button aria-label={`dec-${colIdx}`} onClick={() => changeBy(colIdx, -1)} style={{background: 'transparent', border: 'none', cursor: 'pointer', padding: 4}}>
                  <div style={{width:0,height:0,borderLeft:'6px solid transparent',borderRight:'6px solid transparent',borderTop:'8px solid #777',margin: '0 auto'}} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div data-testid={`form-field-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
      <label style={{display: 'block', marginBottom: 6}}>{label} {required && '*'}</label>
      {timePicker ? (
        renderTimePicker()
      ) : (
        <select
          value={value || ''}
          onChange={handleChange}
          disabled={disabled}
          data-testid={`select-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
        >
          <option value="">{placeholder}</option>
          {(options || []).map((option: any, idx: number) => (
            <option key={`${toValue(option)}-${idx}`} value={toValue(option)}>{toLabel(option)}</option>
          ))}
        </select>
      )}
      {error && (
        <div data-testid={`error-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>{errorMessage}</div>
      )}
    </div>
  );
};

export default SelectField;
