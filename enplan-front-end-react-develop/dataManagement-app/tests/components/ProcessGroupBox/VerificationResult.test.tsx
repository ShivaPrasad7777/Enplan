import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { VerificationResult } from '../../../../dataManagement-app/src/components/ProcessGroupBox/VerificationResult';

describe('VerificationResult', () => {
  it('shows success message when verification completed without errors', () => {
    const state: any = {
      isVerifying: false,
      verificationResult: {
        explanations: [],
      },
    };

    render(<VerificationResult state={state} />);

    expect(screen.getByText(/Verification completed successfully/i)).toBeInTheDocument();
    expect(screen.getByText(/No validation errors found/i)).toBeInTheDocument();
  });

  it('shows error message when verificationResult.error is present', () => {
    const state: any = {
      isVerifying: false,
      verificationResult: {
        error: 'Something went wrong',
      },
    };

    render(<VerificationResult state={state} />);

    expect(screen.getByText(/Error:/i)).toBeInTheDocument();
    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
  });
});

describe('VerificationResult', () => {
  test('shows verifying state when isVerifying is true', () => {
    render(<VerificationResult state={{ isVerifying: true } as any} />);
    expect(screen.getByText(/Verifying.../i)).toBeInTheDocument();
  });

  test('shows prompt when no verificationResult present', () => {
    render(<VerificationResult state={{ isVerifying: false, verificationResult: undefined } as any} />);
    expect(screen.getByText(/button to verify this component\./i)).toBeInTheDocument();
  });

  test('shows error when verificationResult.error is present', () => {
    render(
      <VerificationResult
        state={{ isVerifying: false, verificationResult: { error: 'boom' } } as any}
      />
    );
    expect(screen.getByText(/Error: boom/i)).toBeInTheDocument();
  });

  test('renders explanations when provided', () => {
    const explanations = ['First issue', 'Second issue'];
    render(
      <VerificationResult
        state={{ isVerifying: false, verificationResult: { explanations } } as any}
      />
    );
    // header appears for each explanation block
    expect(screen.getAllByText(/Perform Validation/i).length).toBe(explanations.length);
    // each explanation text
    explanations.forEach((e) => expect(screen.getByText(e)).toBeInTheDocument());
  });

  test('renders failures when results include failed outcomes', () => {
    const results = [
      { outcome: 'FAILED', verificationStepName: 'Step A', explanation: 'Failure explanation A' },
      { outcome: 'PASSED', verificationStepName: 'Step B', explanation: 'All good' }
    ];

    render(
      <VerificationResult state={{ isVerifying: false, verificationResult: { results } } as any} />
    );

    // Failure step and explanation should be rendered
    expect(screen.getByText('Step A')).toBeInTheDocument();
    expect(screen.getByText('Failure explanation A')).toBeInTheDocument();
  });

  test('shows component validation passed when results contain no failures', () => {
    const results = [
      { outcome: 'PASSED', verificationStepName: 'Step X' },
      { status: 'OK', verificationStepName: 'Step Y' }
    ];

    render(
      <VerificationResult state={{ isVerifying: false, verificationResult: { results } } as any} />
    );

    expect(screen.getByText(/Component Validation passed/i)).toBeInTheDocument();
  });

  test('shows success when verificationResult exists without errors or explanations', () => {
    render(
      <VerificationResult state={{ isVerifying: false, verificationResult: {} } as any} />
    );
    expect(screen.getByText(/Verification completed successfully/i)).toBeInTheDocument();
    expect(screen.getByText(/No validation errors found/i)).toBeInTheDocument();
  });

  test('uses request.results fallback and renders failures with JSON.stringify fallback', () => {
    const results = [
      { outcome: 'failed', foo: 'bar' },
    ];

    render(
      <VerificationResult
        state={{ isVerifying: false, verificationResult: { request: { results } } } as any}
      />
    );

    // Missing verificationStepName should render the default header
    expect(screen.getByText(/Perform Validation/i)).toBeInTheDocument();
    // Explanation falls back to JSON.stringify(item)
    expect(screen.getByText(/"foo":"bar"/i)).toBeInTheDocument();
  });

  test('failure item uses message when explanation missing', () => {
    const results = [
      { outcome: 'FAILED', message: 'Detailed failure message' },
    ];

    render(
      <VerificationResult
        state={{ isVerifying: false, verificationResult: { results } } as any}
      />
    );

    expect(screen.getByText(/Detailed failure message/i)).toBeInTheDocument();
  });

  test('renders multiple failures to exercise map padding and key fallback', () => {
    const results = [
      { outcome: 'FAILED', verificationStepName: 'Step One', explanation: 'First fail' },
      { outcome: 'FAILED', step: 'step-two', explanation: 'Second fail' },
    ];

    render(
      <VerificationResult state={{ isVerifying: false, verificationResult: { results } } as any} />
    );

    expect(screen.getByText('Step One')).toBeInTheDocument();
    // second item lacks verificationStepName so should render 'Perform Validation'
    expect(screen.getAllByText(/Perform Validation|Step One/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('First fail')).toBeInTheDocument();
    expect(screen.getByText('Second fail')).toBeInTheDocument();
  });

  test('renders multiple explanations to exercise explanations padding branch', () => {
    const explanations = ['Expl A', 'Expl B', 'Expl C'];
    render(
      <VerificationResult
        state={{ isVerifying: false, verificationResult: { explanations } } as any}
      />
    );

    explanations.forEach((e) => expect(screen.getByText(e)).toBeInTheDocument());
  });
});
