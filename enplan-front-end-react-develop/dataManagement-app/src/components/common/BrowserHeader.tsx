import React from 'react';
import { Typography } from '@mui/material';
import CloseIcon from 'commonApp/CloseIcon';

// Import CustomTooltip from common-app with fallback
const CustomTooltip = React.lazy(() => import('commonApp/CustomTooltip').catch(err => {
  console.error('Failed to load CustomTooltip from common-app:', err);
  return { 
    default: ({ children, title }: any) => <div title={title}>{children}</div>
  };
}));

interface BrowserHeaderProps {
  title: string;
  onClose: () => void;
  className?: string;
  closeButtonClassName?: string;
}

const BrowserHeader: React.FC<BrowserHeaderProps> = ({ title, onClose, className, closeButtonClassName }) => {
  return (
    <div className={className ?? 'browser__header'}>
      <Typography 
        variant="h6" 
        className="browser__title"
      >
        {title}
      </Typography>
      <React.Suspense fallback={
        <CloseIcon onClick={onClose} className={closeButtonClassName ?? 'browser__close-button'} ariaLabel="Close" disableHover />
      }>
        <CustomTooltip title="Close" placement="bottom" arrow={false} followCursor={true}>
          <CloseIcon onClick={onClose} className={closeButtonClassName ?? 'browser__close-button'} ariaLabel="Close" disableHover />
        </CustomTooltip>
      </React.Suspense>
    </div>
  );
};

export default BrowserHeader;

