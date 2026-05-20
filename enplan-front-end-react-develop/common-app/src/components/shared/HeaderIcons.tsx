import React from "react";
import { Chat, VolumeBlockStorage } from "@carbon/icons-react";
import CustomTooltip from "../common/CustomTooltip";
import ActionButton from "../form-fields/ActionButton";
import "./HeaderIcons.scss";

export interface IconItem {
  src?: string;
  component?: React.ReactNode;
  alt: string;
  tooltip?: string;
  divider?: boolean;
}

const defaultIconItems: IconItem[] = [
  {
    src: "/icons/calendar_month_24dp_5B6061.svg",
    alt: "Calendar",
    tooltip: "Calendar",
  },
  {
    component: <VolumeBlockStorage size={18} color="rgba(0, 0, 0, 0.54)" />,
    alt: "Asset Library",
    tooltip: "Asset Library",
  },
  {
    component: <Chat size={18} color="rgba(0, 0, 0, 0.54)" />,
    alt: "Chat",
    tooltip: "Chat",
  },
  { divider: true, alt: "divider" },
  {
    src: "/icons/fullscreen_24dp_5B6061.svg",
    alt: "Fullscreen",
    tooltip: "Fullscreen",
  },
];

interface HeaderIconsProps {
  iconItems?: IconItem[];
  className?: string;
}

const HeaderIcons: React.FC<HeaderIconsProps> = ({
  iconItems = defaultIconItems,
  className = "header-icons",
}) => {
  return (
    <div className={className}>
      {iconItems.map((icon, idx) => {
        if (icon.divider) {
          return <div className="header-divider" key={"divider-" + idx}></div>;
        }

        const iconNode = icon.component ? (
          icon.component
        ) : (
          <img src={icon.src} alt={icon.alt} />
        );

        const actionButton = (
          <ActionButton
            className="icon-item"
            key={icon.alt}
            onClick={() => {}}
            icon={iconNode}
            disableRipple={false}
            // ensure the inner span wraps tightly around the icon
            contentSx={{ width: 'auto' }}
            // prevent MUI Button default minWidth so the button shrinks to content
            sx={{ minWidth: 0 }}
          />
        );

        return icon.tooltip ? (
          <CustomTooltip title={icon.tooltip} key={icon.alt} placement="bottom">
            {actionButton}
          </CustomTooltip>
        ) : (
          actionButton
        );
      })}
    </div>
  );
};

export default HeaderIcons;