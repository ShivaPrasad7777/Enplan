/**
 * @jest-environment jsdom
 */

import React from 'react';
import { render, fireEvent, act, screen } from '@testing-library/react';

// Mock react-redux hooks used by the component to avoid wrapping in Provider
jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
  useSelector: (fn: any) => fn({ users: { users: [] } }),
}));

// Keep tests self-contained and mock heavy external dependencies
jest.mock('commonApp/Panel', () => ({
  /**
   * Tests for BulkUploadPanel have been consolidated into
   * tests/components/bulkUpload/BulkUploadPanel.coverage-boost.test.tsx
   * to keep coverage-focused assertions in a single file.
   */

  test.skip('consolidated tests live in tests/components/bulkUpload/BulkUploadPanel.coverage-boost.test.tsx', () => {});
        <button data-testid="panel-reset" onClick={onReset}>Cancel</button>
