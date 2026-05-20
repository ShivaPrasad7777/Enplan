import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';

// Use resetModules and doMock so our mocks take precedence over existing manual mocks
jest.resetModules();
jest.doMock('../../src/components/settingsAndConfig/FieldWithHelpIcon', () => ({ children, tooltipText }: any) => (
  <div data-testid="field-with-help" data-tooltip={String(tooltipText)}>
    {children}
  </div>
));

jest.doMock('../../src/components/settingsAndConfig/PasswordField', () => (props: any) => (
  <div
    data-testid="password-field"
    data-label={String(props.label)}
    data-value={String(props.value || '')}
    data-error={String(!!props.error)}
    data-error-message={String(props.errorMessage || '')}
    data-allow-copy={String(!!props.allowCopyPaste)}
    data-allow-copy-mobile={String(!!props.allowCopyPasteOnMobile)}
    data-input-name={String(props.inputName || '')}
    data-input-id={String(props.inputId || '')}
  >
    <button onClick={() => props.onChange && props.onChange('pwd-changed')}>change-password</button>
  </div>
));

// The source uses React.lazy(() => import('commonApp/TextField')) — mock that module name.
jest.doMock('commonApp/TextField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div
      data-testid="text-field"
      data-label={String(props.label)}
      data-value={String(props.value || '')}
      data-error={String(!!props.error)}
      data-error-message={String(props.errorMessage || '')}
    >
      <button onClick={() => props.onChange && props.onChange('text-changed')}>change-text</button>
    </div>
  ),
}));

// Mock MUI Box to avoid hook usage (useTheme) during tests
jest.doMock('@mui/material', () => ({
  Box: (props: any) => <div {...props} />,
}));

// Make React.lazy synchronous for our mocked modules so Suspense isn't required
const realReact = jest.requireActual('react');
jest.doMock('react', () => ({
  ...realReact,
  lazy: (factory: any) => {
    // Return a component that renders the mocked module synchronously.
    return (props: any) => {
      // The factory usually does `import('commonApp/TextField')` — require the mocked module directly
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const mod = require('commonApp/TextField');
      const Comp = (mod && (mod.__esModule ? mod.default : mod)) || mod;
      return Comp ? Comp(props) : null;
    };
  },
}));

// Import the components under test after mocks are registered
const { TwilioAuthFields, NexmoAuthFields } = require('../../src/components/common/AuthFieldComponents');

describe('AuthFieldComponents', () => {
  test('TwilioAuthFields renders three fields and propagates values and errors', async () => {
    const handleInputChange = jest.fn();

    render(
      <React.Suspense fallback="loading">
        <TwilioAuthFields
          formData={{ accountSid: 'AC123', authToken: null, phoneNumber: '' }}
          validationErrors={{ accountSid: 'bad' }}
          handleInputChange={handleInputChange}
          fieldNamePrefix="prefix-"
        />
      </React.Suspense>
    );

    // Debug: show current body HTML to diagnose lazy-loading issues
    // eslint-disable-next-line no-console
    console.log('DEBUG BODY:', document.body.innerHTML);

    // Two text fields (Account SID, Phone Number) and one password field
    const textFields = await screen.findAllByTestId('text-field');
    expect(textFields.length).toBe(2);
    expect(screen.getByTestId('password-field')).toBeInTheDocument();

    // Account SID is the first text-field (index 0)
    const accountSidNode = textFields[0];
    expect(accountSidNode).toBeDefined();

    // Verify labels and values propagated to text fields
    expect(textFields[0].getAttribute('data-label')).toBe('Account SID');
    expect(textFields[0].getAttribute('data-value')).toBe('AC123');
    // Phone number was empty string
    expect(textFields[1].getAttribute('data-label')).toBe('Phone Number');
    expect(textFields[1].getAttribute('data-value')).toBe('');

    // authToken was null -> component should pass empty string to password field
    const pwdNode = screen.getByTestId('password-field');
    expect(pwdNode).toBeInTheDocument();

    // password inputName/id should include prefix
    expect(pwdNode.getAttribute('data-input-name')).toBe('prefix-auth-token');
    expect(pwdNode.getAttribute('data-input-id')).toBe('prefix-auth-token');

    // allowCopyPaste should be true for Twilio password field
    expect(pwdNode.getAttribute('data-allow-copy')).toBe('true');

    // error props: accountSid had a validation error, authToken was falsy
    expect(textFields[0].getAttribute('data-error')).toBe('true');
    expect(textFields[0].getAttribute('data-error-message')).toBe('bad');
    // phoneNumber had no error
    expect(textFields[1].getAttribute('data-error')).toBe('false');

    // Trigger the onChange handlers provided by the mocked child components
    // Trigger text field change buttons (there are two)
    const textButtons = screen.getAllByText('change-text');
    fireEvent.click(textButtons[0]);
    expect(handleInputChange).toHaveBeenCalledWith('accountSid', 'text-changed');

    // Trigger change for phone number (second text field)
    fireEvent.click(textButtons[1]);
    expect(handleInputChange).toHaveBeenCalledWith('phoneNumber', 'text-changed');

    const pwdChangeButton = screen.getByText('change-password');
    fireEvent.click(pwdChangeButton);
    expect(handleInputChange).toHaveBeenCalledWith('authToken', 'pwd-changed');
  });

  test('NexmoAuthFields renders fields and respects allowCopy flags and prefixes', async () => {
    const handleInputChange = jest.fn();

    render(
      <React.Suspense fallback="loading">
        <NexmoAuthFields
          formData={{ apiKey: '', apiSecret: 'S3CR3T', brandName: 'Acme' }}
          validationErrors={{ apiSecret: '' }}
          handleInputChange={handleInputChange}
          fieldNamePrefix="nx-"
        />
      </React.Suspense>
    );

    await waitFor(() => expect(screen.getAllByTestId('text-field').length).toBe(2));
    // Password field exists
    const pwdNode = screen.getByTestId('password-field');
    expect(pwdNode.getAttribute('data-label')).toBe('API Secret');
    // provided apiSecret value should be passed through
    expect(pwdNode.getAttribute('data-value')).toBe('S3CR3T');

    // allowCopyPaste false, allowCopyPasteOnMobile true for Nexmo
    expect(pwdNode.getAttribute('data-allow-copy')).toBe('false');
    expect(pwdNode.getAttribute('data-allow-copy-mobile')).toBe('true');

    // inputName/id should include prefix
    expect(pwdNode.getAttribute('data-input-name')).toBe('nx-nexmo-api-secret');
    expect(pwdNode.getAttribute('data-input-id')).toBe('nx-nexmo-api-secret');

    // Trigger change on password
    const pwdBtn = screen.getByText('change-password');
    fireEvent.click(pwdBtn);
    expect(handleInputChange).toHaveBeenCalledWith('apiSecret', 'pwd-changed');

    // Brand Name is the second text-field (index 1) — trigger its change to assert handler
    const nfTextFields = screen.getAllByTestId('text-field');
    const brandNode = nfTextFields[1];
    expect(brandNode).toBeDefined();
    const textButtonsNf = screen.getAllByText('change-text');
    // first text button corresponds to API Key, second to Brand Name
    fireEvent.click(textButtonsNf[0]);
    expect(handleInputChange).toHaveBeenCalledWith('apiKey', 'text-changed');
    // second text button corresponds to Brand Name
    fireEvent.click(textButtonsNf[1]);
    expect(handleInputChange).toHaveBeenCalledWith('brandName', 'text-changed');
  });

  test('renders components with default prefix and different validation states', async () => {
    const handleInputChange = jest.fn();

    // Render Twilio with no prefix and no validation errors
    const { container: twContainer } = render(
      <React.Suspense fallback="loading">
        <TwilioAuthFields
          formData={{ accountSid: '', authToken: 'tok', phoneNumber: '555' }}
          validationErrors={{}}
          handleInputChange={handleInputChange}
        />
      </React.Suspense>
    );

    // All fields should render within the Twilio container
    const tf = await within(twContainer).findAllByTestId('text-field');
    expect(tf.length).toBe(2);
    const pwd = within(twContainer).getByTestId('password-field');
    // authToken provided should be passed through
    expect(pwd.getAttribute('data-value')).toBe('tok');
    // Since no prefix provided, inputName/id should not contain a prefix
    expect(pwd.getAttribute('data-input-name')).toBe('auth-token');
    expect(pwd.getAttribute('data-input-id')).toBe('auth-token');

    // Trigger changes to ensure handlers get correct field keys (within Twilio)
    const tButtons = within(twContainer).getAllByText('change-text');
    fireEvent.click(tButtons[0]);
    expect(handleInputChange).toHaveBeenCalledWith('accountSid', 'text-changed');
    const pwdBtn = within(twContainer).getByText('change-password');
    fireEvent.click(pwdBtn);
    expect(handleInputChange).toHaveBeenCalledWith('authToken', 'pwd-changed');

    // Now render Nexmo with missing apiSecret to verify allowCopy flags when falsy
    const { container: nxContainer } = render(
      <React.Suspense fallback="loading">
        <NexmoAuthFields
          formData={{ apiKey: 'k', apiSecret: '', brandName: '' }}
          validationErrors={{}}
          handleInputChange={handleInputChange}
        />
      </React.Suspense>
    );

    const nf = await within(nxContainer).findAllByTestId('text-field');
    // Ensure brand exists in the Nexmo render
    expect(nf.some(n => n.getAttribute('data-label') === 'Brand Name')).toBeTruthy();
    const pwdN = within(nxContainer).getByTestId('password-field');
    // allowCopyPaste false expected, mobile flag true
    expect(pwdN.getAttribute('data-allow-copy')).toBe('false');
    expect(pwdN.getAttribute('data-allow-copy-mobile')).toBe('true');
  });
});
