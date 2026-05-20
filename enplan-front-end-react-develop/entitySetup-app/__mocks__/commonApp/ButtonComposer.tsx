import React from 'react';

const ButtonComposer: React.FC<any> = ({ children, ...props }) => {
  return (
    <div data-testid="button-composer">
      {children}
    </div>
  );
};

export default ButtonComposer;
