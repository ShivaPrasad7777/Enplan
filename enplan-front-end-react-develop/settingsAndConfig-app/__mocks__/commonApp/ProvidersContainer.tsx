import React from 'react';

const ProvidersContainer: React.FC<any> = ({ children }) => {
  return (
    <div data-testid="providers-container-mock">{children}</div>
  );
};

export default ProvidersContainer;
