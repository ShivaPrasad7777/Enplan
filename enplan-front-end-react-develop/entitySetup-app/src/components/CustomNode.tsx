import React from 'react';
import { Handle, Position } from 'reactflow';
import { Box, Typography } from '@mui/material';
import { getEntityColors } from '../utils/graphUtils';
import Abbreviation from 'commonApp/components/common/Abbreviation';

interface CustomNodeData {
  label: string;
  entityType: string;
  displayName: string;
  totalDescendantsCount?: number; // Changed to reflect total descendants count
}

interface CustomNodeProps {
  data: CustomNodeData;
}

const CustomNode: React.FC<CustomNodeProps> = ({ data }) => {
  const colors = getEntityColors(data.entityType);
  const isRollup = data.entityType?.toLowerCase().includes('rollup');
  // Compute badge text separately to avoid nested ternary in JSX
  const badgeText = (() => {
    const count = typeof data.totalDescendantsCount === 'number' ? data.totalDescendantsCount : 0;
    if (count > 0) return count < 10 ? `0${count}` : String(count);
    return '';
  })();
  
  // Generate two-letter abbreviation from display name
  const getAbbreviation = (name: string) => {
    if (!name) return 'EN';
    const words = name.split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Truncation handled by `Abbreviation` component (measures overflow)
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: 3,
        py: 2,
        border: `1px solid ${colors.border}`,
        borderRadius: '6px',
        width: 246,
        height: 80,
        backgroundColor: '#ffffff', // Changed to white for both entity types
        position: 'relative',
        transition: 'all 0.2s ease',
        cursor: 'default' // Remove hand cursor, show normal cursor
      }}
    >
      {/* Invisible input handle (left side) - for arrows to connect */}
      <Handle
        type="target"
        position={Position.Left}
        style={{ 
          background: 'transparent', 
          width: 20, 
          height: 20,
          border: 'none',
          opacity: 0,
          pointerEvents: 'none'
        }}
      />

      {/* Entity icon */}
      <Box
        sx={{
          width: 46,
          height: 46,
          borderRadius: '50%',
          border: `1px solid ${colors.border}`,
          color: colors.border,
          backgroundColor: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 500,
          fontSize: '13px',
          flexShrink: 0,
        }}
      >
        {getAbbreviation(data.displayName)}
      </Box>

        {/* Entity information */}
        {/* minWidth:0 ensures this flex child can shrink so the value <abbr>
          can truncate with an ellipsis. This scopes the fix locally rather
          than changing global styles that are used by many components. */}
        <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 0.5, minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: '10px',
            color: '#5F6368',
            fontWeight: 400,
            lineHeight: 1.2,
          }}
        >
          <Abbreviation text={data.displayName ?? 'N/A'} />
        </Typography>
        <Typography
          sx={{
            fontSize: '10px',
            color: '#5F6368',
            lineHeight: 1.2,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 0.5
          }}
        >
          <span style={{ fontWeight: 700, flex: '0 0 auto' }}>Entity Type: </span>
          {data.entityType ? (
            <span style={{ flex: '1 1 auto', minWidth: 0 }}>{data.entityType}</span>
          ) : (
            'N/A'
          )}
        </Typography>
      </Box>

      {/* Endpoint indicator badge for Rollup entities */}
      {isRollup && (
        <Box
          sx={{
            position: 'absolute',
            right: -8,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 17,
            height: 17,
            borderRadius: '50%',
            backgroundColor: data.totalDescendantsCount !== 0 ? colors.border : '#ffffff',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 400,
            fontSize: '9px',
            border: `1px solid ${colors.border}`,
            boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
            zIndex: 10
          }}
        >
          {/* Reason: show a leading zero for single-digit counts so the small
          circular badge keeps a consistent width (e.g. '05' vs '5'), and
          render an empty string for 0/undefined to hide the text when there
          are no descendants. Use explicit numeric comparisons so `0` isn't
          treated as falsy and accidentally hidden. */}
          {badgeText}
        </Box>
      )}

      {/* Purple circle indicator for Planning entities */}
      {!isRollup && (
        <Box
          sx={{
            position: 'absolute',
            right: -8,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 17,
            height: 17,
            borderRadius: '50%',
            backgroundColor: '#ffffff',
            border: `1px solid ${colors.border}`,
            zIndex: 10
          }}
        />
      )}

      {/* Invisible output handle (right side) - for arrows to connect */}
      <Handle
        type="source"
        position={Position.Right}
        style={{ 
          background: 'transparent', 
          width: 20, 
          height: 20,
          border: 'none',
          opacity: 0,
          pointerEvents: 'none'
        }}
      />
    </Box>
  );
};

export default CustomNode;
