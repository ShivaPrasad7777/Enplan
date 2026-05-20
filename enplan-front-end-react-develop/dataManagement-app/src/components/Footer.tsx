import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './footer.scss';
import ButtonComposer from 'commonApp/ButtonComposer';
import { formatTime } from 'commonApp/timeUtils';
import { footerData } from '../config/footerConfig';
import { useNifiStatus } from '../hooks/useNifiStatus';

const Footer = () => {
  const location = useLocation();
  
  // Check if we're in admin app context
  const isInAdminApp = location.pathname.includes('/data-management');
  
  // Use different path logic for admin vs standalone
  // Empty string for admin app, or first path segment for standalone
  const path = isInAdminApp 
    ? '' 
    : location.pathname.split('/')[1] ?? '';
  
  const items = footerData[path] ?? [];
  
  // Get NiFi status data
  const { getFormattedValue } = useNifiStatus(10000);

  const [currentTime, setCurrentTime] = useState<string>(() => formatTime());
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(formatTime());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="footer">
      <div className="footer-icons">
        {items.map((item, index) => {
          // Determine the text to display based on the key
          let displayText: string;
          
          if (item.key === 'lastUpdated') {
            displayText = currentTime;
          } else if (item.key && ['activeThreads', 'queuedBytes', 'startCount', 'stopCount', 
                      'queuedItems1', 'queuedItems2', 'queuedItems3', 'queuedItems4', 
                      'queuedItems5', 'queuedItems6', 'queuedItems7', 'queuedItems8', 'queuedItems9'].includes(item.key)) {
            // Get data from NiFi status
            displayText = getFormattedValue(item.key);
          } else {
            // Default to the text in the config
            displayText = item.text;
          }
          
          

          // Use ButtonComposer to render the actual clickable button while
          // preserving the existing wrapper classes and visuals. We render a
          // single-button composer instance per footer item so the outer
          // `.footer-item-wrapper` and `.footer-item-inner` styles remain intact.
          const composerButton = {
            id: item.key ?? index,
            icon: typeof item.icon === 'string' ? <img src={item.icon} alt="icon" className="icon" /> : item.icon,
            text: displayText,
            variant: 'icon-text',
            onClick: () => console.log(`Clicked on: ${item.key}`),
            tooltip: item.tooltip,
            tooltipPlacement: 'top',
            tooltipArrow: true,
            // Match ProcessGroupBox icon-text button styles so visuals remain identical
            sx: {
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginRight: '0px',
              paddingTop: '1px',
              paddingBottom: '1px',
              paddingLeft: '2px',
              paddingRight: '4px',
              borderRadius: '4px',
              cursor: 'default',
              width: 'auto',
              minWidth: 0,
              minHeight: 0,
              backgroundColor: 'transparent',
              '&:hover': { backgroundColor: '#f0f0f0' }
            },
            contentSx: { gap: '6px', width: 'auto', display: 'flex', alignItems: 'center' },
            textSx: { fontSize: '11px', color: '#5B6061' },
            iconColor: '#5B6061'
          };

          return (
            <div
              key={item.key ?? index}
              className={`footer-item-wrapper reset-button ${index !== 0 ? 'with-border' : ''}`}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <ButtonComposer buttons={[composerButton]} />
              </div>
            </div>
          );
        })}
      </div>
    </footer>
  );
};

export default Footer;
