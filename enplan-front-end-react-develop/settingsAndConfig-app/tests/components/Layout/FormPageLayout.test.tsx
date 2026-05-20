import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock the lazy-loaded common components used by FormPageLayout
jest.mock('commonApp/FormHeader', () => (props: any) => {
  // a simple mock that mirrors the real mock in the repo which
  // provides data-testid="form-header" and renders title/button
  return (
    <div data-testid="form-header" data-is-form-modified={!!props.isFormModified} data-is-save-loading={!!props.isSaveLoading} data-is-next-disabled={!!props.isNextDisabled}>
      <h2>{props.title}</h2>
      {props.showBackButton && <button data-testid="back-button">Back</button>}
      {props.showSaveButton && (
        <button data-testid="save-button" disabled={props.isSaveDisabled}>Save</button>
      )}
    </div>
  );
});

jest.mock('commonApp/NotificationAlert', () => (props: any) => {
  return (
    <div data-testid="test-lazy-component" role="switch" aria-checked={props.open} variant={props.variant} message={props.message} title={props.title}>
      Test Lazy Component
    </div>
  );
});

// Now import the component under test
import FormPageLayout from '../../../../settingsAndConfig-app/src/components/layout/FormPageLayout';

describe('FormPageLayout', () => {
  const ORIGINAL_LOCATION = window.location;

  beforeEach(() => {
    // reset to default non-admin path
    delete (window as any).location;
    (window as any).location = { pathname: '/some/other/path' };
  });

  afterEach(() => {
    // restore original location object
    (window as any).location = ORIGINAL_LOCATION;
    jest.clearAllMocks();
  });

  test('renders children and passes props to FormHeader (non-admin path)', () => {
    const onBack = jest.fn();
    const onSave = jest.fn();

    render(
      <FormPageLayout title="Test Title" onBack={onBack} onSave={onSave} isFormModified={false} isSaveLoading={false} isSaveDisabled={true} isNextDisabled={false}>
        <div data-testid="child">child-content</div>
      </FormPageLayout>
    );

    // children should be rendered
    expect(screen.getByTestId('child')).toHaveTextContent('child-content');

    // FormHeader mock should render the title and the save button state
    const header = screen.getByTestId('form-header');
    expect(header).toHaveTextContent('Test Title');
    const saveBtn = within(header).getByTestId('save-button');
    expect(saveBtn).toBeDisabled();
  });

  test('applies admin specific classes and styles when path includes admin/settings-and-config', () => {
    delete (window as any).location;
    (window as any).location = { pathname: '/admin/settings-and-config/some-place' };

    render(
      <FormPageLayout title="Admin Title">
        <div data-testid="child-admin">admin-child</div>
      </FormPageLayout>
    );

    // container root element has class form-page-layout
    const root = document.querySelector('.form-page-layout');
    expect(root).toBeInTheDocument();

    // when admin path, the scrollable area should have class form-page-scrollable
    const scrollable = document.querySelector('.form-page-scrollable');
    expect(scrollable).toBeInTheDocument();

    // NotificationAlert mock should be rendered inside Suspense fallback
    expect(screen.getByTestId('test-lazy-component')).toBeInTheDocument();
  });

  test('casts isFormModified truthy values to boolean true', () => {
    render(
      <FormPageLayout title="Modified" isFormModified={1 as any} isSaveLoading={true} isSaveDisabled={false} isNextDisabled={true}>
        <div />
      </FormPageLayout>
    );

    const header = screen.getByTestId('form-header');
    expect(header).toHaveTextContent('Modified');
    expect(header.getAttribute('data-is-form-modified')).toBe('true');
    expect(header.getAttribute('data-is-save-loading')).toBe('true');
    expect(header.getAttribute('data-is-next-disabled')).toBe('true');
  });
});
