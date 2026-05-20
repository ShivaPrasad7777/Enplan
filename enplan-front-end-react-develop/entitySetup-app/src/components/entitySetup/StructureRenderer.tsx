import React, { Suspense } from 'react';
import { Box } from '@mui/material';
import ActionButton from 'commonApp/ActionButton';
// Module Federation imports
const CustomTooltip = React.lazy(() => import('commonApp/CustomTooltip'));
import { EntityModel } from '../../services/entitySetupService';
import { getIconUrl } from 'commonApp/iconUtils';

interface StructureRendererProps {
  entity: EntityModel;
  onViewStructure: (id: string | number | undefined, name?: string) => void;
}

const StructureRenderer: React.FC<StructureRendererProps> = ({ entity, onViewStructure }) => {
  return (
    <Suspense fallback={<div></div>}>
        <ActionButton
          disabled={!!entity.isDeleted && !entity.isEnabled}
          onClick={() => onViewStructure(entity.id, entity.displayName)}
          icon={
            <Box
              component="img"
              src={getIconUrl('family_history_24dp_5B6061.svg')}
              alt="Family History"
              onError={(e) => {
                console.error('Failed to load family history icon');
                e.currentTarget.style.display = 'none';
              }}
              sx={{
                width: 16,
                height: 16,
                transform: 'rotate(180deg)'
              }}
            />
          }
          text={"View Structure"}
          sx={{
            textTransform: 'none',
            width: '112px',
            marginRight: 7,
            justifyContent: 'flex-start',
            height: '100%',
            minHeight: '22px',
            display: 'flex',
            alignItems: 'center',
            alignSelf: 'stretch',
            boxSizing: 'border-box',
            // Override button padding for View Structure: 1px top/bottom, 0 left/right
            py: '1px',
            px: 0,
            transition: 'background-color 0.18s ease',
            // Limit hover styling to the inner content span. Ensure disabled state
            // doesn't show hover by forcing transparent background on the content
            // when the parent button has the disabled class.
            '&.Mui-disabled > span': {
              backgroundColor: 'transparent'
            }
          }}
          // Ensure the inner content span fills the button's height so hover
          // background visually covers the full AG Grid cell height. Move hover
          // styles to this inner span so the hover area stops at the span.
          contentSx={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            flex: 1,
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)'
            }
          }}
          // padding override moved into the main `sx` prop above
          textSx={{
            fontSize: '12px',
            fontWeight: 400,
            fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            color: '#5F6368',
          }}
        />
    </Suspense>
  );
};

export default StructureRenderer;
