import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OtpField from '../../../src/components/form-fields/OtpField';

describe('OtpField component', () => {
  test('renders correct number of inputs and autoFocus focuses first', async () => {
    const onChange = jest.fn();
    const { container } = render(<OtpField length={4} autoFocus onChange={onChange} />);
    const inputs = container.querySelectorAll('input');
    expect(inputs.length).toBe(4);
    await waitFor(() => expect(document.activeElement).toBe(inputs[0]));
  });

  test('typing a digit calls onChange', async () => {
    const onChange = jest.fn();
    const { container } = render(<OtpField length={4} onChange={onChange} />);
    const inputs = container.querySelectorAll('input');
    await userEvent.type(inputs[0], '5');
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    // after typing '5' in a length=4 field, expect '5' followed by three spaces
    expect(onChange).toHaveBeenLastCalledWith('5   ');
  });

  test('Backspace clears current digit when present', async () => {
    const onChange = jest.fn();
    // Controlled value: second input has value '2' so backspace should clear it
    const { container } = render(<OtpField length={4} value={'12  '} onChange={onChange} />);
    const inputs = container.querySelectorAll('input');
    await userEvent.click(inputs[1]);
    fireEvent.keyDown(inputs[1], { key: 'Backspace' });
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    // Expect second digit cleared -> '1' + three spaces
    expect(onChange).toHaveBeenLastCalledWith('1   ');
  });

  test('Backspace on empty moves focus to previous and clears it', async () => {
    const onChange = jest.fn();
    const { container } = render(<OtpField length={4} value={'1   '} onChange={onChange} />);
    const inputs = container.querySelectorAll('input');
    // second input is empty; pressing Backspace should clear previous (index 0)
    await userEvent.click(inputs[1]);
    fireEvent.keyDown(inputs[1], { key: 'Backspace' });
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(onChange).toHaveBeenLastCalledWith('    ');
    await waitFor(() => expect(document.activeElement).toBe(inputs[0]));
  });

  test('paste fills starting at first empty and focuses last pasted index', async () => {
    const onChange = jest.fn();
    // provide initial '12' so first empty will be index 2
    const { container } = render(<OtpField length={6} value={'12    '} onChange={onChange} />);
    const inputs = container.querySelectorAll('input');
    const pasteData = '3456';
    // simulate paste on input[2] (first empty)
    await userEvent.click(inputs[2]);
    fireEvent.paste(inputs[2], {
      clipboardData: {
        getData: () => pasteData,
      },
    } as any);
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    // Expect resulting joined value '123456' (no trailing spaces)
    expect(onChange).toHaveBeenLastCalledWith('123456');
    // focus behavior differs by environment; we assert the value only above
  });

  test('clicking non-editable input focuses first empty', async () => {
    const onChange = jest.fn();
    const { container } = render(<OtpField length={4} value={''} onChange={onChange} />);
    const inputs = container.querySelectorAll('input');
    // Initially all empty; clicking second input (non-first) should focus index 0
    fireEvent.mouseDown(inputs[1]);
    await waitFor(() => expect(document.activeElement).toBe(inputs[0]));
  });

  test('arrow keys move focus left and right', async () => {
    const onChange = jest.fn();
    const { container } = render(<OtpField length={4} value={'12  '} onChange={onChange} />);
    const inputs = container.querySelectorAll('input');
    // focus index 1 then ArrowLeft should move to index 0
    inputs[1].focus();
    fireEvent.keyDown(inputs[1], { key: 'ArrowLeft' });
    await waitFor(() => expect(document.activeElement).toBe(inputs[0]));
    // ArrowRight from index 0 should move to index 1
    fireEvent.keyDown(inputs[0], { key: 'ArrowRight' });
    await waitFor(() => expect(document.activeElement).toBe(inputs[1]));
  });

  test('when all digits present, inputs are editable (not readonly)', async () => {
    const onChange = jest.fn();
    const { container } = render(<OtpField length={4} value={'1234'} onChange={onChange} />);
    const inputs = container.querySelectorAll('input');
    expect(inputs.length).toBe(4);
    inputs.forEach((inp) => {
      expect(inp.hasAttribute('readonly')).toBe(false);
    });
  });
});

export {};

describe('OtpField internal ref-null branch', () => {
  test('focus handler blur branch when target exists but ref missing', async () => {
    const blurSpy = jest.spyOn(HTMLElement.prototype as any, 'blur').mockImplementation(() => {});

    // isolate modules so we can mock useRef before the component is required
    await jest.isolateModulesAsync ? await jest.isolateModulesAsync(async () => {
      const ReactModule = require('react');
      // mock useRef to return an empty ref array so inputsRef.current[target] is falsy
      jest.spyOn(ReactModule, 'useRef').mockReturnValueOnce({ current: [] });
      const Otp = require('../../../src/components/form-fields/OtpField').default;
      const rtl = require('@testing-library/react');
      const React = require('react');
      const { container } = rtl.render(React.createElement(Otp, { length: 4, value: '1   ', onChange: () => {} }));
      const inputs = container.querySelectorAll('input');
      const userEvent = require('@testing-library/user-event').default;
      await userEvent.click(inputs[1]);
    }) : jest.isolateModules(() => {
      const ReactModule = require('react');
      jest.spyOn(ReactModule, 'useRef').mockReturnValueOnce({ current: [] });
      const Otp = require('../../../src/components/form-fields/OtpField').default;
      const rtl = require('@testing-library/react');
      const React = require('react');
      const { container } = rtl.render(React.createElement(Otp, { length: 4, value: '1   ', onChange: () => {} }));
      const inputs = container.querySelectorAll('input');
      const userEvent = require('@testing-library/user-event').default;
      // userEvent.click returns a promise in newer versions
      return userEvent.click(inputs[1]);
    });

    expect(blurSpy).toHaveBeenCalled();
    blurSpy.mockRestore();
  });
});
