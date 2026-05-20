import React, { memo, Suspense } from 'react';
import '../Modules.css';
import { IconButton } from '@mui/material';
import { TrashCan } from '@carbon/icons-react';
// Module Federation imports
const CustomTooltip = React.lazy(() => import('commonApp/CustomTooltip'));

interface CurrencyActionCellRendererProps {
  // Use a narrow type for `data` to avoid `any` and clarify expected shape
  data: { currencyCode: string };
  isEditMode: boolean;
  onToggle: (currencyCode: string) => void;
  defaultCurrency: string[];
  isDefault: string | null;
  /** Optional tooltip prop allows parent to provide a custom message when deletion is disabled, such as when the currency is set as default. This enhances user feedback by explaining why the delete action is unavailable in specific contexts. */
  tooltip?: string;
}

const CurrencyActionCellRenderer: React.FC<CurrencyActionCellRendererProps> = memo(({ 
  data, 
  isEditMode, 
  onToggle, 
  defaultCurrency,
  // `isDefault` represents the user's currently selected default currency. This is used to disable deletion of the user's default currency to prevent them from accidentally deleting it and losing their default setting without realizing it. This adds an extra layer of protection for user settings.  
  isDefault,
  tooltip
}) => {
  const isDefaultCurrency = defaultCurrency.includes(data.currencyCode);
  const isUserDefaultCurrency = isDefault === data.currencyCode;
  const isDisabled = !isEditMode || isDefaultCurrency || isUserDefaultCurrency;
  // Show a contextual tooltip when the delete action is disabled
  // Compute tooltip text explicitly to avoid nested ternary expressions (Sonar)
  let tooltipTitle: string;
  if (tooltip) {
    tooltipTitle = tooltip;
  } else if (isDefaultCurrency) {
    // Only show the "pre-populated" message when the currency is actually pre-populated
    tooltipTitle = 'Cannot delete pre-populated currency';
  } else {
    tooltipTitle = 'Delete';
  }

  const handleClick = () => {
    // Remove debug logging to satisfy static analysis and avoid leaking logs
    onToggle(data.currencyCode);
  };
  
  return (
    // Use null fallback to avoid injecting an unnecessary DOM node during lazy load
    <Suspense fallback={null}>
        {/* Tooltip placement changed from 'top' to 'bottom' to avoid overlapping the grid row
          and ensure the tooltip is visible below the delete icon. When disabled,
          show a clear message explaining why deletion is unavailable. */}
        <CustomTooltip title={tooltipTitle} placement="bottom" arrowPosition="anchor">
        {/*
          Stable pointer wrapper: ensure all pointer enter/leave events
          are received by this single element so IconButton's internal structure does not interfere with tooltip visibility. This also allows us to apply disabled styles while preserving tooltip behavior, since IconButton itself is disabled and won't receive pointer events when `isDisabled` is true. By wrapping it in a span that has pointerEvents enabled, we ensure the tooltip still works even when the button is disabled. The span acts as a stable target for the tooltip regardless of
          the disabled state. This preserves tooltip behavior.
        */}
        <span className="country-action-cell">
          <IconButton
            aria-label="Delete currency"
            disabled={isDisabled}
            onClick={() => !isDisabled && handleClick()}
            size="small"
            sx={{
              // Allow IconButton to receive hover so a circular background appears
              borderRadius: '50%',
              opacity: isDisabled ? 0.5 : 1,
              cursor: isDisabled ? 'not-allowed' : 'pointer'
            }}
          >
            {/* Use a gray color when disabled so the button appears visually inactive
               and ensure the inner SVG does not capture pointer events so the
               tooltip wrapper still handles hover boundaries. */}
            <TrashCan size={16} color={isDisabled ? '#9E9E9E' : '#5B6061'} style={{ pointerEvents: 'none' }} />
          </IconButton>
        </span>
      </CustomTooltip>
    </Suspense>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for better performance and readability
  const prevIsDefaultCurrency = prevProps.defaultCurrency.includes(prevProps.data.currencyCode);
  const nextIsDefaultCurrency = nextProps.defaultCurrency.includes(nextProps.data.currencyCode);

  return (
    prevProps.data.currencyCode === nextProps.data.currencyCode &&
    prevProps.isEditMode === nextProps.isEditMode &&
    // Compare membership rather than array identity to avoid
    // re-renders when the parent provides a new array reference
    // with identical contents.
    prevIsDefaultCurrency === nextIsDefaultCurrency &&
    prevProps.isDefault === nextProps.isDefault &&
    prevProps.tooltip === nextProps.tooltip &&
    prevProps.onToggle === nextProps.onToggle
  );
});

export default CurrencyActionCellRenderer;
