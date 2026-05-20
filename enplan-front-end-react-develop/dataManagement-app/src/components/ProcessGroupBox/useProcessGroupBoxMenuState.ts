// Custom hook to manage menu state and reduce cognitive complexity
import { useState, useEffect } from 'react';

export interface MenuState {
  anchorEl: HTMLElement | null;
  versionAnchorEl: HTMLElement | null;
  downloadAnchorEl: HTMLElement | null;
  replayAnchorEl: HTMLElement | null;
  isVersionHovered: boolean;
  isSubmenuHovered: boolean;
  isDownloadHovered: boolean;
  isDownloadSubmenuHovered: boolean;
  isReplayHovered: boolean;
  isReplaySubmenuHovered: boolean;
}

export interface MenuHandlers {
  setAnchorEl: (el: HTMLElement | null) => void;
  setVersionAnchorEl: (el: HTMLElement | null) => void;
  setDownloadAnchorEl: (el: HTMLElement | null) => void;
  setReplayAnchorEl: (el: HTMLElement | null) => void;
  setIsVersionHovered: (hovered: boolean) => void;
  setIsSubmenuHovered: (hovered: boolean) => void;
  setIsDownloadHovered: (hovered: boolean) => void;
  setIsDownloadSubmenuHovered: (hovered: boolean) => void;
  setIsReplayHovered: (hovered: boolean) => void;
  setIsReplaySubmenuHovered: (hovered: boolean) => void;
  handleMenuClose: (event?: React.MouseEvent) => void;
  handleRegularMenuItemHover: () => void;
  handleVersionMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
  handleVersionMouseLeave: () => void;
  handleSubmenuMouseEnter: () => void;
  handleSubmenuMouseLeave: () => void;
  handleDownloadMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
  handleDownloadMouseLeave: () => void;
  handleDownloadSubmenuMouseEnter: () => void;
  handleDownloadSubmenuMouseLeave: () => void;
  handleReplayMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
  handleReplayMouseLeave: () => void;
  handleReplaySubmenuMouseEnter: () => void;
  handleReplaySubmenuMouseLeave: () => void;
}

/**
 * Custom hook to manage menu state and auto-close submenus
 */
export const useProcessGroupBoxMenuState = (): MenuState & MenuHandlers => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [versionAnchorEl, setVersionAnchorEl] = useState<HTMLElement | null>(null);
  const [downloadAnchorEl, setDownloadAnchorEl] = useState<HTMLElement | null>(null);
  const [replayAnchorEl, setReplayAnchorEl] = useState<HTMLElement | null>(null);
  const [isVersionHovered, setIsVersionHovered] = useState(false);
  const [isSubmenuHovered, setIsSubmenuHovered] = useState(false);
  const [isDownloadHovered, setIsDownloadHovered] = useState(false);
  const [isDownloadSubmenuHovered, setIsDownloadSubmenuHovered] = useState(false);
  const [isReplayHovered, setIsReplayHovered] = useState(false);
  const [isReplaySubmenuHovered, setIsReplaySubmenuHovered] = useState(false);

  // Auto-close Version submenu when not hovering
  useEffect(() => {
    if (!isVersionHovered && !isSubmenuHovered && versionAnchorEl) {
      const timeout = setTimeout(() => {
        setVersionAnchorEl(null);
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [isVersionHovered, isSubmenuHovered, versionAnchorEl]);

  // Auto-close Download submenu when not hovering
  useEffect(() => {
    if (!isDownloadHovered && !isDownloadSubmenuHovered && downloadAnchorEl) {
      const timeout = setTimeout(() => {
        setDownloadAnchorEl(null);
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [isDownloadHovered, isDownloadSubmenuHovered, downloadAnchorEl]);

  // Auto-close Replay submenu when not hovering
  useEffect(() => {
    if (!isReplayHovered && !isReplaySubmenuHovered && replayAnchorEl) {
      const timeout = setTimeout(() => {
        setReplayAnchorEl(null);
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [isReplayHovered, isReplaySubmenuHovered, replayAnchorEl]);

  const handleMenuClose = (event?: React.MouseEvent) => {
    if (event) {
      event.stopPropagation();
    }
    setAnchorEl(null);
    setVersionAnchorEl(null);
    setDownloadAnchorEl(null);
  };

  const handleRegularMenuItemHover = () => {
    setIsVersionHovered(false);
    setIsDownloadHovered(false);
    setVersionAnchorEl(null);
    setDownloadAnchorEl(null);
  };

  const handleVersionMouseEnter = (event: React.MouseEvent<HTMLElement>) => {
    setIsDownloadHovered(false);
    setDownloadAnchorEl(null);
    setIsVersionHovered(true);
    setVersionAnchorEl(event.currentTarget);
  };

  const handleVersionMouseLeave = () => {
    setIsVersionHovered(false);
  };

  const handleSubmenuMouseEnter = () => {
    setIsSubmenuHovered(true);
  };

  const handleSubmenuMouseLeave = () => {
    setIsSubmenuHovered(false);
  };

  const handleDownloadMouseEnter = (event: React.MouseEvent<HTMLElement>) => {
    setIsVersionHovered(false);
    setVersionAnchorEl(null);
    setIsDownloadHovered(true);
    setDownloadAnchorEl(event.currentTarget);
  };

  const handleDownloadMouseLeave = () => {
    setIsDownloadHovered(false);
  };

  const handleDownloadSubmenuMouseEnter = () => {
    setIsDownloadSubmenuHovered(true);
  };

  const handleDownloadSubmenuMouseLeave = () => {
    setIsDownloadSubmenuHovered(false);
  };

  const handleReplayMouseEnter = (event: React.MouseEvent<HTMLElement>) => {
    setIsReplayHovered(true);
    setReplayAnchorEl(event.currentTarget);
  };

  const handleReplayMouseLeave = () => {
    setIsReplayHovered(false);
  };

  const handleReplaySubmenuMouseEnter = () => {
    setIsReplaySubmenuHovered(true);
  };

  const handleReplaySubmenuMouseLeave = () => {
    setIsReplaySubmenuHovered(false);
  };

  return {
    anchorEl,
    versionAnchorEl,
    downloadAnchorEl,
    replayAnchorEl,
    isVersionHovered,
    isSubmenuHovered,
    isDownloadHovered,
    isDownloadSubmenuHovered,
    isReplayHovered,
    isReplaySubmenuHovered,
    setAnchorEl,
    setVersionAnchorEl,
    setDownloadAnchorEl,
    setReplayAnchorEl,
    setIsVersionHovered,
    setIsSubmenuHovered,
    setIsDownloadHovered,
    setIsDownloadSubmenuHovered,
    setIsReplayHovered,
    setIsReplaySubmenuHovered,
    handleMenuClose,
    handleRegularMenuItemHover,
    handleVersionMouseEnter,
    handleVersionMouseLeave,
    handleSubmenuMouseEnter,
    handleSubmenuMouseLeave,
    handleDownloadMouseEnter,
    handleDownloadMouseLeave,
    handleDownloadSubmenuMouseEnter,
    handleDownloadSubmenuMouseLeave,
    handleReplayMouseEnter,
    handleReplayMouseLeave,
    handleReplaySubmenuMouseEnter,
    handleReplaySubmenuMouseLeave,
  };
};


