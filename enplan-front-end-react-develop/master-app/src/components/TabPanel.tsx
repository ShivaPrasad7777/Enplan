import React from 'react';
import SharedTabPanel from 'commonApp/TabPanel';

interface TabPanelProps {
  readonly children?: React.ReactNode;
  readonly index: number;
  readonly value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => (
  <SharedTabPanel
    value={value}
    index={index}
    idBase="master-home-tabpanel"
    labelBase="master-home-tab"
    {...other}
  >
    {children}
  </SharedTabPanel>
);

export default TabPanel;
