import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock react-router `useParams` before importing the component under test
const mockUseParams = jest.fn();
jest.mock('react-router-dom', () => ({
  ...(jest.requireActual('react-router-dom') as any),
  useParams: () => mockUseParams(),
}));

// Mock the AddNewMaster module so we can inspect props passed by DuplicateMaster
jest.mock('../../src/pages/master/AddNewMaster', () => ({
  __esModule: true,
  default: ({ editId, duplicateMode }: any) => (
    <div data-testid="addnew" data-editid={editId ?? ''} data-dup={duplicateMode ? '1' : '0'}>
      AddNewMock
    </div>
  ),
}));

// Import after mocks
import DuplicateMaster from '../../src/pages/master/DuplicateMaster';

beforeEach(() => {
  jest.clearAllMocks();
});

test('passes id route param to AddNewMaster and sets duplicateMode', async () => {
  mockUseParams.mockReturnValue({ id: 'dup-123' });
  render(<DuplicateMaster />);
  const el = await screen.findByTestId('addnew');
  expect(el).toBeInTheDocument();
  expect(el.getAttribute('data-editid')).toBe('dup-123');
  expect(el.getAttribute('data-dup')).toBe('1');
});

test('when no id param provided, editId is empty string and duplicateMode true', async () => {
  mockUseParams.mockReturnValue({});
  render(<DuplicateMaster />);
  const el = await screen.findByTestId('addnew');
  expect(el).toBeInTheDocument();
  expect(el.getAttribute('data-editid')).toBe('');
  expect(el.getAttribute('data-dup')).toBe('1');
});
