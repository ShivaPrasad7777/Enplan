import React, { useRef, useEffect } from "react";
import { Box, Fade } from "@mui/material";
import ActionButton from '../form-fields/ActionButton';
import { Upload, Download, Filter as CarbonFilter, Run as CarbonRun } from "@carbon/icons-react";
// Module Federation imports
import AddIcon from "@mui/icons-material/Add";
// Note: we use Carbon icons combined in a single import above to avoid duplicate imports
// Support both direct import and lazy loading for CustomTooltip
const CustomTooltip = React.lazy(() => import('../common/CustomTooltip'));

import SearchField, { ToolbarSearchToggle } from '../utility/SearchField';

// Custom Sort Icon Component
const CustomSortIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = '#1f1f1f' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    height={`${size}px`}
    viewBox="0 -960 960 960"
    width={`${size}px`}
    fill={color}
  >
    <path d="m80-280 150-400h86l150 400h-82l-34-96H196l-32 96H80Zm140-164h104l-48-150h-6l-50 150Zm328 164v-76l202-252H556v-72h282v76L638-352h202v72H548ZM360-760l120-120 120 120H360ZM480-80 360-200h240L480-80Z" />
  </svg>
);

// Import/Export SVG (from provided asset)
const ImportExportIcon: React.FC<{ size?: number; color?: string; style?: React.CSSProperties }> = ({ size = 16, color = '#bdbdbd', style }) => (
  <svg id="icon" xmlns="http://www.w3.org/2000/svg" width={`${size}px`} height={`${size}px`} viewBox="0 0 32 32" fill={color} style={style}>
    <path d="M28,24v4H4V24H2v4l.0076-.0049A1.9977,1.9977,0,0,0,4,30H28a2,2,0,0,0,2-2h0V24Z" />
    <polygon points="27.6 14.6 24 18.2 24 4 22 4 22 18.2 18.4 14.6 17 16 23 22 29 16 27.6 14.6" />
    <polygon points="9 4 3 10 4.4 11.4 8 7.8 8 22 10 22 10 7.8 13.6 11.4 15 10 9 4" />
  </svg>
);

// Small subcomponents to reduce complexity of the main toolbar function
const FilterButton: React.FC<{ onFilterToggle?: () => void }> = ({ onFilterToggle }) => (
  <CustomTooltip title="Filter" placement="bottom">
    <Box component="span" sx={{ width: '32px', height: '32px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <ActionButton
        text=""
        onClick={onFilterToggle}
        icon={<CarbonFilter size={16} />}
        disabled={!onFilterToggle}
        sx={{
          padding: 0,
          minWidth: '0px',
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          '&:hover': { backgroundColor: 'rgba(242,242,240,1)', borderRadius: 1 }
        }}
        textSx={{ display: 'none' }}
      />
    </Box>
  </CustomTooltip>
);

const ImportExportArea: React.FC<{
  showImportExport: boolean;
  isImportExportActive: boolean;
  onUploadClick?: () => void;
  onDownloadClick?: () => void;
  onImportExportClick?: () => void;
  onImportExportClose?: () => void;
}> = ({ showImportExport, isImportExportActive, onUploadClick, onDownloadClick, onImportExportClick, onImportExportClose }) => {
  if (!showImportExport) return null;
  return (
    <>
      <Fade in={isImportExportActive} timeout={400}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            width: isImportExportActive ? "auto" : 0,
            overflow: "hidden",
            transition: "all 0.3s cubic-bezier(.4,0,.2,1) 400ms",
            opacity: isImportExportActive ? 1 : 0,
            transform: isImportExportActive ? "translateX(0)" : "translateX(-20px)",
          }}
        >
          <CustomTooltip title="Upload" placement="bottom">
            <Box component="span" sx={{ width: '22px', height: '22px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <ActionButton
                text=""
                onClick={() => onUploadClick?.()}
                icon={<Upload size={12.2} style={{ width: 14, height: 16, transform: 'translateY(-1px)', color: 'rgb(95,99,104)' }} />}
                sx={{ padding: "4px", width: "22px", height: "22px", display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 1, minWidth: '0px', backgroundColor: "transparent", '&:hover': { backgroundColor: "rgba(242, 242, 240, 1)", width: "22px", height: "22px", borderRadius: 1 }, '&:active': { backgroundColor: "rgba(242, 242, 240, 1)", borderRadius: 1 } }}
                textSx={{ display: 'none' }}
              />
            </Box>
          </CustomTooltip>
          <CustomTooltip title="Download" placement="bottom">
            <Box component="span" sx={{ width: '22px', height: '22px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <ActionButton
                text=""
                onClick={() => onDownloadClick?.()}
                icon={<Download size={12.2} style={{ width: 14, height: 16, transform: 'translateY(-1px)', color: 'rgb(95,99,104)' }} />}
                sx={{ padding: "4px", width: "22px", height: "22px", display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 1, minWidth: '0px', backgroundColor: "transparent", '&:hover': { backgroundColor: "rgba(242, 242, 240, 1)", width: "22px", height: "22px", borderRadius: 1 }, '&:active': { backgroundColor: "rgba(242, 242, 240, 1)", borderRadius: 1 } }}
                textSx={{ display: 'none' }}
              />
            </Box>
          </CustomTooltip>
        </Box>
      </Fade>

      <CustomTooltip title="Import/Export" placement="bottom">
        <span>
          <ActionButton
            text=""
            onClick={isImportExportActive ? onImportExportClose : onImportExportClick}
            icon={<ImportExportIcon size={12.2} color={isImportExportActive ? "#D0F0FF" : 'rgb(95,99,104)'} style={{ width: 14, height: 16, transform: 'translateY(-1px)' }} />}
            sx={{ padding: "4px", width: "22px", height: "22px", display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 1, minWidth: '0px', backgroundColor: isImportExportActive ? "rgba(0, 111, 230, 1)" : "transparent", '&:hover': { backgroundColor: isImportExportActive ? "rgba(0, 111, 230, 1)" : "rgba(242, 242, 240, 1)", width: "22px", height: "22px", borderRadius: 1 }, '&:active': { backgroundColor: "rgba(0, 111, 230, 1)", borderRadius: 1 } }}
            textSx={{ display: 'none' }}
          />
        </span>
      </CustomTooltip>
      <Box sx={{ width: "1px", height: "16px", backgroundColor: "rgba(242, 242, 240, 1)", margin: 0 }} />
    </>
  );
};

const RunArea: React.FC<{ showRun: boolean; onRunClick?: () => void }> = ({ showRun, onRunClick }) => {
  if (!showRun) return null;
  return (
    <>
      <CustomTooltip title="Run" placement="bottom">
        <Box component="span" sx={{ width: '32px', height: '32px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <ActionButton
            text=""
            onClick={() => onRunClick?.()}
            icon={<CarbonRun size={12.2} style={{ width: 14, height: 16, transform: 'translateY(-1px)' }} />}
            sx={{ padding: "4px", width: "22px", height: "22px", display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 1, minWidth: '0px', backgroundColor: "transparent", '&:hover': { backgroundColor: "rgba(242, 242, 240, 1)", width: "22px", height: "22px", borderRadius: 1 }, '&:active': { backgroundColor: "rgba(242, 242, 240, 1)", borderRadius: 1 } }}
            textSx={{ display: 'none' }}
          />
        </Box>
      </CustomTooltip>
      <Box sx={{ width: "1px", height: "16px", backgroundColor: "rgba(242, 242, 240, 1)", margin: 0 }} />
    </>
  );
};

const AddArea: React.FC<{ showAdd: boolean; showAddBulk: boolean; onAddClick?: () => void; onBulkUploadClick?: () => void }> = ({ showAdd, showAddBulk, onAddClick, onBulkUploadClick }) => {
  if (!showAdd) return null;
  if (showAdd && showAddBulk && onBulkUploadClick) {
    return (
      <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
        <ActionButton
          icon={<AddIcon style={{ fontSize: "16px", marginLeft: "-6px", transform: 'translateY(-1px)', color: '#D0F0FF' }} />}
          text="Add"
          iconTextGap="4px"
          onClick={onAddClick}
          variant="validate"
          sx={{
            width: "56px",
            height: "22px",
            background: "rgba(0, 111, 230, 1)",
            border: "none",
            borderRadius: '4px 0 0 4px',
            minWidth: "56px",
            '& > .MuiBox-root': { gap: '4px' },
            '&:hover': { boxShadow: 'none' },
            '&:active': { boxShadow: 'none' },
            '&.Mui-focusVisible, &:focus': { boxShadow: 'none' },
            '&.Mui-disabled, &:disabled': { boxShadow: 'none' },
          }}
          textSx={{ fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', fontWeight: 500, fontStyle: "normal", fontSize: "12px", color: "#D0F0FF", textAlign: "center", lineHeight: "20px" }}
        />
        <ActionButton
          icon={<Upload size={16} style={{ color: '#D0F0FF', transform: 'translateY(-1px)' }} />}
          text="Bulk Upload"
          onClick={() => onBulkUploadClick?.()}
          variant="validate"
          sx={{ height: "22px", background: "rgba(0, 111, 230, 1)", border: "none", borderRadius: '0 4px 4px 0', minWidth: "110px", px: 1.25, '& > .MuiBox-root': { gap: '8px' }, '&:hover': { boxShadow: 'none' }, borderLeft: '1px solid rgba(0,0,0,0.12)' }}
          textSx={{ fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', fontWeight: 500, fontStyle: "normal", fontSize: "12px", color: "#D0F0FF", textAlign: "center", lineHeight: "20px" }}
        />
      </Box>
    );
  }

  return (
    <ActionButton
      icon={<AddIcon style={{ fontSize: "16px", marginLeft: "-6px", transform: 'translateY(-1px)', color: '#D0F0FF' }} />}
      text="Add"
      iconTextGap="4px"
      onClick={onAddClick}
      variant="validate"
      sx={{ width: "56px", height: "22px", background: "rgba(0, 111, 230, 1)", border: "none", borderRadius: "4px", minWidth: "56px", '& > .MuiBox-root': { gap: '4px' }, '&:hover': { boxShadow: 'none' }, '&:active': { boxShadow: 'none' }, '&.Mui-focusVisible, &:focus': { boxShadow: 'none' }, '&.Mui-disabled, &:disabled': { boxShadow: 'none' } }}
      textSx={{ fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', fontWeight: 500, fontStyle: "normal", fontSize: "12px", color: "#D0F0FF", textAlign: "center", lineHeight: "20px" }}
    />
  );
};

type ListToolbarProps = {
  onSearchClick: () => void;
  onFilterToggle?: () => void;
  onSortToggle?: () => void;
  onAddClick?: () => void;
  onBulkUploadClick?: () => void;
  showAddBulk?: boolean;
  isSearchActive?: boolean;
  onSearchChange?: (value: string) => void;
  searchValue?: string;
  onSearchClose?: () => void;
  showFilter?: boolean;
  showAdd?: boolean;
  filterPosition?: 'left' | 'right';
  showImportExport?: boolean;
  showRun?: boolean;
  onImportExportClick?: () => void;
  onRunClick?: () => void;
  isImportExportActive?: boolean;
  onDownloadClick?: () => void;
  onUploadClick?: () => void;
  onImportExportClose?: () => void;
};

const ListToolbar: React.FC<ListToolbarProps> = ({
  onSearchClick,
  onFilterToggle,
  onSortToggle,
  onAddClick,
  onBulkUploadClick,
  showAddBulk = false,
  isSearchActive = false,
  onSearchChange,
  searchValue = "",
  onSearchClose,
  showFilter = true,
  showAdd = true,
  filterPosition = 'right',
  showImportExport = false,
  showRun = false,
  onImportExportClick,
  onRunClick,
  isImportExportActive = false,
  onDownloadClick,
  onUploadClick,
  onImportExportClose,
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchActive && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchActive]);


  return (
    <Box sx={{ display: "flex", alignItems: "center", width: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        {showFilter && filterPosition === 'left' && <FilterButton onFilterToggle={onFilterToggle} />}
      </Box>

      <Box sx={{ flex: 1 }} />

      <Box sx={{ display: "flex", gap: { xs: 0.5, sm: 1.5 }, alignItems: "center" }}>
        <SearchField
          inputRef={searchInputRef}
          value={searchValue}
          onChange={(v) => onSearchChange?.(v)}
          placeholder="Search"
          triggerOnEnterOnly={true}
          stylePreset="toolbar"
          isActive={isSearchActive}
        />

        <ToolbarSearchToggle isActive={isSearchActive} onToggle={isSearchActive ? onSearchClose ?? (() => {}) : onSearchClick} />

        {(showImportExport || showRun) && (
          <Box sx={{ width: "1px", height: "16px", backgroundColor: "rgba(242, 242, 240, 1)", margin: 0 }} />
        )}

        <ImportExportArea
          showImportExport={showImportExport}
          isImportExportActive={isImportExportActive}
          onUploadClick={onUploadClick}
          onDownloadClick={onDownloadClick}
          onImportExportClick={onImportExportClick}
          onImportExportClose={onImportExportClose}
        />

        <RunArea showRun={showRun} onRunClick={onRunClick} />

        {showFilter && filterPosition === 'right' && <FilterButton onFilterToggle={onFilterToggle} />}

        {/* Sort Icon - Only show if onSortToggle is provided */}
        {onSortToggle && (
          <CustomTooltip title="Sort" placement="bottom">
            <span>
              <ActionButton
                text=""
                onClick={onSortToggle}
                icon={<CustomSortIcon size={16} color="#bdbdbd" />}
                disabled
                sx={{ padding: { xs: "4px", sm: "8px" }, minWidth: '0px' }}
                textSx={{ display: 'none' }}
              />
            </span>
          </CustomTooltip>
        )}

        <AddArea showAdd={showAdd} showAddBulk={showAddBulk} onAddClick={onAddClick} onBulkUploadClick={onBulkUploadClick} />
      </Box>
    </Box>
  );
};

export default ListToolbar;
