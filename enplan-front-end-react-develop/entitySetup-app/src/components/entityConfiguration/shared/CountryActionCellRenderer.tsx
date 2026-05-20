import React, { memo, Suspense } from 'react';
import '../Modules.css';
import { IconButton } from '@mui/material';
import { TrashCan } from '@carbon/icons-react';
// Module Federation imports
const CustomTooltip = React.lazy(() => import('commonApp/CustomTooltip'));


interface CountryActionCellRendererProps {
data: any;
isEditMode: boolean;
onToggle: (country: string) => void;
isPrePopulated: boolean;
}


const CountryActionCellRenderer: React.FC<CountryActionCellRendererProps> = memo(({ 
data, 
isEditMode, 
onToggle, 
isPrePopulated 
}) => {
const disabled = !isEditMode || isPrePopulated;
// Show a contextual tooltip when the delete action is disabled
const tooltipTitle = disabled ? 'Cannot delete pre-populated country' : 'Delete';


return (
<Suspense fallback={<div></div>}>
{/* Tooltip placement changed from 'top' to 'bottom' to avoid overlapping the grid row
        and ensure the tooltip is visible below the delete icon. */}
<CustomTooltip title={tooltipTitle} placement="bottom" arrowPosition="anchor">
{/* Stable pointer wrapper: ensure all pointer enter/leave events are received by this single element */}
<span className="country-action-cell">
<IconButton
        disabled={disabled}
        onClick={() => !disabled && onToggle(data.country)}
        size="small"
        sx={{
opacity: disabled ? 0.5 : 1,
cursor: disabled ? 'not-allowed' : 'pointer'
}}
>
            {/* Use a gray color when disabled so the button appears visually inactive */}
            <TrashCan size={16} color={disabled ? '#9E9E9E' : '#5B6061'} />
</IconButton>
</span>
</CustomTooltip>
</Suspense>
);
}, (prevProps, nextProps) => {
return (
prevProps.data.country === nextProps.data.country &&
prevProps.isEditMode === nextProps.isEditMode &&
prevProps.isPrePopulated === nextProps.isPrePopulated &&
prevProps.onToggle === nextProps.onToggle
);
});
export default CountryActionCellRenderer;