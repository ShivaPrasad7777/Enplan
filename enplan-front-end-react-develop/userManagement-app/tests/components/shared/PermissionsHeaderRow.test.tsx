import React from 'react';
import { render } from '@testing-library/react';

// Mocks for child components so we can assert props forwarded
const mockedSection = jest.fn(() => <div data-testid="section" />);
jest.mock('../../../src/components/shared/PermissionsSectionHeader', () => ({
  __esModule: true,
  default: (props: any) => {
    mockedSection(props);
    return <div data-testid="section" />;
  }
}));

const mockedActions = jest.fn(() => <div data-testid="actions" />);
jest.mock('../../../src/components/shared/PermissionsActionButtons', () => ({
  __esModule: true,
  default: (props: any) => {
    mockedActions(props);
    return <div data-testid="actions" />;
  }
}));

import PermissionsHeaderRow from '../../../src/components/shared/PermissionsHeaderRow';

describe('PermissionsHeaderRow', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders with default props and forwards expected values', () => {
    const { getByTestId } = render(<PermissionsHeaderRow />);

    expect(getByTestId('section')).toBeTruthy();
    expect(getByTestId('actions')).toBeTruthy();

    // PermissionsSectionHeader default call
    expect(mockedSection).toHaveBeenCalledTimes(1);
    expect(mockedSection).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Permissions',
      isReadOnly: false,
      entityType: 'role'
    }));

    // PermissionsActionButtons default call
    expect(mockedActions).toHaveBeenCalledTimes(1);
    expect(mockedActions).toHaveBeenCalledWith(expect.objectContaining({
      isReadOnly: false,
      hasPermissionChanges: false,
      onReset: undefined,
      onDuplicate: undefined,
      showSortButton: false,
      SortIcon: undefined,
      resetApiRef: undefined
    }));
  });

  it('forwards provided props to children', () => {
    const onReset = jest.fn();
    const onDuplicate = jest.fn();
    const SortIcon = () => <svg data-testid="sort-icon" />;
    const ref = React.createRef();

    const { getByTestId } = render(
      <PermissionsHeaderRow
        isReadOnly={true}
        hasPermissionChanges={true}
        onReset={onReset}
        onDuplicate={onDuplicate}
        showSortButton={true}
        SortIcon={SortIcon}
        resetApiRef={ref}
      />
    );

    expect(getByTestId('section')).toBeTruthy();
    expect(getByTestId('actions')).toBeTruthy();

    expect(mockedSection).toHaveBeenCalledWith(expect.objectContaining({ isReadOnly: true }));
    expect(mockedActions).toHaveBeenCalledWith(expect.objectContaining({
      isReadOnly: true,
      hasPermissionChanges: true,
      onReset,
      onDuplicate,
      showSortButton: true,
      SortIcon,
      resetApiRef: ref
    }));
  });

  it('forwards duplicateEnabled=true when provided', () => {
    const { getByTestId } = render(
      <PermissionsHeaderRow duplicateEnabled={true} />
    );

    expect(getByTestId('actions')).toBeTruthy();
    expect(mockedActions).toHaveBeenCalledWith(expect.objectContaining({
      duplicateEnabled: true
    }));
  });

  it('forwards duplicateEnabled=false when provided', () => {
    const { getByTestId } = render(
      <PermissionsHeaderRow duplicateEnabled={false} />
    );

    expect(getByTestId('actions')).toBeTruthy();
    expect(mockedActions).toHaveBeenCalledWith(expect.objectContaining({
      duplicateEnabled: false
    }));
  });

  it('uses default duplicateEnabled=true when not provided', () => {
    const { getByTestId } = render(<PermissionsHeaderRow />);

    expect(getByTestId('actions')).toBeTruthy();
    expect(mockedActions).toHaveBeenCalledWith(expect.objectContaining({
      duplicateEnabled: true
    }));
  });

  it('forwards all props including duplicateEnabled together', () => {
    const onReset = jest.fn();
    const onDuplicate = jest.fn();
    const SortIcon = () => <svg />;
    const ref = React.createRef();

    render(
      <PermissionsHeaderRow
        isReadOnly={false}
        hasPermissionChanges={true}
        onReset={onReset}
        onDuplicate={onDuplicate}
        duplicateEnabled={false}
        showSortButton={true}
        SortIcon={SortIcon}
        resetApiRef={ref}
      />
    );

    expect(mockedActions).toHaveBeenCalledWith(expect.objectContaining({
      isReadOnly: false,
      hasPermissionChanges: true,
      onReset,
      onDuplicate,
      duplicateEnabled: false,
      showSortButton: true,
      SortIcon,
      resetApiRef: ref
    }));
  });
});
