import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Mock CustomCheckbox to a simple checkbox input so tests don't depend on implementation
jest.mock('commonApp/CustomCheckbox', () => (props: any) => {
  return <input data-testid="mock-checkbox" type="checkbox" {...props} />;
});

import { ValueDropdownPopover } from '../../../../dataManagement-app/src/components/ProcessGroupBox/ValueDropdownPopover';

afterEach(() => {
  cleanup();
  jest.clearAllMocks();
  // remove any appended panel elements between tests
  const panel = document.querySelector('.process-group-config-panel');
  if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
});

function createMockAnchor(rect?: Partial<DOMRect>) {
  const el = document.createElement('div');
  // default values
  const defaultRect = { top: 10, left: 20, right: 120, bottom: 40, width: 100, height: 30 } as DOMRect;
  const rectValue = { ...defaultRect, ...(rect || {}) } as DOMRect;
  el.getBoundingClientRect = () => rectValue;
  return el;
}

describe('ValueDropdownPopover', () => {
  test('renders popover with textarea, checkbox and buttons when anchor provided and Cancel closes it', async () => {
    const user = userEvent.setup();
    const setValueDropdownAnchor = jest.fn();
    const setSelectedValueProperty = jest.fn();
    const setValueDropdownText = jest.fn();
    const setValueSetEmptyString = jest.fn();

    const state: any = {
      valueDropdownAnchor: createMockAnchor(),
      setValueDropdownAnchor,
      selectedValueProperty: { name: 'propA', value: 'initial' },
      setSelectedValueProperty,
      valueDropdownText: 'hello',
      setValueDropdownText,
      valueSetEmptyString: false,
      setValueSetEmptyString,
    };

    render(<ValueDropdownPopover state={state} />);

    // textarea should show placeholder or value
    const textarea = screen.getByPlaceholderText('No value set');
    expect(textarea).toBeInTheDocument();

    // Cancel button should call handleCancel -> handleClose -> setValueDropdownAnchor(null)
    const cancel = screen.getByText('Cancel');
    await user.click(cancel);

    expect(setValueDropdownAnchor).toHaveBeenCalledWith(null);
    expect(setSelectedValueProperty).toHaveBeenCalledWith(null);
    expect(setValueDropdownText).toHaveBeenCalledWith('');
    expect(setValueSetEmptyString).toHaveBeenCalledWith(false);
  });

  test('Ok updates properties, calls onValueUpdate and updates parameter when panel open', async () => {
    const user = userEvent.setup();
    let properties: Record<string, string> = {};
    const setProperties = jest.fn((updater: any) => {
      properties = typeof updater === 'function' ? updater(properties) : updater;
      return properties;
    });

    const setParameterValue = jest.fn();
    const setValueDropdownAnchor = jest.fn();
    const setSelectedValueProperty = jest.fn();
    const setValueDropdownText = jest.fn();
    const setValueSetEmptyString = jest.fn();

    const state: any = {
      valueDropdownAnchor: createMockAnchor(),
      setValueDropdownAnchor,
      selectedValueProperty: { name: 'myProp', value: 'v1' },
      setSelectedValueProperty,
      valueDropdownText: 'new-value',
      setValueDropdownText,
      valueSetEmptyString: false,
      setValueSetEmptyString,
      setProperties,
      setParameterValue,
    };

    const onValueUpdate = jest.fn();
    const selectedProperty = { name: 'myProp', value: 'initial' };

    render(
      <ValueDropdownPopover
        state={state}
        onValueUpdate={onValueUpdate}
        showEditParameterPanel={true}
        selectedProperty={selectedProperty}
      />
    );

    const ok = screen.getByText('Ok');
    await user.click(ok);

    // properties should be updated with the exact new value
    expect(setProperties).toHaveBeenCalled();
    expect(properties['myProp']).toBe('new-value');

    // onValueUpdate should be called with name and value
    expect(onValueUpdate).toHaveBeenCalledWith('myProp', 'new-value');

    // setParameterValue should be called because panel open and same parameter selected
    expect(setParameterValue).toHaveBeenCalledWith('new-value');

    // popover should be closed via handleClose
    expect(setValueDropdownAnchor).toHaveBeenCalledWith(null);
  });

  test('Ok sets empty string when valueSetEmptyString is true', async () => {
    const user = userEvent.setup();
    let properties: Record<string, string> = {};
    const setProperties = jest.fn((updater: any) => {
      properties = typeof updater === 'function' ? updater(properties) : updater;
      return properties;
    });

    const setValueDropdownAnchor = jest.fn();
    const setSelectedValueProperty = jest.fn();
    const setValueDropdownText = jest.fn();
    const setValueSetEmptyString = jest.fn();

    const state: any = {
      valueDropdownAnchor: createMockAnchor(),
      setValueDropdownAnchor,
      selectedValueProperty: { name: 'emptyProp', value: 'v' },
      setSelectedValueProperty,
      valueDropdownText: 'should-be-ignored',
      setValueDropdownText,
      valueSetEmptyString: true,
      setValueSetEmptyString,
      setProperties,
    };

    const onValueUpdate = jest.fn();

    render(<ValueDropdownPopover state={state} onValueUpdate={onValueUpdate} />);

    const ok = screen.getByText('Ok');
    await user.click(ok);

    expect(setProperties).toHaveBeenCalled();
    expect(properties['emptyProp']).toBe('');
    expect(onValueUpdate).toHaveBeenCalledWith('emptyProp', '');
  });

  test('Ok with no selectedValueProperty only closes popover and does not call update handlers', async () => {
    const user = userEvent.setup();
    const setValueDropdownAnchor = jest.fn();
    const setSelectedValueProperty = jest.fn();
    const setValueDropdownText = jest.fn();
    const setValueSetEmptyString = jest.fn();
    const setProperties = jest.fn();
    const onValueUpdate = jest.fn();

    const state: any = {
      valueDropdownAnchor: createMockAnchor(),
      setValueDropdownAnchor,
      selectedValueProperty: null,
      setSelectedValueProperty,
      valueDropdownText: 'nothing',
      setValueDropdownText,
      valueSetEmptyString: false,
      setValueSetEmptyString,
      setProperties,
    };

    render(<ValueDropdownPopover state={state} onValueUpdate={onValueUpdate} />);

    const ok = screen.getByText('Ok');
    await user.click(ok);

    // popover closed
    expect(setValueDropdownAnchor).toHaveBeenCalledWith(null);

    // no property updates or external update called
    expect(setProperties).not.toHaveBeenCalled();
    expect(onValueUpdate).not.toHaveBeenCalled();
  });

  test('anchor computation error is caught and logged (getBoundingClientRect throws)', () => {
    const setValueDropdownAnchor = jest.fn();
    const setSelectedValueProperty = jest.fn();
    const setValueDropdownText = jest.fn();
    const setValueSetEmptyString = jest.fn();

    // anchor that throws
    const badAnchor: any = {
      getBoundingClientRect: () => { throw new Error('boom'); }
    };

    const consoleWarn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    const state: any = {
      valueDropdownAnchor: badAnchor,
      setValueDropdownAnchor,
      selectedValueProperty: null,
      setSelectedValueProperty,
      valueDropdownText: '',
      setValueDropdownText,
      valueSetEmptyString: false,
      setValueSetEmptyString,
    };

    render(<ValueDropdownPopover state={state} />);

    // warn should have been called indicating fallback path taken
    expect(consoleWarn).toHaveBeenCalled();
    consoleWarn.mockRestore();
  });

  test('panel bounding clamping logic runs when .process-group-config-panel exists', () => {
    const setValueDropdownAnchor = jest.fn();
    const setSelectedValueProperty = jest.fn();
    const setValueDropdownText = jest.fn();
    const setValueSetEmptyString = jest.fn();

    // Add a panel element to exercise panel-specific branch
    const panel = document.createElement('div');
    panel.className = 'process-group-config-panel';
    panel.getBoundingClientRect = () => ({ left: 100, width: 200, top: 0, right: 300, bottom: 0, height: 0 } as DOMRect);
    document.body.appendChild(panel);

    // anchor positioned far left so clamping occurs
    const anchor = createMockAnchor({ left: 10, bottom: 20 });

    const state: any = {
      valueDropdownAnchor: anchor,
      setValueDropdownAnchor,
      selectedValueProperty: null,
      setSelectedValueProperty,
      valueDropdownText: '',
      setValueDropdownText,
      valueSetEmptyString: false,
      setValueSetEmptyString,
    };

    // Rendering should not throw and should exercise the panel branch
    render(<ValueDropdownPopover state={state} />);

    expect(document.querySelector('.process-group-config-panel')).toBeTruthy();
  });
});
