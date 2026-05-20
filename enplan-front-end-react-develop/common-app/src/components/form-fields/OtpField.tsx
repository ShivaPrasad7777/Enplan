import React, { useEffect, useRef } from 'react';
import { TextField as MuiTextField, Box } from '@mui/material';
import './styles.scss';

type OtpFieldProps = {
  length?: number;
  value?: string;
  onChange?: (val: string) => void;
  autoFocus?: boolean;
  name?: string;
};

const OtpField: React.FC<OtpFieldProps> = ({ length = 6, value = '', onChange, autoFocus = false, name }) => {
  const digits = (value ?? '').padEnd(length, ' ').slice(0, length).split('').map(c => (/\d/.test(c) ? c : ''));
  const firstEmpty = digits.findIndex(d => !d);
  // If no empty found, firstEmpty will be -1 which means all filled
  const inputsRef = useRef<HTMLInputElement[]>([]);

  useEffect(() => {
    if (autoFocus && inputsRef.current[0]) {
      try { inputsRef.current[0].focus(); } catch (e) { /* ignore */ }
    }
  }, [autoFocus]);

  // Set value at index and return the new digits array; preserve empty slots as spaces
  const setValueAt = (idx: number, char: string) => {
    const arr = digits.slice();
    arr[idx] = char;
    const joined = arr.map(c => c || ' ').join('');
    onChange?.(joined);
    return arr;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, idx: number) => {
    // Only allow changes on editable indices (already entered OR first empty)
    const editable = Boolean(digits[idx]) || idx === firstEmpty || firstEmpty === -1;
    if (!editable) return;
    const v = e.target.value ?? '';
    const digit = String(v).replace(/\D/g, '').slice(0, 1);
    const newDigits = setValueAt(idx, digit);
    if (digit) {
      // focus next editable index based on updated digits (delay to allow DOM/state update)
      const newFirstEmpty = newDigits.findIndex(d => !d);
      for (let j = idx + 1; j < length; j += 1) {
        const isEditable = Boolean(newDigits[j]) || j === newFirstEmpty || newFirstEmpty === -1;
        if (isEditable && inputsRef.current[j]) {
          setTimeout(() => { try { inputsRef.current[j]?.focus(); } catch (e) { /* ignore */ } }, 0);
          break;
        }
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Backspace') {
      if (!digits[idx]) {
        // move to previous entered value
        for (let j = idx - 1; j >= 0; j -= 1) {
          if (digits[j]) {
            setTimeout(() => { try { inputsRef.current[j]?.focus(); } catch (err) { /* ignore */ } }, 0);
            setValueAt(j, '');
            break;
          }
        }
      } else {
        setValueAt(idx, '');
      }
    } else if (e.key === 'ArrowLeft' && inputsRef.current[idx - 1]) {
      setTimeout(() => { try { inputsRef.current[idx - 1]?.focus(); } catch (err) { /* ignore */ } }, 0);
    } else if (e.key === 'ArrowRight' && inputsRef.current[idx + 1]) {
      setTimeout(() => { try { inputsRef.current[idx + 1]?.focus(); } catch (err) { /* ignore */ } }, 0);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const raw = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!raw) return;
    // start paste at the first empty field, otherwise at 0
    const start = firstEmpty >= 0 ? firstEmpty : 0;
    const arr = raw.slice(0, length - start).split('');
    const newDigits = digits.slice();
    for (let i = 0; i < arr.length; i += 1) {
      newDigits[start + i] = arr[i] || '';
    }
    // preserve positions with spaces
    onChange?.(newDigits.map(c => c || ' ').join(''));
    const lastIdx = Math.min(start + arr.length - 1, length - 1);
    try { setTimeout(() => { try { inputsRef.current[lastIdx]?.focus(); } catch (err) { /* ignore */ } }, 0); } catch (e) { /* ignore */ }
  };

  // Always return the index of the first empty editable box, or null if none
  const findFirstEmptyEditable = () => {
    return firstEmpty >= 0 ? firstEmpty : null;
  };

  // Calculate square size to be consistent and responsive, using a base unit
  const sizePx = 56; // square size in px
  const gapPx = 8; // gap between boxes

  return (
    <Box sx={{ display: 'flex', gap: `${gapPx}px`, alignItems: 'center', justifyContent: 'center' }} aria-label={name ?? 'OTP Input'}>
      {Array.from({ length }).map((_, i) => {
        const inputId = `${name ?? 'otp'}-digit-${i}`;
        const editable = Boolean(digits[i]) || i === firstEmpty || firstEmpty === -1;

        const handleMouseDownInput = (e: React.MouseEvent<HTMLInputElement>) => {
          if (!editable) {
            e.preventDefault();
            const target = findFirstEmptyEditable();
            if (target !== null && inputsRef.current[target]) {
              try { inputsRef.current[target].focus(); } catch (err) { /* ignore */ }
            }
          }
        };

        const handleFocusInput = (e: React.FocusEvent<HTMLInputElement>) => {
          if (!editable) {
            e.preventDefault();
            const target = findFirstEmptyEditable();
            if (target !== null && inputsRef.current[target]) {
              try { inputsRef.current[target].focus(); } catch (err) { /* ignore */ }
            } else {
              try { (e.target as HTMLElement).blur(); } catch (err) { /* ignore */ }
            }
          }
        };

        const handleBlurInput = (e: React.FocusEvent<HTMLInputElement>) => {
          // Ensure non-editable never regains focus: move to first empty if available
          if (!editable) {
            const target = findFirstEmptyEditable();
            if (target !== null && inputsRef.current[target]) {
              try { inputsRef.current[target].focus(); } catch (err) { /* ignore */ }
            }
          }
        };

        return (
        <MuiTextField
          key={inputId}
          className={`form-field__input otp-field__input ${editable ? '' : 'otp-field__noneditable'}`}
          value={digits[i] ?? ''}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e as any, i)}
          onPaste={editable ? handlePaste : undefined}
          inputRef={(el: HTMLInputElement | null) => { if (el) inputsRef.current[i] = el; }}
          // use readOnly to preserve native focus/visuals but prevent editing
          // `inputProps` is deprecated; use `slotProps.input` to pass props to the underlying input element
          slotProps={{
            input: {
              id: inputId,
              maxLength: 1,
              inputMode: 'numeric',
              pattern: '\\d*',
              readOnly: !editable,
              tabIndex: editable ? 0 : -1,
              onMouseDown: handleMouseDownInput,
              onFocus: handleFocusInput,
              onBlur: handleBlurInput,
              style: {
                textAlign: 'center' as const,
                padding: 0,
                fontSize: '18px',
                fontWeight: 600,
                fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                color: '#5F6368',
                height: `${sizePx}px`,
                lineHeight: `${sizePx}px`,
                boxSizing: 'border-box' as const,
              }
            }
          }}
          variant="outlined"
          size="small"
          sx={{
            width: `${sizePx}px`,
            minWidth: `${sizePx}px`,
            '& .MuiOutlinedInput-root': { height: `${sizePx}px`, padding: 0, borderRadius: '8px', boxSizing: 'border-box' },
            '& .MuiOutlinedInput-input': { textAlign: 'center', padding: 0, height: `${sizePx}px`, boxSizing: 'border-box' },
            // ensure disabled fields visually remain transparent for OTP
            '& .MuiOutlinedInput-root.Mui-disabled': { backgroundColor: 'transparent' },
            '& .MuiOutlinedInput-root.Mui-disabled .MuiInputBase-input': { WebkitTextFillColor: 'inherit' }
          }}
        />
      )})}
    </Box>
  );
};

export default OtpField;
