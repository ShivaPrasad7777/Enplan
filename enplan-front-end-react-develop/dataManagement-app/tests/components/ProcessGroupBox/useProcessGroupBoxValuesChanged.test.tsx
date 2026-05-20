import React from 'react';
import { render } from '@testing-library/react';
import { useProcessGroupBoxValuesChanged } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxValuesChanged';

// Mock the helper functions
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxComplexityHelpers', () => ({
  checkProcessorValuesChanged: jest.fn(() => false),
  checkProcessGroupValuesChanged: jest.fn(() => false),
  checkProcessorSpecificValuesChanged: jest.fn(() => false),
  checkPropertiesChanged: jest.fn(() => false),
}));

import {
  checkProcessorValuesChanged,
  checkProcessGroupValuesChanged,
  checkProcessorSpecificValuesChanged,
  checkPropertiesChanged,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxComplexityHelpers';

describe('useProcessGroupBoxValuesChanged', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('when no initialValues and isProcessor true calls checkProcessorValuesChanged', () => {
    (checkProcessorValuesChanged as jest.Mock).mockReturnValue(true);
    const Test = () => {
      const val = useProcessGroupBoxValuesChanged({
        initialValues: undefined,
        isProcessor: true,
        configName: '',
        name: 'n',
        schedulingStrategy: '',
        concurrentTasks: '',
        runSchedule: '',
        execution: '',
        successTerminate: false,
        successRetry: false,
        bulletinLevel: '',
        properties: {},
        comments: '',
        parameterContext: '',
        applyRecursively: false,
        executionEngine: '',
        flowFileConcurrency: '',
        defaultFlowFileExpiration: '',
        defaultBackPressureObjectThreshold: '',
      });
      return <div data-testid="out">{String(val)}</div>;
    };

    const { getByTestId } = render(<Test />);
    expect(checkProcessorValuesChanged).toHaveBeenCalled();
    expect(getByTestId('out').textContent).toBe('true');
  });

  test('when no initialValues and isProcessor false returns false and does not call processor check', () => {
    const Test2 = () => {
      const val = useProcessGroupBoxValuesChanged({
        initialValues: undefined,
        isProcessor: false,
        configName: '',
        name: '',
        schedulingStrategy: '',
        concurrentTasks: '',
        runSchedule: '',
        execution: '',
        successTerminate: false,
        successRetry: false,
        bulletinLevel: '',
        properties: {},
        comments: '',
        parameterContext: '',
        applyRecursively: false,
        executionEngine: '',
        flowFileConcurrency: '',
        defaultFlowFileExpiration: '',
        defaultBackPressureObjectThreshold: '',
      });
      return <div data-testid="out2">{String(val)}</div>;
    };

    const { getByTestId } = render(<Test2 />);
    expect(checkProcessorValuesChanged).not.toHaveBeenCalled();
    expect(getByTestId('out2').textContent).toBe('false');
  });

  test('when initialValues present and process group changed returns true', () => {
    (checkProcessGroupValuesChanged as jest.Mock).mockReturnValue(true);
    const Test3 = () => {
      const val = useProcessGroupBoxValuesChanged({
        initialValues: { some: 'val' },
        isProcessor: false,
        configName: '',
        name: '',
        schedulingStrategy: '',
        concurrentTasks: '',
        runSchedule: '',
        execution: '',
        successTerminate: false,
        successRetry: false,
        bulletinLevel: '',
        properties: {},
        comments: '',
        parameterContext: '',
        applyRecursively: false,
        executionEngine: '',
        flowFileConcurrency: '',
        defaultFlowFileExpiration: '',
        defaultBackPressureObjectThreshold: '',
      });
      return <div data-testid="out3">{String(val)}</div>;
    };

    const { getByTestId } = render(<Test3 />);
    expect(checkProcessGroupValuesChanged).toHaveBeenCalled();
    expect(getByTestId('out3').textContent).toBe('true');
  });

  test('when initialValues present and isProcessor true checks processor-specific and properties', () => {
    (checkProcessGroupValuesChanged as jest.Mock).mockReturnValue(false);
    (checkProcessorSpecificValuesChanged as jest.Mock).mockReturnValue(true);
    (checkPropertiesChanged as jest.Mock).mockReturnValue(false);

    const Test4 = () => {
      const val = useProcessGroupBoxValuesChanged({
        initialValues: { properties: {} },
        isProcessor: true,
        configName: '',
        name: '',
        schedulingStrategy: '',
        concurrentTasks: '',
        runSchedule: '',
        execution: '',
        successTerminate: false,
        successRetry: false,
        bulletinLevel: '',
        properties: {},
        comments: '',
        parameterContext: '',
        applyRecursively: false,
        executionEngine: '',
        flowFileConcurrency: '',
        defaultFlowFileExpiration: '',
        defaultBackPressureObjectThreshold: '',
      });
      return <div data-testid="out4">{String(val)}</div>;
    };

    const { getByTestId } = render(<Test4 />);
    expect(checkProcessorSpecificValuesChanged).toHaveBeenCalled();
    expect(checkPropertiesChanged).toHaveBeenCalled();
    expect(getByTestId('out4').textContent).toBe('true');
  });
});
