import React from 'react';
import { render, cleanup } from '@testing-library/react';

// Mock the AgGridShell so we can capture the getRowHeight prop
const capturedProps: any = {};
jest.mock('../../../src/components/common/browserLazyImports', () => ({
  AgGridShell: (props: any) => {
    // capture props for assertions
    Object.assign(capturedProps, props);
    return React.createElement('div', { 'data-testid': 'ag-grid-mock' });
  },
}));

import { PropertiesGridContainer } from '../../../src/components/ProcessGroupBox/PropertiesGridContainer';

afterEach(() => {
  cleanup();
  // restore any mocked document.createElement between tests
  jest.restoreAllMocks();
  // remove any leftover measurement elements
  Array.from(document.body.children).forEach((c) => {
    const el = c as HTMLElement;
    if (el.style && el.style.fontFamily && el.style.fontFamily.indexOf('Inter Tight') !== -1) {
      try {
        document.body.removeChild(el);
      } catch (e) {
        // Log removal failure so it's visible during test runs and intentional
        // eslint-disable-next-line no-console
        console.warn('Failed to remove leftover measurement element in afterEach:', e);
      }
    }
  });
});

describe('PropertiesGridContainer getRowHeight and measurement lifecycle', () => {
  test('computes a row height >= 80 using columnApi widths and text', () => {
    // Provide a state with propertiesGridRef.columnApi that returns actual widths
    const state: any = {
      propertiesGridRef: {
        current: {
          columnApi: {
            getColumn: (field: string) => ({
              getActualWidth: () => (field === 'property' ? 200 : 120),
            }),
          },
        },
      },
    };

    render(
      <PropertiesGridContainer
        state={state}
        propertiesRowData={[]}
        propertiesColumnDefs={[]}
        propertiesDefaultColDef={{}}
        propertiesGridOptions={{}}
      />,
    );

    expect(capturedProps.getRowHeight).toBeInstanceOf(Function);

    // Call with longer text to ensure measured height grows
    const height = capturedProps.getRowHeight({ data: { property: 'This is a rather long property text used for sizing', value: 'Value text with some length' } });
    expect(typeof height).toBe('number');
    expect(height).toBeGreaterThanOrEqual(80);
  });

  test('uses fallback widths when columnApi is absent', () => {
    const state: any = { propertiesGridRef: { current: {} } };
    render(
      <PropertiesGridContainer
        state={state}
        propertiesRowData={[]}
        propertiesColumnDefs={[]}
        propertiesDefaultColDef={{}}
        propertiesGridOptions={{}}
      />,
    );

    const height = capturedProps.getRowHeight({ data: { property: 'short', value: 'v' } });
    expect(typeof height).toBe('number');
    expect(height).toBeGreaterThanOrEqual(80);
  });

  test('returns 32 when measurement creation throws', () => {
    const state: any = { propertiesGridRef: { current: {} } };
    render(
      <PropertiesGridContainer
        state={state}
        propertiesRowData={[]}
        propertiesColumnDefs={[]}
        propertiesDefaultColDef={{}}
        propertiesGridOptions={{}}
      />,
    );

    // Now mock document.createElement to throw only when getRowHeight runs
    const spy = jest.spyOn(document, 'createElement').mockImplementation(() => {
      throw new Error('create failed');
    });

    const height = capturedProps.getRowHeight({ data: { property: 'x', value: 'y' } });
    expect(height).toBe(32);
    spy.mockRestore();
  });

  test('measurement element appended and removed on unmount', () => {
    // Spy and wrap createElement so we can simulate realistic scrollHeight
    const origCreate = document.createElement.bind(document);
    jest.spyOn(document, 'createElement').mockImplementation((tagName: any) => {
      const el: any = origCreate(tagName);
      let inner = '';
      Object.defineProperty(el, 'innerText', {
        get() {
          return inner;
        },
        set(v) {
          inner = String(v);
          // compute a mock scrollHeight based on text length and width
          const widthPx = parseInt(el.style.width || '100', 10) || 100;
          const charsPerLine = Math.max(1, Math.floor(widthPx / 7));
          const lines = Math.max(1, Math.ceil(inner.length / charsPerLine));
          const height = lines * 16 + 8; // approx line height + padding
          Object.defineProperty(el, 'scrollHeight', { value: height, configurable: true });
        },
        configurable: true,
      });
      return el;
    });

    const state: any = { propertiesGridRef: { current: {} } };
    const { unmount } = render(
      <PropertiesGridContainer
        state={state}
        propertiesRowData={[]}
        propertiesColumnDefs={[]}
        propertiesDefaultColDef={{}}
        propertiesGridOptions={{}}
      />,
    );

    // Trigger creation of measure element via getRowHeight
    const h = capturedProps.getRowHeight({ data: { property: 'abc def ghi', value: 'something' } });
    expect(h).toBeGreaterThanOrEqual(80);

    // Find the appended measurement element by matching its fontFamily
    const found = Array.from(document.body.children).find((c) => {
      const el = c as HTMLElement;
      return el.style && el.style.fontFamily && el.style.fontFamily.indexOf('Inter Tight') !== -1;
    });
    expect(found).toBeTruthy();

    // unmount should remove measurement element
    unmount();
    const after = Array.from(document.body.children).find((c) => {
      const el = c as HTMLElement;
      return el.style && el.style.fontFamily && el.style.fontFamily.indexOf('Inter Tight') !== -1;
    });
    expect(after).toBeUndefined();
  });
});
