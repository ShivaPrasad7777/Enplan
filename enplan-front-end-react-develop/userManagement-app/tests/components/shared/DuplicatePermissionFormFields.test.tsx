import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mock child components from commonApp to keep tests focused and sync-friendly
jest.mock('commonApp/SelectField', () => ({
  __esModule: true,
  default: ({ label, value, onChange, errorMessage }: any) => (
    <div data-testid="SelectField">
      <span>{label}</span>
      <div data-testid="select-value">{value}</div>
      <button onClick={() => onChange('changed-source')}>change-source</button>
      {errorMessage ? <div data-testid="select-error">{errorMessage}</div> : null}
    </div>
  ),
}));

jest.mock('commonApp/MultiSelectField', () => ({
  __esModule: true,
  default: ({ label, value, onChange }: any) => (
    <div data-testid="MultiSelectField">
      <span>{label}</span>
      <div data-testid="multi-value">{(value || []).join(',')}</div>
      <button onClick={() => onChange(['m1', 'm2'])}>change-modules</button>
    </div>
  ),
}));

// Ensure React.lazy resolves the dynamic import during tests without requiring Suspense
jest.spyOn(React, 'lazy').mockImplementation((factory: any) => {
  return (props: any) => {
    const [C, setC] = React.useState<any>(null);
    React.useEffect(() => {
      let mounted = true;
      Promise.resolve(factory()).then((m: any) => {
        if (mounted) setC(() => m.default);
      });
      return () => {
        mounted = false;
      };
    }, []);
    if (C) return React.createElement(C, props);
    return null;
  };
});

import DuplicatePermissionFormFields from '../../../src/components/shared/DuplicatePermissionFormFields';

describe('DuplicatePermissionFormFields', () => {
  const baseProps = {
    sourceLabel: 'Source Role',
    sourceValue: 'initial-source',
    sourceOptions: ['a', 'b'],
    sourcePlaceholder: 'select source',
    targetLabel: 'Target Role',
    targetValue: 'target-val',
    targetPlaceholder: 'target',
    modulesLabel: 'Modules',
    modulesValue: [] as string[],
    modulesOptions: ['m1', 'm2'],
    modulesPlaceholder: 'select modules',
    onSourceChange: jest.fn(),
    onModulesChange: jest.fn(),
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('calls onSourceChange and onSourceErrorClear when provided, shows error message', async () => {
    const onSourceErrorClear = jest.fn();
    const onSourceChange = jest.fn();

    render(
      <React.Suspense fallback="loading">
        <DuplicatePermissionFormFields
          {...baseProps}
          sourceError="Some error"
          onSourceChange={onSourceChange}
          onSourceErrorClear={onSourceErrorClear}
        />
      </React.Suspense>
    );

    // Wait for lazy loaded UI and then assert SelectField label and error
    await waitFor(() => expect(screen.getByText('Source Role')).toBeInTheDocument());
    expect(screen.getByTestId('select-error')).toHaveTextContent('Some error');

    // Trigger change on SelectField; should call both handlers
    fireEvent.click(screen.getByText('change-source'));
    expect(onSourceChange).toHaveBeenCalledWith('changed-source');
    expect(onSourceErrorClear).toHaveBeenCalled();

    // ConditionalField is lazy-loaded; its presence is implementation-specific in tests.
  });

  test('works without onSourceErrorClear and handles modules change', async () => {
    const onSourceChange = jest.fn();
    const onModulesChange = jest.fn();

    render(
      <React.Suspense fallback="loading">
        <DuplicatePermissionFormFields
          {...baseProps}
          onSourceChange={onSourceChange}
          onModulesChange={onModulesChange}
        />
      </React.Suspense>
    );

    // SelectField initial value present
    expect(screen.getByTestId('select-value')).toHaveTextContent('initial-source');

    // Changing source still calls onSourceChange even without onSourceErrorClear
    fireEvent.click(screen.getByText('change-source'));
    expect(onSourceChange).toHaveBeenCalledWith('changed-source');

    // MultiSelectField change triggers onModulesChange with array payload
    fireEvent.click(screen.getByText('change-modules'));
    expect(onModulesChange).toHaveBeenCalledWith(['m1', 'm2']);
  });
});
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mock child components from commonApp to keep tests focused and sync-friendly
jest.mock('commonApp/SelectField', () => ({
  __esModule: true,
  default: ({ label, value, onChange, errorMessage }: any) => (
    <div data-testid="SelectField">
      <span>{label}</span>
      <div data-testid="select-value">{value}</div>
      <button onClick={() => onChange('changed-source')}>change-source</button>
      {errorMessage ? <div data-testid="select-error">{errorMessage}</div> : null}
    </div>
  ),
}));

jest.mock('commonApp/MultiSelectField', () => ({
  __esModule: true,
  default: ({ label, value, onChange }: any) => (
    <div data-testid="MultiSelectField">
      <span>{label}</span>
      <div data-testid="multi-value">{(value || []).join(',')}</div>
      <button onClick={() => onChange(['m1', 'm2'])}>change-modules</button>
    </div>
  ),
}));

// Ensure React.lazy resolves the dynamic import during tests without requiring Suspense
jest.spyOn(React, 'lazy').mockImplementation((factory: any) => {
  return (props: any) => {
    const [C, setC] = React.useState<any>(null);
    React.useEffect(() => {
      let mounted = true;
      Promise.resolve(factory()).then((m: any) => {
        if (mounted) setC(() => m.default);
      });
      return () => {
        mounted = false;
      };
    }, []);
    if (C) return React.createElement(C, props);
    return null;
  };
});

import DuplicatePermissionFormFields from '../../../src/components/shared/DuplicatePermissionFormFields';

describe('DuplicatePermissionFormFields', () => {
  const baseProps = {
    sourceLabel: 'Source Role',
    sourceValue: 'initial-source',
    sourceOptions: ['a', 'b'],
    sourcePlaceholder: 'select source',
    targetLabel: 'Target Role',
    targetValue: 'target-val',
    targetPlaceholder: 'target',
    modulesLabel: 'Modules',
    modulesValue: [] as string[],
    modulesOptions: ['m1', 'm2'],
    modulesPlaceholder: 'select modules',
    onSourceChange: jest.fn(),
    onModulesChange: jest.fn(),
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('calls onSourceChange and onSourceErrorClear when provided, shows error message', async () => {
    const onSourceErrorClear = jest.fn();
    const onSourceChange = jest.fn();

    render(
      <React.Suspense fallback="loading">
        <DuplicatePermissionFormFields
          {...baseProps}
          sourceError="Some error"
          onSourceChange={onSourceChange}
          onSourceErrorClear={onSourceErrorClear}
        />
      </React.Suspense>
    );

    // Wait for lazy loaded UI and then assert SelectField label and error
    await waitFor(() => expect(screen.getByText('Source Role')).toBeInTheDocument());
    expect(screen.getByTestId('select-error')).toHaveTextContent('Some error');

    // Trigger change on SelectField; should call both handlers
    fireEvent.click(screen.getByText('change-source'));
    expect(onSourceChange).toHaveBeenCalledWith('changed-source');
    expect(onSourceErrorClear).toHaveBeenCalled();

    // ConditionalField is lazy-loaded; its presence is implementation-specific in tests.
  });

  test('works without onSourceErrorClear and handles modules change', async () => {
    const onSourceChange = jest.fn();
    const onModulesChange = jest.fn();

    render(
      <React.Suspense fallback="loading">
        <DuplicatePermissionFormFields
          {...baseProps}
          onSourceChange={onSourceChange}
          onModulesChange={onModulesChange}
        />
      </React.Suspense>
    );

    // SelectField initial value present
    expect(screen.getByTestId('select-value')).toHaveTextContent('initial-source');

    // Changing source still calls onSourceChange even without onSourceErrorClear
    fireEvent.click(screen.getByText('change-source'));
    expect(onSourceChange).toHaveBeenCalledWith('changed-source');

    // MultiSelectField change triggers onModulesChange with array payload
    fireEvent.click(screen.getByText('change-modules'));
    expect(onModulesChange).toHaveBeenCalledWith(['m1', 'm2']);
  });
});
