const React = require('react');

function toValue(option) {
  if (option === null || option === undefined) return '';
  if (typeof option === 'string' || typeof option === 'number') return option;
  if (typeof option.value !== 'undefined') return option.value;
  if (typeof option.label !== 'undefined') return option.label;
  try {
    return JSON.stringify(option);
  } catch (e) {
    return String(option);
  }
}

function toLabel(option) {
  if (option === null || option === undefined) return '';
  if (typeof option === 'string' || typeof option === 'number') return String(option);
  if (typeof option.label === 'string' || typeof option.label === 'number') return String(option.label);
  if (typeof option.value === 'string' || typeof option.value === 'number') return String(option.value);
  try {
    return JSON.stringify(option);
  } catch (e) {
    return String(option);
  }
}

const MultiSelectField = ({ label = '', value, onChange, options = [], placeholder = '', error, errorMessage, required }) => {
  const testId = `multi-select-input-${String(label).toLowerCase().replace(/\s+/g, '-')}`;

  // Normalize current value for a multiple select: HTML expects an array when multiple
  let selectValue;
  if (Array.isArray(value)) {
    selectValue = value.map(v => toValue(v));
  } else {
    selectValue = typeof value === 'undefined' || value === null ? '' : toValue(value);
  }

  const handleChange = (e) => {
    if (e.target.multiple) {
      const selected = Array.from(e.target.selectedOptions).map(opt => opt.value);
      onChange && onChange(selected);
    } else {
      onChange && onChange(e.target.value);
    }
  };

  const selectStyle = error ? { border: '1px solid red', outline: 'none' } : {};

  return React.createElement('div', { 'data-testid': 'multi-select-field' },
    React.createElement('label', null, label, required && ' *'),
    React.createElement('select', {
      'data-testid': testId,
      value: selectValue,
      onChange: handleChange,
      multiple: true,
      'aria-invalid': !!error,
      style: selectStyle
    },
      React.createElement('option', { key: '__placeholder__', value: '' }, toLabel(placeholder)),
      options.map((option, idx) => {
        const optValue = toValue(option);
        const optLabel = toLabel(option);
        return React.createElement('option', { key: `${optValue}-${idx}`, value: optValue }, optLabel);
      })
    ),
    error && React.createElement('span', { 'data-testid': 'error-message', style: { color: 'red' } }, errorMessage)
  );
};

module.exports = MultiSelectField;



