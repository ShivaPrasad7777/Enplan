import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import FormHeaderBase from '../../../../common-app/src/components/layout/FormHeaderBase';

describe('FormHeaderBase component', () => {
  test('renders title and children and calls back button when present', () => {
    const onBack = jest.fn();
    render(
      <FormHeaderBase title="My Title" showBackButton onBack={onBack}>
        <div data-testid="child">Tabs</div>
      </FormHeaderBase>
    );

    // Title and child present
    expect(screen.getByText('My Title')).toBeInTheDocument();
    expect(screen.getByTestId('child')).toHaveTextContent('Tabs');

    // Back button should be rendered and clickable
    const backButton = screen.getByRole('button');
    fireEvent.click(backButton);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  test('does not render back button when onBack not provided', () => {
    render(<FormHeaderBase title="No Back" showBackButton />);
    // No buttons (back) should be present
    expect(screen.queryByRole('button')).toBeNull();
  });

  test('displays status message when provided', () => {
    render(<FormHeaderBase title="Status" statusMessage="Saving..." />);
    expect(screen.getByText('Saving...')).toBeInTheDocument();
  });

  test('save button shows loading state and is disabled when loading', () => {
    const onSave = jest.fn();
    render(
      <FormHeaderBase
        title="Save"
        showSaveButton
        onSave={onSave}
        isSaveLoading
      />
    );

    const save = screen.getByRole('button', { name: /Save/ });
    expect(save).toBeDisabled();
    fireEvent.click(save);
    expect(onSave).not.toHaveBeenCalled();
  });

  test('reset button disabled when form not modified, enabled when modified', () => {
    const onReset = jest.fn();
    const { rerender } = render(
      <FormHeaderBase
        title="Reset"
        showResetButton
        onReset={onReset}
        isFormModified={false}
      />
    );

    const resetBtn = screen.getByRole('button', { name: /Reset/ });
    expect(resetBtn).toBeDisabled();
    fireEvent.click(resetBtn);
    expect(onReset).not.toHaveBeenCalled();

    // Rerender with form modified
    rerender(
      <FormHeaderBase
        title="Reset"
        showResetButton
        onReset={onReset}
        isFormModified
      />
    );

    const resetBtnEnabled = screen.getByRole('button', { name: /Reset/ });
    expect(resetBtnEnabled).not.toBeDisabled();
    fireEvent.click(resetBtnEnabled);
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  test('cancel renders icon-only CloseIcon when requested and calls onCancel', () => {
    const onCancel = jest.fn();
    render(
      <FormHeaderBase
        title="Cancel"
        showCancelButton
        onCancel={onCancel}
        showCancelIconOnly
      />
    );

    const closeIcon = screen.getByTestId('close-icon');
    fireEvent.click(closeIcon);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('next button finish variant renders and calls onNext', () => {
    const onNext = jest.fn();
    render(
      <FormHeaderBase
        title="Next"
        showNextButton
        onNext={onNext}
        nextButtonText="Finish"
      />
    );

    const finishBtn = screen.getByRole('button', { name: /Finish/ });
    expect(finishBtn).toBeInTheDocument();
    fireEvent.click(finishBtn);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  test('useSubmitIcon variant for next button uses submit text and respects disabled state', () => {
    const onNext = jest.fn();
    const { rerender } = render(
      <FormHeaderBase
        title="Submit"
        showNextButton
        onNext={onNext}
        useSubmitIcon
        submitButtonText="Submit"
        isNextDisabled
      />
    );

    const submitBtn = screen.getByRole('button', { name: /Submit/ });
    expect(submitBtn).toBeDisabled();
    fireEvent.click(submitBtn);
    expect(onNext).not.toHaveBeenCalled();

    // enable and click
    rerender(
      <FormHeaderBase
        title="Submit"
        showNextButton
        onNext={onNext}
        useSubmitIcon
        submitButtonText="Submit"
      />
    );

    const submitBtnEnabled = screen.getByRole('button', { name: /Submit/ });
    expect(submitBtnEnabled).not.toBeDisabled();
    fireEvent.click(submitBtnEnabled);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  test('edit button rendered and disabled when isEditDisabled', () => {
    const onEdit = jest.fn();
    render(
      <FormHeaderBase
        title="Edit"
        showEditButton
        onEdit={onEdit}
        isEditDisabled
      />
    );

    const editBtn = screen.getByRole('button', { name: /Edit/ });
    expect(editBtn).toBeDisabled();
    fireEvent.click(editBtn);
    expect(onEdit).not.toHaveBeenCalled();
  });
});
