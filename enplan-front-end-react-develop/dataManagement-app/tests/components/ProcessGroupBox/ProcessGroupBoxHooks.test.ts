import { renderHook, act } from '@testing-library/react';
import { useProcessGroupBoxState, usePropertiesGridData } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxHooks';

describe('ProcessGroupBoxHooks', () => {
  describe('useProcessGroupBoxState', () => {
    it('should initialize with default state', () => {
      const { result } = renderHook(() => useProcessGroupBoxState('Test Component'));

      expect(result.current.anchorEl).toBeNull();
      expect(result.current.showConfigurationSlider).toBe(false);
      expect(result.current.configTabValue).toBe(0);
      expect(result.current.showDeleteWarning).toBe(false);
    });

    it('should update anchorEl', () => {
      const { result } = renderHook(() => useProcessGroupBoxState('Test Component'));
      const element = document.createElement('div');

      act(() => {
        result.current.setAnchorEl(element);
      });

      expect(result.current.anchorEl).toBe(element);
    });

    it('should update showConfigurationSlider', () => {
      const { result } = renderHook(() => useProcessGroupBoxState('Test Component'));

      act(() => {
        result.current.setShowConfigurationSlider(true);
      });

      expect(result.current.showConfigurationSlider).toBe(true);
    });

    it('should update configTabValue', () => {
      const { result } = renderHook(() => useProcessGroupBoxState('Test Component'));

      act(() => {
        result.current.setConfigTabValue(2);
      });

      expect(result.current.configTabValue).toBe(2);
    });

    it('should update showDeleteWarning', () => {
      const { result } = renderHook(() => useProcessGroupBoxState('Test Component'));

      act(() => {
        result.current.setShowDeleteWarning(true);
      });

      expect(result.current.showDeleteWarning).toBe(true);
    });
  });

  describe('usePropertiesGridData', () => {
    it('should convert properties to row data', () => {
      const properties = {
        'property1': 'value1',
        'property2': 'value2',
      };

      const { result } = renderHook(() => usePropertiesGridData(properties));

      expect(result.current).toHaveLength(2);
      expect(result.current[0]).toEqual({
        id: 0,
        property: 'property1',
        value: 'value1',
        propertyName: 'property1',
      });
      expect(result.current[1]).toEqual({
        id: 1,
        property: 'property2',
        value: 'value2',
        propertyName: 'property2',
      });
    });

    it('should handle empty properties', () => {
      const { result } = renderHook(() => usePropertiesGridData({}));

      expect(result.current).toEqual([]);
    });

    it('should handle empty string values', () => {
      const properties = {
        'property1': '',
        'property2': 'value2',
      };

      const { result } = renderHook(() => usePropertiesGridData(properties));

      expect(result.current[0].value).toBe('');
      expect(result.current[1].value).toBe('value2');
    });

    it('should update when properties change', () => {
      const { result, rerender } = renderHook(
        ({ props }) => usePropertiesGridData(props),
        {
          initialProps: { props: { prop1: 'value1' } },
        }
      );

      expect(result.current).toHaveLength(1);

      rerender({ props: { prop1: 'value1', prop2: 'value2' } });

      expect(result.current).toHaveLength(2);
    });
  });
});

