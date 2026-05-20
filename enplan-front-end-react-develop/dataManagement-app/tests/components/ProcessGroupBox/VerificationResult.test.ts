import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Lightweight VerificationResult tests: assert rendering of success and failure messages
import { VerificationResult } from '../../../src/components/ProcessGroupBox/VerificationResult';

describe('VerificationResult', () => {
  it('shows success message when verificationResult indicates success', () => {
    const state: any = { verificationResult: { request: { status: 'SUCCESS', details: 'All good' } } };
    render(<VerificationResult state={state} />);
    expect(screen.getByText(/All good/i)).toBeInTheDocument();
  });

  it('shows failure message when verificationResult indicates failure', () => {
    const state: any = { verificationResult: { request: { status: 'FAILURE', details: 'Missing config' } } };
    render(<VerificationResult state={state} />);
    expect(screen.getByText(/Missing config/i)).toBeInTheDocument();
  });
});
