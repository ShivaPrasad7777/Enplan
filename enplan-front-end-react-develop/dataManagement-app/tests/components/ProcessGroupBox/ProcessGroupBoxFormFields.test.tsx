import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  ReadOnlyTextField,
  ConfigNameField,
  CommentsField,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxFormFields';

jest.mock('../../../src/components/ProcessGroupBox/FormFieldLabel', () => {
  return function FormFieldLabel({ htmlFor, children }: any) {
    return <label htmlFor={htmlFor}>{children}</label>;
  };
});

jest.mock('../../../src/components/ProcessGroupBox/StandardTextField', () => {
  return function StandardTextField({ id, value, onChange, placeholder, required }: any) {
    return (
      <input
        data-testid={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
      />
    );
  };
});

jest.mock('../../../src/components/ProcessGroupBox/processGroupConfigUtils', () => ({
  TEXT_FIELD_SX: {},
}));

// Mock the shared tooltip used across components so tests can inspect the
// displayed title via a data attribute and avoid MUI portal/role differences.
jest.mock('commonApp/CustomTooltip', () => ({ __esModule: true, default: ({ title, children }: any) => {
  const React = require('react');
  return React.createElement('div', { 'data-tooltip': title }, children);
}}));

describe('ProcessGroupBoxFormFields', () => {
  describe('ReadOnlyTextField', () => {
    it('should render read-only text field with value', () => {
      render(
        <ReadOnlyTextField
          id="test-field"
          label="Test Label"
          value="test-value"
        />
      );

      const field = screen.getByDisplayValue('test-value');
      expect(field).toBeInTheDocument();
    });

    it('should not show copy button when onCopy is not provided', () => {
      render(
        <ReadOnlyTextField
          id="test-field"
          label="Test Label"
          value="test-value"
        />
      );

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('should call onCopy when copy button is clicked', () => {
      const onCopy = jest.fn();
      render(
        <ReadOnlyTextField
          id="test-field"
          label="Test Label"
          value="test-value"
          onCopy={onCopy}
        />
      );

      const copyButton = screen.getByLabelText('Copy ID');
      fireEvent.click(copyButton);

      expect(onCopy).toHaveBeenCalledWith('test-value');
    });

    it('should show checkmark when copied', () => {
      render(
        <ReadOnlyTextField
          id="test-field"
          label="Test Label"
          value="test-value"
          copied={true}
          // include onCopy so the copy control is rendered
          onCopy={() => {}}
        />
      );

      expect(screen.getByLabelText('Copy ID')).toBeInTheDocument();
    });

    it('shows Copied tooltip then reverts after timeout and resets on hover', async () => {
      jest.useFakeTimers();
      const onCopy = jest.fn();
      const { unmount } = render(
        <ReadOnlyTextField
          id="test-field"
          label="Test Label"
          value="test-value"
          onCopy={onCopy}
        />
      );

      const copyButton = screen.getByLabelText('Copy ID');
      // initially shows "Copy ID"
      expect(document.querySelector('[data-tooltip="Copy ID"]')).toBeTruthy();

      // click -> onCopy and tooltip becomes "Copied"
      fireEvent.click(copyButton);
      expect(onCopy).toHaveBeenCalledWith('test-value');
      expect(document.querySelector('[data-tooltip="Copied"]')).toBeTruthy();

      // hovering should reset tooltip immediately
      fireEvent.mouseEnter(copyButton);
      expect(document.querySelector('[data-tooltip="Copy ID"]')).toBeTruthy();

      // click again to set Copied and then allow timeout to revert
      fireEvent.click(copyButton);
      expect(document.querySelector('[data-tooltip="Copied"]')).toBeTruthy();

      // advance timers by 3000ms to allow revert (wrap in act)
      act(() => { jest.advanceTimersByTime(3000); });
      // allow pending microtasks
      await Promise.resolve();
      expect(document.querySelector('[data-tooltip="Copy ID"]')).toBeTruthy();

      // cleanup: unmount should clear timers without throwing
      unmount();
      jest.useRealTimers();
    });

    it('clears existing timeout when clicked twice', () => {
      jest.useFakeTimers();
      const onCopy = jest.fn();
      render(
        <ReadOnlyTextField
          id="test-field"
          label="Test Label"
          value="test-value"
          onCopy={onCopy}
        />
      );

      const copyButton = screen.getByLabelText('Copy ID');
      // first click sets a timeout
      fireEvent.click(copyButton);
      expect(document.querySelector('[data-tooltip="Copied"]')).toBeTruthy();

      // second click before timeout should clear previous timeout and set a new one
      fireEvent.click(copyButton);
      expect(document.querySelector('[data-tooltip="Copied"]')).toBeTruthy();

      act(() => { jest.runOnlyPendingTimers(); });
      jest.useRealTimers();
    });
  });

  describe('ConfigNameField', () => {
    it('should render config name field', () => {
      const onChange = jest.fn();
      render(
        <ConfigNameField
          value="config-name"
          onChange={onChange}
        />
      );

      const field = screen.getByDisplayValue('config-name');
      expect(field).toBeInTheDocument();
    });

    it('should call onChange when value changes', () => {
      const onChange = jest.fn();
      render(
        <ConfigNameField
          value="config-name"
          onChange={onChange}
        />
      );

      const field = screen.getByDisplayValue('config-name');
      fireEvent.change(field, { target: { value: 'new-name' } });

      expect(onChange).toHaveBeenCalledWith('new-name');
    });
  });

  describe('CommentsField', () => {
    it('should render comments field', () => {
      const onChange = jest.fn();
      render(
        <CommentsField
          value="test comment"
          onChange={onChange}
        />
      );

      const field = screen.getByDisplayValue('test comment');
      expect(field).toBeInTheDocument();
    });

    it('should call onChange when value changes', () => {
      const onChange = jest.fn();
      render(
        <CommentsField
          value=""
          onChange={onChange}
        />
      );

      const field = screen.getByRole('textbox');
      fireEvent.change(field, { target: { value: 'new comment' } });

      expect(onChange).toHaveBeenCalledWith('new comment');
    });
  });
});

