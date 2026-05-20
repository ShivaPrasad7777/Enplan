import React from 'react';

export default function FormSection({ children, title }: any) {
  return (
    <section data-testid="form-section">
      {title ? <h2>{title}</h2> : null}
      {children}
    </section>
  );
}
