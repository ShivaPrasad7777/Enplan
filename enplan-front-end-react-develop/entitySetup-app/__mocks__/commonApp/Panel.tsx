import React from 'react';

const Panel: React.FC<any> = (props) => {
  const {
    children,
    onSubmit,
    onReset,
    resetButtonLabel = 'Cancel',
    submitButtonLabel = 'Save',
    showResetButton,
    showSubmitButton,
    title,
  } = props || {};

  return (
    <div data-testid="mock-panel">
      <div data-testid="mock-panel-title">{title}</div>
      {children}
      {showResetButton && (
        <button data-testid="reset-btn" onClick={onReset}>{resetButtonLabel}</button>
      )}
      {showSubmitButton && (
        <button data-testid="submit-btn" onClick={onSubmit}>{submitButtonLabel}</button>
      )}
    </div>
  );
};

export default Panel;
