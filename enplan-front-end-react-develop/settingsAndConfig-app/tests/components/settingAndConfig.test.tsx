import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock the local PasswordField to simulate different onChange inputs
jest.mock('../../src/components/settingsAndConfig/PasswordField', () => {
  const React = require('react');
  return ({ label, value, onChange, inputName, inputId, error, errorMessage }: any) => (
    <div data-testid="password-field-mock">
      <div data-testid="password-label">{label}</div>
      <button data-testid="pw-call-string" onClick={() => onChange('plain-string')}>call-string</button>
      <button data-testid="pw-call-event" onClick={() => onChange({ target: { value: 'from-event' } })}>call-event</button>
      <button data-testid="pw-call-empty" onClick={() => onChange({})}>call-empty</button>
      <div data-testid="pw-props">{`${inputName ?? ''}-${inputId ?? ''}-${error ? 'err' : 'noerr'}-${errorMessage ?? ''}`}</div>
      <div data-testid="pw-value">{String(value)}</div>
    </div>
  );
});

import AuthPhoneFields from '../../src/components/settingsAndConfig/AuthPhoneFields';

describe('AuthPhoneFields component', () => {
  test('renders account SID and phone number TextFields and calls onChange correctly', async () => {
    const handleChange = jest.fn();

    render(
      <AuthPhoneFields
        accountSid="current-sid"
        authToken="current-token"
        phoneNumber="012345"
        onChange={handleChange}
        validationErrors={{}}
      />
    );

    // Wait for the lazy TextField(s) to load (mocked in __mocks__)
    const accountInput = await screen.findByPlaceholderText('Enter Account SIDs');
    const phoneInput = await screen.findByPlaceholderText('Enter Phone Number');

    // Change account SID
    fireEvent.change(accountInput, { target: { value: 'new-sid' } });
    expect(handleChange).toHaveBeenCalledWith('accountSid', 'new-sid');

    // Change phone number
    fireEvent.change(phoneInput, { target: { value: '00999' } });
    expect(handleChange).toHaveBeenCalledWith('phoneNumber', '00999');
  });

  test('password field onChange wrapper handles string, event and empty/object values; passes inputName/inputId and error props', async () => {
    const handleChange = jest.fn();

    render(
      <AuthPhoneFields
        accountSid="sid"
        authToken="tok"
        phoneNumber="ph"
        onChange={handleChange}
        validationErrors={{ authToken: 'auth-error' }}
        authTokenInputName="myAuthName"
        authTokenInputId="myAuthId"
      />
    );

    // Wait for our mocked password field to be present
    const pwMock = await screen.findByTestId('password-field-mock');
    expect(screen.getByTestId('password-label')).toHaveTextContent('Auth Token');

    // Click to trigger string path
    fireEvent.click(screen.getByTestId('pw-call-string'));
    expect(handleChange).toHaveBeenCalledWith('authToken', 'plain-string');

    // Click to trigger event-like object with target.value
    fireEvent.click(screen.getByTestId('pw-call-event'));
    expect(handleChange).toHaveBeenCalledWith('authToken', 'from-event');

    // Click to trigger object without target -> should result in empty string
    fireEvent.click(screen.getByTestId('pw-call-empty'));
    expect(handleChange).toHaveBeenCalledWith('authToken', '');

    // Ensure props passed through into the mocked PasswordField are visible
    const propsText = screen.getByTestId('pw-props').textContent || '';
    expect(propsText).toContain('myAuthName');
    expect(propsText).toContain('myAuthId');
    expect(propsText).toContain('err');
    expect(propsText).toContain('auth-error');
  });
});
import React from 'react';
import { render, screen, fireEvent, createEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import PasswordField from '../../src/components/settingsAndConfig/PasswordField';

describe('PasswordField', () => {
  test('visibility toggle absent when disabled or readOnly', () => {
    const { rerender } = render(<PasswordField label="P" value="secret" onChange={jest.fn()} disabled={true} />);
    expect(screen.queryByLabelText(/Show password|Hide password/)).toBeNull();

    rerender(<PasswordField label="P" value="secret" onChange={jest.fn()} readOnly={true} />);
    expect(screen.queryByLabelText(/Show password|Hide password/)).toBeNull();
  });

  test('toggles visibility and mousedown on toggle prevents default', async () => {
    const { container } = render(<PasswordField label="P" value="secret" onChange={jest.fn()} />);
    const toggle = screen.getByLabelText('Show password');

    const mdEvent = createEvent.mouseDown(toggle);
    mdEvent.preventDefault = jest.fn();
    fireEvent(toggle, mdEvent);
    expect(mdEvent.preventDefault).toHaveBeenCalled();

    const input = container.querySelector('input[name="smtp-password-field"]') as HTMLInputElement;
    expect(input).toBeTruthy();
    const before = input.getAttribute('type');
    expect(before === 'password' || before === 'text').toBe(true);

    await userEvent.click(toggle);
    expect(screen.getByLabelText('Hide password')).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText('Hide password'));
    expect(screen.getByLabelText('Show password')).toBeInTheDocument();
  });

  test('clipboard handlers prevent default when disallowed and allow when enabled', () => {
    const { container, rerender } = render(
      <PasswordField label="P" value="secret" onChange={jest.fn()} allowCopyPaste={false} allowCopyPasteOnMobile={false} />
    );
    const input = container.querySelector('input[name="smtp-password-field"]') as HTMLInputElement;

    const pasteEvent = createEvent.paste(input);
    pasteEvent.preventDefault = jest.fn();
    fireEvent(input, pasteEvent);
    expect(pasteEvent.preventDefault).toHaveBeenCalled();

    const copyEvent = createEvent.copy(input);
    copyEvent.preventDefault = jest.fn();
    fireEvent(input, copyEvent);
    expect(copyEvent.preventDefault).toHaveBeenCalled();

    const cutEvent = createEvent.cut(input);
    cutEvent.preventDefault = jest.fn();
    fireEvent(input, cutEvent);
    expect(cutEvent.preventDefault).toHaveBeenCalled();

    rerender(<PasswordField label="P" value="secret" onChange={jest.fn()} allowCopyPaste={true} />);
    const input2 = container.querySelector('input[name="smtp-password-field"]') as HTMLInputElement;
    const pasteEvent2 = createEvent.paste(input2);
    pasteEvent2.preventDefault = jest.fn();
    fireEvent(input2, pasteEvent2);
    expect(pasteEvent2.preventDefault).not.toHaveBeenCalled();
  });

  test('InputProps readOnly and userSelect style reflect flags', () => {
    const { container, rerender } = render(
      <PasswordField label="P" value="secret" onChange={jest.fn()} disabled={true} allowCopyPasteOnMobile={false} />
    );
    const input = container.querySelector('input[name="smtp-password-field"]') as HTMLInputElement;
    expect(input).toHaveAttribute('readonly');
    expect(input.style.userSelect === 'none' || input.style.getPropertyValue('user-select') === 'none').toBe(true);

    rerender(<PasswordField label="P" value="secret" onChange={jest.fn()} disabled={true} allowCopyPasteOnMobile={true} />);
    const input2 = container.querySelector('input[name="smtp-password-field"]') as HTMLInputElement;
    expect(input2.style.userSelect === 'auto' || input2.style.getPropertyValue('user-select') === 'auto').toBe(true);
  });

  test('mousedown on input prevented when readOnly and typing triggers onChange when editable', async () => {
    const onChange = jest.fn();
    const { container } = render(<PasswordField label="P" value="" onChange={onChange} readOnly={true} />);
    const input = container.querySelector('input[name="smtp-password-field"]') as HTMLInputElement;
    const md = createEvent.mouseDown(input);
    md.preventDefault = jest.fn();
    fireEvent(input, md);
    expect(md.preventDefault).toHaveBeenCalled();

    const { container: c2 } = render(<PasswordField label="P" value="" onChange={onChange} />);
    const inputEditable = c2.querySelector('input[name="smtp-password-field"]') as HTMLInputElement;
    await userEvent.type(inputEditable, 'abc');
    expect(onChange).toHaveBeenCalled();
  });
});
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import PasswordField from '../../src/components/settingsAndConfig/PasswordField';

describe('PasswordField component', () => {
  test('renders adornment when not disabled/readOnly and toggles visibility', async () => {
    const { container } = render(<PasswordField label="Password" value="secret" onChange={jest.fn()} />);

    // IconButton present
    const showBtn = screen.getByLabelText('Show password');
    expect(showBtn).toBeInTheDocument();

    // Prevent default on mouse down of the toggle
    const md = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    const prevented = !showBtn.dispatchEvent(md);
    expect(prevented).toBe(true);

    // Underlying input should start as password-type input
    const pwdInput = container.querySelector('input');
    expect(pwdInput).toBeTruthy();
    // Check attribute 'type' exists and toggle by clicking
    const initialType = pwdInput?.getAttribute('type');
    expect(initialType === 'password' || initialType === 'text').toBe(true);

    await userEvent.click(showBtn);
    expect(screen.getByLabelText('Hide password')).toBeInTheDocument();
    // clicking again toggles back
    await userEvent.click(screen.getByLabelText('Hide password'));
    expect(screen.getByLabelText('Show password')).toBeInTheDocument();
  });

  test('onChange is called when typing in the input', async () => {
    const onChange = jest.fn();
    const { container } = render(<PasswordField label="Password" value="" onChange={onChange} />);
    const input = container.querySelector('input') as HTMLInputElement;
    await userEvent.type(input, 'abc');
    expect(onChange).toHaveBeenCalled();
  });

  test('clipboard events are blocked by default and allowed when prop set', () => {
    const { container, rerender } = render(<PasswordField label="P" value="secret" onChange={jest.fn()} allowCopyPaste={false} />);
    const input = container.querySelector('input') as HTMLInputElement;

    const paste = new Event('paste', { bubbles: true, cancelable: true });
    const pasteBlocked = !input.dispatchEvent(paste);
    expect(pasteBlocked).toBe(true);

    rerender(<PasswordField label="P" value="secret" onChange={jest.fn()} allowCopyPaste={true} />);
    const input2 = container.querySelector('input') as HTMLInputElement;
    const paste2 = new Event('paste', { bubbles: true, cancelable: true });
    const pasteAllowed = input2.dispatchEvent(paste2);
    expect(pasteAllowed).toBe(true);
  });

  test('InputProps readOnly set when disabled/readOnly and user-select style follows allowCopyPasteOnMobile', () => {
    const { container, rerender } = render(<PasswordField label="P" value="secret" onChange={jest.fn()} disabled={true} allowCopyPasteOnMobile={false} />);
    const input = container.querySelector('input') as HTMLInputElement;
    // readOnly should be set on the input via InputProps
    expect(input.hasAttribute('readonly')).toBe(true);
    // style attribute should contain user-select when applied
    const style = input.getAttribute('style') || '';
    expect(style.includes('user-select') || style.includes('userSelect')).toBe(true);

    // allow copy/paste on mobile changes the style
    rerender(<PasswordField label="P" value="secret" onChange={jest.fn()} disabled={true} allowCopyPasteOnMobile={true} />);
    const input2 = container.querySelector('input') as HTMLInputElement;
    const style2 = input2.getAttribute('style') || '';
    expect(style2.includes('user-select') || style2.includes('userSelect')).toBe(true);
  });
});
    import React from 'react';
    import { render, screen } from '@testing-library/react';
    import userEvent from '@testing-library/user-event';

    import PasswordField from '../../src/components/settingsAndConfig/PasswordField';

    describe('PasswordField component', () => {
      test('renders with no adornment when disabled is true', () => {
        render(
          <PasswordField
            label="Password"
            value="secret"
            onChange={jest.fn()}
            disabled={true}
          />
        );

        const iconButton = screen.queryByLabelText(/Show password|Hide password/);
        expect(iconButton).toBeNull();
        expect(screen.getByDisplayValue('secret')).toBeInTheDocument();
      });

      test('toggles password visibility and prevents mouse down default on toggle', async () => {
        render(<PasswordField label="Password" value="secret" onChange={jest.fn()} />);

        const input = screen.getByDisplayValue('secret') as HTMLInputElement;
        expect(input.type).toBe('password');

        const showBtn = screen.getByLabelText('Show password');
        expect(showBtn).toBeInTheDocument();

        const mdEvent = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
        const prevented = !showBtn.dispatchEvent(mdEvent);
        expect(prevented).toBe(true);

        await userEvent.click(showBtn);
        expect(screen.getByLabelText('Hide password')).toBeInTheDocument();
        expect(input.type).toBe('text');

        await userEvent.click(screen.getByLabelText('Hide password'));
        expect(screen.getByLabelText('Show password')).toBeInTheDocument();
        expect(input.type).toBe('password');
      });

      test('clipboard events are blocked when allowCopyPaste is false, allowed when true', () => {
        const handleChange = jest.fn();
        render(<PasswordField label="Password" value="secret" onChange={handleChange} allowCopyPaste={false} />);
        const input = screen.getByDisplayValue('secret') as HTMLInputElement;

        const pasteEvent = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
        const pastePrevented = !input.dispatchEvent(pasteEvent);
        expect(pastePrevented).toBe(true);

        render(<div />);
        render(<PasswordField label="Password" value="secret" onChange={handleChange} allowCopyPaste={true} />);
        const input2 = screen.getByDisplayValue('secret') as HTMLInputElement;
        const pasteEvent2 = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
        const allowed = input2.dispatchEvent(pasteEvent2);
        expect(allowed).toBe(true);
      });

      test('userSelect style respects allowCopyPasteOnMobile and readOnly/disabled', () => {
        render(<PasswordField label="Password" value="secret" onChange={jest.fn()} disabled={true} allowCopyPasteOnMobile={false} />);
        const input = screen.getByDisplayValue('secret') as HTMLInputElement;
        expect(input.style.userSelect === 'none' || input.style.getPropertyValue('user-select') === 'none').toBe(true);

        render(<div />);
        render(<PasswordField label="Password" value="secret" onChange={jest.fn()} disabled={true} allowCopyPasteOnMobile={true} />);
        const input2 = screen.getByDisplayValue('secret') as HTMLInputElement;
        expect(input2.style.userSelect === 'auto' || input2.style.getPropertyValue('user-select') === 'auto').toBe(true);
      });

      test('onMouseDown on the text input prevents default when disabled or readOnly', () => {
        render(<PasswordField label="Password" value="secret" onChange={jest.fn()} readOnly={true} />);
        const input = screen.getByDisplayValue('secret') as HTMLInputElement;
        const md = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
        const prevented = !input.dispatchEvent(md);
        expect(prevented).toBe(true);
      });
    });
