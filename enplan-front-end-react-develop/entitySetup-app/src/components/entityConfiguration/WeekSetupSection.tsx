import React from 'react';
import { Box, Typography, Link } from '@mui/material';
import { MONTHS, WEEK_DAYS } from '../../constants/periodSetupConstants';
const ReadOnlyTextField = React.lazy(() => import('commonApp/ReadOnlyTextField'));
const SelectField = React.lazy(() => import('commonApp/SelectField'));

interface WeekSetup {
  name: string;
  monthForWeekOne: string;
  startingDayOfWeek: string;
  format: string;
}

interface WeekSetupSectionProps {
  weekSetup: WeekSetup;
  onWeekSetupChange: (field: keyof WeekSetup, value: string) => void;
  onFormatLinkClick: () => void;
  isEditMode: boolean;
}

const WeekSetupSection: React.FC<WeekSetupSectionProps> = ({
  weekSetup,
  onWeekSetupChange,
  onFormatLinkClick,
  isEditMode
}) => {
  return (
    <Box className="period-setup__section">
      <Box className="period-setup__section-header">
        <Typography variant="h6" className="period-setup__section-title">
          Week Setup
        </Typography>
      </Box>

      <Box className="period-setup__content">
        <Box className="period-setup__form-row">
          {/* Week Name - fully read-only, no events */}
          <Box className="period-setup__form-column form-field--week-name">
            <ReadOnlyTextField
              label="Week Name"
              value={weekSetup.name || 'Auto generated'}
              placeholder="Auto generated"
              readOnly={true}
              required={false}
              noLeftErrorStrip={true}
              style={{ borderRadius: '8px', width: '219px' }}
              onChange={() => { }}
              onClick={(e: React.MouseEvent) => e.preventDefault()}
            />
          </Box>

          {/* Month For Week One */}
          <Box className="period-setup__form-column">
            <SelectField
              label="Month For Week One"
              value={weekSetup.monthForWeekOne}
              onChange={(value: string) => onWeekSetupChange('monthForWeekOne', value)}
              options={MONTHS}
              placeholder="Select"
              required
              disabled={!isEditMode}
              width="219px"
            />
          </Box>

          {/* Starting Day Of The Week */}
          <Box className="period-setup__form-column">
            <SelectField
              label="Starting Day Of The Week"
              value={weekSetup.startingDayOfWeek}
              onChange={(value: string) => onWeekSetupChange('startingDayOfWeek', value)}
              options={WEEK_DAYS}
              placeholder="Select"
              required
              disabled={!isEditMode}
              width="219px"
            />
          </Box>

          {/* Info Column */}
          <Box className="period-setup__info-column">
            <Typography variant="body2" className="period-setup__format-info">
              <strong>Week Name Format</strong><br />
              System default is 'Week-#'. You can change the format from{' '}
              <Link
                component="button"
                variant="body2"
                className="period-setup__format-link"
                onClick={isEditMode ? onFormatLinkClick : undefined}
                style={{
                  pointerEvents: isEditMode ? 'auto' : 'none',
                  opacity: isEditMode ? 1 : 0.5,
                  cursor: isEditMode ? 'pointer' : 'default'
                }}
              >
                here
              </Link>.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default WeekSetupSection;
