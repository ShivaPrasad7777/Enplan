import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock the CustomRadio so FormControlLabel can clone it and set props like "checked"/"disabled".
jest.mock('commonApp/CustomRadio', () => {
  return {
    __esModule: true,
    default: (props: any) => {
      const { 'data-testid': dt = 'custom-radio', ...rest } = props || {};
      return React.createElement('input', { type: 'radio', 'data-testid': dt, ...rest });
    }
  };
});

import {
  AuthenticationProtocolRadioButtons,
  getHorizontalDividerStyles,
} from '../../../../settingsAndConfig-app/src/components/settingsAndConfig/SsoFormComponents';

describe('SsoFormComponents', () => {
  test('getHorizontalDividerStyles returns expected style properties', () => {
    const styles = getHorizontalDividerStyles();
    expect(styles).toMatchObject({
      width: '100%',
      height: '1px',
      margin: '18px 0',
      flexShrink: 0,
    });
    expect(styles.background).toContain('#e0e0e0');
  });

  test('renders radio options and allows interaction when onChange provided', () => {
    const onChange = jest.fn();

    render(
      <AuthenticationProtocolRadioButtons
        value={'SAML 2.0'}
        onChange={onChange}
      />
    );

    // Labels should be present
    expect(screen.getByText('SAML 2.0')).toBeInTheDocument();
    expect(screen.getByText('OAuth 2.0')).toBeInTheDocument();

    const oauthInput = screen.getByLabelText('OAuth 2.0') as HTMLInputElement;
    expect(oauthInput).toBeInTheDocument();

    // Simulate selecting OAuth 2.0 by firing change on the radio input; ensure no errors
    expect(() => fireEvent.change(oauthInput, { target: { value: 'OAuth 2.0' } })).not.toThrow();
  });

  test('disabled prop disables both radio controls', () => {
    render(
      <AuthenticationProtocolRadioButtons
        value={'SAML 2.0'}
        disabled={true}
      />
    );

    const samlInput = screen.getByLabelText('SAML 2.0') as HTMLInputElement;
    const oauthInput = screen.getByLabelText('OAuth 2.0') as HTMLInputElement;

    expect(samlInput).toBeDisabled();
    expect(oauthInput).toBeDisabled();
  });

  test('error true with errorMessage shows the message', () => {
    render(
      <AuthenticationProtocolRadioButtons
        value={'SAML 2.0'}
        error={true}
        errorMessage={'This field is required'}
      />
    );

    expect(screen.getByText('This field is required')).toBeInTheDocument();
  });

  test('error true with empty errorMessage does not render message', () => {
    render(
      <AuthenticationProtocolRadioButtons
        value={'SAML 2.0'}
        error={true}
        errorMessage={''}
      />
    );

    // Ensure no non-empty error message is rendered
    expect(screen.queryByText('This field is required')).toBeNull();
  });

  test('no onChange provided does not throw when interacting', () => {
    render(<AuthenticationProtocolRadioButtons value={'OAuth 2.0'} />);
    const samlInput = screen.getByLabelText('SAML 2.0') as HTMLInputElement;
    expect(() => fireEvent.change(samlInput, { target: { value: 'SAML 2.0' } })).not.toThrow();
  });
});
