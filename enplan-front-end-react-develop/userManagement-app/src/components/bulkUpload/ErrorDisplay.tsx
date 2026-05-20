import React from 'react';
import { Box, Typography } from '@mui/material';

interface ErrorDisplayProps {
  error: string;
  /** When true, show single-line ellipsis (legacy). */
  showEllipsis?: boolean;
  /** Number of lines to clamp the message to (preferred). If provided, message will be clamped to this many lines. */
  lines?: number;
}

/**
 * Reusable error display component for file upload errors.
 * Renders the error icon only beside the first line. If `lines` is provided
 * and the message contains a newline (or matches the known mandatory message),
 * the remainder is rendered on the second line indented to align with text.
 */
const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, showEllipsis = false, lines }) => {
  const multiLine = typeof lines === 'number' && lines > 0;

  // Prepare a renderable text value. For the consolidated mandatory message,
  // insert an explicit newline so it renders on two lines in predictable order.
  let displayText = error ?? '';
  const mandatoryMsg = 'Some mandatory fields are missing. Please check and re-upload the file.';
  if (multiLine && displayText === mandatoryMsg && !displayText.includes('\n')) {
    displayText = displayText.replace('Some mandatory fields are missing. ', 'Some mandatory fields are missing.\n');
  }

  // Split at first newline so we can render icon only next to first line
  const newlineIndex = displayText.indexOf('\n');
  const firstLine = newlineIndex >= 0 ? displayText.substring(0, newlineIndex) : displayText;
  const restLine = newlineIndex >= 0 ? displayText.substring(newlineIndex + 1) : '';

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: restLine ? '4px' : 0,
        backgroundColor: '#FFFFFF',
        padding: '4px 8px',
        borderRadius: '4px',
        marginTop: showEllipsis ? '2px' : 0,
        width: '100%',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '14px',
            height: '14px',
            flexShrink: 0,
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="7" cy="7" r="6.5" stroke="#EF5350" strokeWidth="1.5" fill="none" />
            <path d="M4 4L10 10" stroke="#EF5350" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </Box>

        <Typography
          sx={{
            fontFamily:
              "'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            fontWeight: 400,
            fontSize: '10px',
            color: '#EF5350',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: showEllipsis ? 'nowrap' : 'normal',
            display: 'block',
            lineHeight: '14px',
            flex: showEllipsis ? 1 : 'none',
            minWidth: showEllipsis ? 0 : 'auto',
          }}
        >
          {firstLine}
        </Typography>
      </Box>

      {restLine ? (
        <Typography
          sx={{
            fontFamily:
              "'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            fontWeight: 400,
            fontSize: '10px',
            color: '#EF5350',
            whiteSpace: 'normal',
            display: 'block',
            lineHeight: '14px',
            // Indent to align with the start of the first line text (icon width + gap)
            marginLeft: '18px',
            // Clamp if multiLine and lines provided
            overflow: multiLine ? 'hidden' : undefined,
            maxHeight: multiLine ? `calc(14px * ${lines})` : undefined,
          }}
        >
          {restLine}
        </Typography>
      ) : null}
    </Box>
  );
};

export default ErrorDisplay;
