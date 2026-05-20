import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Box, Slider, Typography } from '@mui/material';
import './CustomSlider.scss';

interface CustomSliderProps {
  value: number[];
  min?: number;
  max?: number;
  currentValue?: number;
  leftLabel?: string;
  rightLabel?: string;
  disabled?: boolean;
  className?: string;
  width?: number | string;
  height?: number;
  showCurrentValueMarker?: boolean;
  currentValueLabel?: string;
  trackColor?: string;
  railColor?: string;
  thumbColor?: string;
  labelColor?: string;
  onChange?: (event: Event, newValue: number | number[]) => void;
  onChangeCommitted?: (event: Event, newValue: number | number[]) => void;
  valueLabelDisplay?: 'on' | 'auto' | 'off';
  step?: number;
  marks?: boolean | Array<{ value: number; label?: string }>;
  orientation?: 'horizontal' | 'vertical';
}

const CustomSlider: React.FC<CustomSliderProps> = ({
  value,
  min = 2000,
  max = 2050,
  currentValue,
  leftLabel,
  rightLabel,
  disabled = false,
  className = '',
  width = 420,
  height = 10,
  showCurrentValueMarker = true,
  currentValueLabel = 'CV',
  trackColor = 'rgba(0, 111, 230, 1)',
  railColor = 'rgba(240, 239, 239, 1)',
  thumbColor = '#1976d2',
  labelColor = '#5F6368',
  onChange,
  valueLabelDisplay = 'auto',
  step = 1,
  marks = false,
  orientation = 'horizontal',
  onChangeCommitted,
}) => {
  const railRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(0);
  const [measuredLeftOffset, setMeasuredLeftOffset] = useState<number>(0);
  const activeThumbRef = useRef<number | undefined>(undefined);

  // Measure actual rail width after render
  useEffect(() => {
    const measure = () => {
      if (!railRef.current || !containerRef.current) return;
      const railElement = railRef.current.querySelector('.MuiSlider-rail');
      if (!railElement) return;
      const railRect = railElement.getBoundingClientRect();
      const containerRect = containerRef.current.getBoundingClientRect();
      const actualWidth = railElement.clientWidth || Math.max(0, Math.round(railRect.width));
      const leftOffset = Math.round(railRect.left - containerRect.left);
      if (actualWidth > 0) setMeasuredWidth(actualWidth);
      setMeasuredLeftOffset(leftOffset);
    };

    measure();
    // observe resize to keep measurements accurate
    const ro = (window as any).ResizeObserver ? new (window as any).ResizeObserver(measure) : null;
    if (ro && containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', measure);
    return () => {
      if (ro && containerRef.current) ro.unobserve(containerRef.current);
      window.removeEventListener('resize', measure);
    };
  }, [width, value]);

  // Track which thumb is being interacted with (pointer or keyboard)
  useEffect(() => {
    const root = railRef.current;
    if (!root) return;

    const onPointerDown = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement;
      const thumbEl = target.closest('.MuiSlider-thumb');
      if (thumbEl && root) {
        const thumbs = Array.from(root.querySelectorAll('.MuiSlider-thumb'));
        const idx = thumbs.indexOf(thumbEl);
        if (idx >= 0) activeThumbRef.current = idx;
      } else {
        // clicking on rail/track -> treat as pan (undefined)
        activeThumbRef.current = undefined;
      }
    };

    const clearActive = () => {
      activeThumbRef.current = undefined;
    };

    root.addEventListener('pointerdown', onPointerDown, { capture: true });
    window.addEventListener('pointerup', clearActive);
    window.addEventListener('mouseup', clearActive);
    window.addEventListener('touchend', clearActive);

    return () => {
      root.removeEventListener('pointerdown', onPointerDown, { capture: true });
      window.removeEventListener('pointerup', clearActive);
      window.removeEventListener('mouseup', clearActive);
      window.removeEventListener('touchend', clearActive);
    };
  }, [railRef]);

  // Calculate positions for labels based on slider values using measured width and left offset
  const getLabelPosition = (val: number) => {
    const sliderRange = max - min;
    const ratio = sliderRange > 0 ? (val - min) / sliderRange : 0;
    return measuredLeftOffset + ratio * measuredWidth;
  };

  // Calculate current value position if provided
  const getCurrentValuePosition = () => {
    if (currentValue == null) return null;
    const sliderRange = max - min;
    const ratio = sliderRange > 0 ? (currentValue - min) / sliderRange : 0;
    return measuredLeftOffset + ratio * measuredWidth;
  };

  const currentValuePos = getCurrentValuePosition();
  
  // Check if slider is active (has blue track)
  const isSliderActive = Array.isArray(value) && value.length > 0 && trackColor !== 'transparent';

  

  const handleSliderChange = useCallback((event: Event, newValue: number | number[]) => {
    let active = activeThumbRef.current;

    if (active === undefined && Array.isArray(newValue) && Array.isArray(value) && value.length === 2) {
      const [oldL, oldR] = value;
      const [newL, newR] = newValue;
      if (newL !== oldL && newR === oldR) active = 0;
      else if (newR !== oldR && newL === oldL) active = 1;
      else active = undefined;
    }

    if (onChange) {
      // Avoid mutating possibly-readonly/native Event objects. Try to create a
      // shallow wrapper that exposes `activeThumb`; if that fails, pass the
      // original event unchanged.
      try {
        const wrapper: any = Object.create(event);
        wrapper.activeThumb = active;
        onChange(wrapper, newValue);
      } catch (e) {
        onChange(event, newValue);
      }
    }
  }, [onChange, value]);

  // Forward commit (mouse/touch up) events to caller, exposing active thumb if known
  const handleChangeCommitted = useCallback((event: Event, newValue: number | number[]) => {
    if (!onChangeCommitted) return;
    try {
      const wrapper: any = Object.create(event);
      wrapper.activeThumb = activeThumbRef.current;
      onChangeCommitted(wrapper, newValue);
    } catch (e) {
      onChangeCommitted(event, newValue);
    }
  }, [onChangeCommitted]);

  return (
    <Box className={`custom-slider ${className}`}>
      <Box 
        className="custom-slider__container"
        ref={containerRef}
        style={{ width: typeof width === 'number' ? `${width}px` : width }}
      >
        <Slider
          ref={railRef}
          value={value}
          disabled={disabled}
          valueLabelDisplay={valueLabelDisplay}
          min={min}
          max={max}
          step={step}
          marks={marks}
          orientation={orientation}
          onChange={handleSliderChange}
          onChangeCommitted={handleChangeCommitted}
          className="custom-slider__slider"
          sx={{
            width: '100%',
            height: `${height}px`,
            cursor: disabled ? 'default' : 'pointer',
            '& .MuiSlider-track': {
              backgroundColor: trackColor,
              height: `${height}px`,
              cursor: disabled ? 'default' : 'pointer',
            },
            '& .MuiSlider-rail': {
              backgroundColor: railColor,
              width: '100%',
              height: `${height}px`,
              cursor: disabled ? 'default' : 'pointer',
            },
            '& .MuiSlider-thumb': {
              backgroundColor: 'white',
              border: '1px solid #1976d2',
              width: '13px',
              height: '13px',
              boxShadow: 'none !important',
              cursor: disabled ? 'default' : 'grab',
              '&:hover': {
                boxShadow: 'none !important',
              },
              '&:focus': {
                boxShadow: 'none !important',
              },
              '&:active': {
                boxShadow: 'none !important',
                cursor: disabled ? 'default' : 'grabbing',
              },
            },
            '& .MuiSlider-valueLabel': {
              backgroundColor: thumbColor,
              color: 'white',
              fontSize: '12px',
              fontWeight: 500,
            },
          }}
        />
        
        {/* Current Value Marker */}
        {showCurrentValueMarker && currentValue && currentValuePos !== null && (
          <>
            <Box 
              className={`custom-slider__divider ${isSliderActive ? 'custom-slider__divider--active' : ''}`}
              style={{ left: `${currentValuePos}px`, height: `${height}px`, top: `calc(50% - 3px)` }}
            />
            <Typography 
              variant="caption" 
              className="custom-slider__cv-text"
              style={{ 
                left: `${currentValuePos}px`,
                color: labelColor
              }}
            >
              {currentValueLabel}
            </Typography>
          </>
        )}
        
        {/* Dynamic Labels */}
        {leftLabel && value.length > 0 && (
          <Typography 
            variant="caption" 
            className="custom-slider__thumb-label"
            style={{ 
              left: `${Math.max(0, getLabelPosition(value[0]) - 0 )}px`,
              color: labelColor,
              transform: 'translateX(-100%)'
            }}
          >
            {leftLabel}
          </Typography>
        )}
        {rightLabel && value.length > 1 && (
          <Typography 
            variant="caption" 
            className="custom-slider__thumb-label"
            style={{ 
              left: `${Math.min(measuredLeftOffset + measuredWidth, getLabelPosition(value[1]))}px`,
              color: labelColor,
              transform: 'translateX(0)'
            }}
          >
            {rightLabel}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default CustomSlider;
