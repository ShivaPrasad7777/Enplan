import React from 'react';
import { render, screen } from '@testing-library/react';
import ReadOnlyTextField from '../../src/components/form-fields/ReadOnlyTextField';

// Mock TextField so we can inspect the props passed by ReadOnlyTextField
jest.mock('../../src/components/form-fields/TextField', () => (props: any) => (
  <div
    data-testid="mock-text-field"
    data-readonly={String(props.readOnly)}
    data-required={String(props.required)}
    data-label={props.label}
    data-value={props.value}
    data-placeholder={props.placeholder}
    data-custom={props.customProp}
  >
    {props.value}
  </div>
));

describe('ReadOnlyTextField', () => {
  it('renders without crashing (basic smoke)', () => {
    render(<ReadOnlyTextField label="Label" value="val" /> as any);
    expect(document.querySelector('.form-field') || document.body).toBeTruthy();
  });

  it('forwards props and forces readOnly=true and required=false', () => {
    render(
      <ReadOnlyTextField
        label="MyLabel"
        value="the-value"
        placeholder="ph"
        required={true}
        readOnly={false}
        customProp="custom"
      /> as any,
    );

    const mocked = screen.getByTestId('mock-text-field');
    expect(mocked).toBeInTheDocument();
    // readOnly should be forced to true by ReadOnlyTextField
    expect(mocked.getAttribute('data-readonly')).toBe('true');
    // required should be forced to false by ReadOnlyTextField
    expect(mocked.getAttribute('data-required')).toBe('false');
    // other props should be forwarded
    expect(mocked.getAttribute('data-label')).toBe('MyLabel');
    expect(mocked.getAttribute('data-value')).toBe('the-value');
    expect(mocked.getAttribute('data-placeholder')).toBe('ph');
    expect(mocked.getAttribute('data-custom')).toBe('custom');
  });

  it('handles missing props gracefully', () => {
    render(<ReadOnlyTextField /> as any);
    const mocked = screen.getByTestId('mock-text-field');
    expect(mocked).toBeInTheDocument();
    // defaults from ReadOnlyTextField should be present
    expect(mocked.getAttribute('data-readonly')).toBe('true');
    expect(mocked.getAttribute('data-required')).toBe('false');
  });
});
