import React from 'react';
import SelectField from 'commonApp/SelectField';

interface StandardSelectFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
  required?: boolean;
}

const StandardSelectField: React.FC<StandardSelectFieldProps> = ({
  id,
  value,
  onChange,
  options,
  placeholder,
  required = true
}) => {
  // Ensure options are always strings
  const stringOptions = React.useMemo(() => {
    return options.filter((opt) => typeof opt === 'string');
  }, [options]);

  return (
    <SelectField
      id={id}
      label=""
      value={value}
      onChange={onChange}
      options={stringOptions}
      placeholder={placeholder}
      required={required}
      fullWidth={true}
      size="small"
    />
  );
};

export default StandardSelectField;

