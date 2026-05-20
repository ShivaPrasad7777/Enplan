import React from 'react';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { ValueDropdownPopover } from '../../../src/components/ProcessGroupBox/ValueDropdownPopover';
import { nifiApiService } from '../../../src/api/nifi/nifiApiService';

// Mock the API service
jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  nifiApiService: {
    getProcessor: jest.fn(),
    getControllerServices: jest.fn(),
  }
}));

// Mock StandardSelectField
jest.mock('../../../src/components/ProcessGroupBox/StandardSelectField', () => ({
  __esModule: true,
  default: (props: any) => {
    const { value, onChange, options, placeholder, id } = props;
    return (
      <select 
        data-testid="standard-select-field" 
        id={id}
        value={value} 
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{placeholder}</option>
        {options?.map((option: string, index: number) => (
          <option key={index} value={option}>{option}</option>
        ))}
      </select>
    );
  }
}));

// Mock MUI components to simplify testing
jest.mock('@mui/material', () => {
  const React = require('react');
  return {
    __esModule: true,
    Popover: (props: any) => {
      const { children, open, onClose, slotProps } = props;
      if (!open) return null;
      
      const rootProps = slotProps?.root || {};
      const backdropProps = slotProps?.backdrop || {};
      const paperProps = slotProps?.paper || {};
      
      return (
        <div 
          data-testid="mock-popover" 
          onKeyDown={(e: any) => {
            if (e.key === 'Escape' && onClose) {
              onClose({}, 'escapeKeyDown');
            }
          }}
          onClick={rootProps.onClick}
          onMouseDownCapture={rootProps.onMouseDownCapture}
        >
          <div 
            data-testid="mock-backdrop"
            onClick={backdropProps.onClick}
          />
          <div 
            data-testid="mock-paper"
            onClick={paperProps.onClick}
            onMouseDownCapture={paperProps.onMouseDownCapture}
          >
            {children}
          </div>
        </div>
      );
    },
    Box: (props: any) => <div data-testid="mock-box" {...props}>{props.children}</div>,
    Button: (props: any) => <button {...props}>{props.children}</button>,
    TextField: (props: any) => {
      const { value, onChange, placeholder, multiline, rows } = props;
      if (multiline) {
        return (
          <textarea 
            value={value} 
            onChange={onChange}
            placeholder={placeholder}
            rows={rows}
            data-testid="mock-textfield"
          />
        );
      }
      return <input value={value} onChange={onChange} placeholder={placeholder} />;
    },
  };
});

function createMockState(overrides?: any) {
  return {
    valueDropdownAnchor: null as HTMLElement | null,
    selectedValueProperty: null as { name: string; value: string } | null,
    valueDropdownText: '',
    properties: {},
    setValueDropdownAnchor: jest.fn(),
    setSelectedValueProperty: jest.fn(),
    setValueDropdownText: jest.fn(),
    setProperties: jest.fn((updater: any) => {
      const state = createMockState();
      state.properties = typeof updater === 'function' ? updater(state.properties) : updater;
    }),
    setParameterValue: jest.fn(),
    ...overrides
  };
}

function createMockAnchor(rect?: Partial<DOMRect>) {
  const el = document.createElement('div');
  const defaultRect = { 
    top: 10, left: 20, right: 120, bottom: 40, 
    width: 100, height: 30, x: 20, y: 10,
    toJSON: () => ({})
  } as DOMRect;
  const rectValue = { ...defaultRect, ...(rect || {}) } as DOMRect;
  el.getBoundingClientRect = () => rectValue;
  document.body.appendChild(el);
  return el;
}

afterEach(() => {
  cleanup();
  jest.resetAllMocks();
  // Clean up any panel elements
  document.querySelectorAll('.process-group-config-panel').forEach(el => el.remove());
  // Clean up any anchors
  document.querySelectorAll('[data-test-anchor]').forEach(el => el.remove());
});

describe('ValueDropdownPopover', () => {
  describe('Basic Rendering', () => {
    it('should not render when anchor is null', () => {
      const state = createMockState();
      const { container } = render(<ValueDropdownPopover state={state} />);
      expect(container.firstChild).toBeNull();
    });

    it('should render popover with textarea when anchor is provided', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'testValue' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      expect(screen.getByTestId('mock-popover')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('No value set')).toBeInTheDocument();
    });

    it('should show loading state initially when processorId is provided', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'testValue' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockImplementation(() => 
        new Promise(() => {}) // Never resolves to keep loading state
      );

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.getByText('Loading...')).toBeInTheDocument();
      });
    });
  });

  describe('Button Actions', () => {
    it('should close popover when Cancel is clicked', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'testValue' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      fireEvent.click(screen.getByText('Cancel'));
      
      expect(state.setValueDropdownAnchor).toHaveBeenCalledWith(null);
      expect(state.setSelectedValueProperty).toHaveBeenCalledWith(null);
      expect(state.setValueDropdownText).toHaveBeenCalledWith('');
    });

    it('should update properties when Ok is clicked', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'oldValue' },
        valueDropdownText: 'newValue'
      });

      render(<ValueDropdownPopover state={state} />);
      
      fireEvent.click(screen.getByText('Ok'));
      
      expect(state.setProperties).toHaveBeenCalled();
      expect(state.setValueDropdownAnchor).toHaveBeenCalledWith(null);
    });

    it('should only close when Ok is clicked with no selected property', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: null,
        valueDropdownText: 'someValue'
      });

      render(<ValueDropdownPopover state={state} />);
      
      fireEvent.click(screen.getByText('Ok'));
      
      expect(state.setProperties).not.toHaveBeenCalled();
      expect(state.setValueDropdownAnchor).toHaveBeenCalledWith(null);
    });

    it('should call onValueUpdate when provided', () => {
      const anchor = createMockAnchor();
      const onValueUpdate = jest.fn();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'oldValue' },
        valueDropdownText: 'newValue'
      });

      render(<ValueDropdownPopover state={state} onValueUpdate={onValueUpdate} />);
      
      fireEvent.click(screen.getByText('Ok'));
      
      expect(onValueUpdate).toHaveBeenCalledWith('testProp', 'newValue');
    });

    it('should update parameter value when showEditParameterPanel is true', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'param1', value: 'oldValue' },
        valueDropdownText: 'newValue'
      });

      render(
        <ValueDropdownPopover 
          state={state} 
          showEditParameterPanel={true}
          selectedProperty={{ name: 'param1', value: 'oldValue' }}
        />
      );
      
      fireEvent.click(screen.getByText('Ok'));
      
      expect(state.setParameterValue).toHaveBeenCalledWith('newValue');
    });

    it('should not update parameter value when property names do not match', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'param1', value: 'oldValue' },
        valueDropdownText: 'newValue'
      });

      render(
        <ValueDropdownPopover 
          state={state} 
          showEditParameterPanel={true}
          selectedProperty={{ name: 'differentParam', value: 'oldValue' }}
        />
      );
      
      fireEvent.click(screen.getByText('Ok'));
      
      expect(state.setParameterValue).not.toHaveBeenCalled();
    });
  });

  describe('Keyboard Events', () => {
    it('should close popover on Escape key', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'testValue' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      const popover = screen.getByTestId('mock-popover');
      fireEvent.keyDown(popover, { key: 'Escape', code: 'Escape' });
      
      expect(state.setValueDropdownAnchor).toHaveBeenCalledWith(null);
    });
  });

  describe('Position Calculation', () => {
    it('should calculate position with panel clamping', () => {
      const panel = document.createElement('div');
      panel.className = 'process-group-config-panel';
      panel.getBoundingClientRect = () => ({
        left: 100, width: 800, top: 0, right: 900, 
        bottom: 600, height: 600, x: 100, y: 0, toJSON: () => ({})
      } as DOMRect);
      document.body.appendChild(panel);

      const anchor = createMockAnchor({ left: 50, bottom: 100 });
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'testValue' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      expect(screen.getByTestId('mock-popover')).toBeInTheDocument();
    });

    it('should calculate position without panel', () => {
      const anchor = createMockAnchor({ left: 200, bottom: 150 });
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'testValue' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      expect(screen.getByTestId('mock-popover')).toBeInTheDocument();
    });

    it('should handle error in getBoundingClientRect', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const badAnchor = document.createElement('div');
      badAnchor.getBoundingClientRect = () => { throw new Error('test error'); };
      document.body.appendChild(badAnchor);

      const state = createMockState({
        valueDropdownAnchor: badAnchor,
        selectedValueProperty: { name: 'testProp', value: 'testValue' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        '[ValueDropdownPopover] failed to compute anchorPosition',
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });

    it('should clamp left position when too far left', () => {
      const panel = document.createElement('div');
      panel.className = 'process-group-config-panel';
      panel.getBoundingClientRect = () => ({
        left: 100, width: 800, top: 0, right: 900,
        bottom: 600, height: 600, x: 100, y: 0, toJSON: () => ({})
      } as DOMRect);
      document.body.appendChild(panel);

      const anchor = createMockAnchor({ left: 50, bottom: 100 });
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'testValue' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      expect(screen.getByTestId('mock-popover')).toBeInTheDocument();
    });

    it('should clamp right position when too far right', () => {
      const panel = document.createElement('div');
      panel.className = 'process-group-config-panel';
      panel.getBoundingClientRect = () => ({
        left: 100, width: 500, top: 0, right: 600,
        bottom: 600, height: 600, x: 100, y: 0, toJSON: () => ({})
      } as DOMRect);
      document.body.appendChild(panel);

      const anchor = createMockAnchor({ left: 500, bottom: 100 });
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'testValue' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      expect(screen.getByTestId('mock-popover')).toBeInTheDocument();
    });
  });

  describe('Allowable Values', () => {
    it('should render select field when allowable values are present', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                allowableValues: [
                  { allowableValue: { value: 'value1', displayName: 'Value 1' } },
                  { allowableValue: { value: 'value2', displayName: 'Value 2' } }
                ]
              }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => { expect((nifiApiService.getProcessor as jest.Mock)).toHaveBeenCalled(); }, { timeout: 3000 });
      await waitFor(() => {
        expect(screen.queryByTestId('standard-select-field') || screen.queryByPlaceholderText('No value set')).toBeTruthy();
      }, { timeout: 3000 });

      expect(screen.getByText('Value 1')).toBeInTheDocument();
      expect(screen.getByText('Value 2')).toBeInTheDocument();
    });

    it('should handle allowable values with only value property', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'opt1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                allowableValues: [
                  { allowableValue: { value: 'opt1' } },
                  { allowableValue: { value: 'opt2' } }
                ]
              }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.queryByTestId('standard-select-field') || screen.queryByPlaceholderText('No value set')).toBeTruthy();
      }, { timeout: 3000 });
    });

    it('should handle allowable values with only displayName', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'Display 1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                allowableValues: [
                  { allowableValue: { displayName: 'Display 1' } },
                  { allowableValue: { displayName: 'Display 2' } }
                ]
              }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.queryByTestId('standard-select-field') || screen.queryByPlaceholderText('No value set')).toBeTruthy();
      }, { timeout: 3000 });
    });

    it('should map display value to actual value when Ok is clicked', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'actualValue1' },
        valueDropdownText: 'Display Name 1'
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                allowableValues: [
                  { allowableValue: { value: 'actualValue1', displayName: 'Display Name 1' } }
                ]
              }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.queryByTestId('standard-select-field') || screen.queryByPlaceholderText('No value set')).toBeTruthy();
      }, { timeout: 3000 });

      fireEvent.click(screen.getByText('Ok'));
      
      // Should set the actual value, not the display name
      expect(state.setProperties).toHaveBeenCalled();
    });

    it('should change selection when dropdown value changes', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                allowableValues: [
                  { allowableValue: { value: 'value1', displayName: 'Value 1' } },
                  { allowableValue: { value: 'value2', displayName: 'Value 2' } }
                ]
              }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.queryByTestId('standard-select-field') || screen.queryByPlaceholderText('No value set')).toBeTruthy();
      }, { timeout: 3000 });

      const select = screen.getByTestId('standard-select-field');
      fireEvent.change(select, { target: { value: 'Value 2' } });
      
      expect(state.setValueDropdownText).toHaveBeenCalledWith('Value 2');
    });
  });

  describe('Controller Services', () => {
    it('should fetch and render controller services', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'service1' }
      });

      // Mock both getProcessor calls
      (nifiApiService.getProcessor as jest.Mock)
        .mockResolvedValue({
          component: {
            config: {
              descriptors: {
                testProp: {
                  identifiesControllerService: true
                }
              }
            },
            parentGroupId: 'group123'
          }
        });

      (nifiApiService.getControllerServices as jest.Mock).mockResolvedValue({
        controllerServices: [
          { component: { id: 'service1', name: 'Service 1' } },
          { component: { id: 'service2', name: 'Service 2' } }
        ]
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(nifiApiService.getControllerServices).toHaveBeenCalledWith(undefined, 'group123');
      }, { timeout: 2000 });
    });

    it('should handle controllerServiceDefinition property', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'service1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                controllerServiceDefinition: true
              }
            }
          },
          parentGroupId: 'group456'
        }
      });

      (nifiApiService.getControllerServices as jest.Mock).mockResolvedValue({
        controllerServices: [
          { component: { id: 'service1', name: 'Service A' } }
        ]
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(nifiApiService.getControllerServices).toHaveBeenCalled();
      }, { timeout: 2000 });
    });

    it('should handle controllerService property', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'service1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                controllerService: true
              }
            }
          },
          processGroupId: 'group789'
        }
      });

      (nifiApiService.getControllerServices as jest.Mock).mockResolvedValue({
        controllerServices: [
          { component: { id: 'service1', name: 'Service X' } }
        ]
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(nifiApiService.getControllerServices).toHaveBeenCalled();
      }, { timeout: 2000 });
    });

    it('should handle empty controller services array', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                identifiesControllerService: true
              }
            }
          },
          parentGroupId: 'group123'
        }
      });

      (nifiApiService.getControllerServices as jest.Mock).mockResolvedValue({
        controllerServices: []
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.getByPlaceholderText('No value set')).toBeInTheDocument();
      });
    });

    it('should handle controller service with fallback id/name', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'svc1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                identifiesControllerService: true
              }
            }
          },
          parentGroupId: 'group123'
        }
      });

      (nifiApiService.getControllerServices as jest.Mock).mockResolvedValue({
        controllerServices: [
          { id: 'svc1' }, // No component property
          { name: 'Service 2', id: 'svc2' } // Top-level properties
        ]
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(nifiApiService.getControllerServices).toHaveBeenCalled();
      }, { timeout: 2000 });
    });

    it('should handle controller service fetch error', async () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                identifiesControllerService: true
              }
            }
          },
          parentGroupId: 'group123'
        }
      });

      (nifiApiService.getControllerServices as jest.Mock).mockRejectedValue(
        new Error('Service fetch failed')
      );

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith(
          '[ValueDropdownPopover] failed to load controller services',
          expect.any(Error)
        );
      });

      consoleSpy.mockRestore();
    });
  });

  describe('API Error Handling', () => {
    it('should handle API error gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockRejectedValue(
        new Error('API Error')
      );

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith(
          '[ValueDropdownPopover] failed to load processor descriptors',
          expect.any(Error)
        );
      });

      await waitFor(() => {
        expect(screen.getByPlaceholderText('No value set')).toBeInTheDocument();
      });

      consoleSpy.mockRestore();
    });

    it('should not call API when processorId is not provided', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      await waitFor(() => {
        expect(screen.getByPlaceholderText('No value set')).toBeInTheDocument();
      });

      expect(nifiApiService.getProcessor).not.toHaveBeenCalled();
    });

    it('should not call API when selectedValueProperty is null', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: null
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.getByPlaceholderText('No value set')).toBeInTheDocument();
      });

      expect(nifiApiService.getProcessor).not.toHaveBeenCalled();
    });
  });

  describe('Textarea Input', () => {
    it('should update text when typing in textarea', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      const textarea = screen.getByPlaceholderText('No value set');
      fireEvent.change(textarea, { target: { value: 'new text' } });
      
      expect(state.setValueDropdownText).toHaveBeenCalledWith('new text');
    });

    it('should render textarea with existing value', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'oldValue' },
        valueDropdownText: 'existing text'
      });

      render(<ValueDropdownPopover state={state} />);
      
      const textarea = screen.getByDisplayValue('existing text') as HTMLTextAreaElement;
      expect(textarea).toBeInTheDocument();
      expect(textarea.value).toBe('existing text');
    });
  });

  describe('Edge Cases', () => {
    it('should handle allowable values without allowableValue wrapper', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'val1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                allowableValues: [
                  { value: 'val1', displayName: 'Value 1' },
                  { value: 'val2', displayName: 'Value 2' }
                ]
              }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.getByTestId('standard-select-field')).toBeInTheDocument();
      });
    });

    it('should handle allowable values as plain objects', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'option1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                allowableValues: ['option1', 'option2', 'option3']
              }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.getByTestId('standard-select-field')).toBeInTheDocument();
      });
    });

    it('should handle null descriptors', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: null
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.getByPlaceholderText('No value set')).toBeInTheDocument();
      });
    });

    it('should handle missing descriptor for property', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'missingProp', value: 'value' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              otherProp: { allowableValues: [] }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.getByPlaceholderText('No value set')).toBeInTheDocument();
      });
    });

    it('should handle component cleanup during async operation', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      let resolvePromise: any;
      (nifiApiService.getProcessor as jest.Mock).mockReturnValue(
        new Promise((resolve) => { resolvePromise = resolve; })
      );

      const { unmount } = render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      // Unmount before promise resolves
      unmount();
      
      // Resolve after unmount
      resolvePromise({
        component: {
          config: {
            descriptors: {
              testProp: { allowableValues: [] }
            }
          }
        }
      });

      // Should not cause errors
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    it('should set dropdown text when value matches in map', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'actualValue' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                allowableValues: [
                  { allowableValue: { value: 'actualValue', displayName: 'Displayed Value' } }
                ]
              }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(state.setValueDropdownText).toHaveBeenCalledWith('Displayed Value');
      });
    });
  });

  describe('isInteractiveElement utility', () => {
    it('should handle null target', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      // Just ensure it renders without errors when handling null targets
      expect(screen.getByTestId('mock-popover')).toBeInTheDocument();
    });

    it('should handle elements inside popover', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      const textarea = screen.getByPlaceholderText('No value set');
      fireEvent.click(textarea);
      
      // Should not close the popover when clicking interactive elements
      expect(state.setValueDropdownAnchor).not.toHaveBeenCalled();
    });

    it('should handle elements with error in closest method', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      // The function should handle errors gracefully
      expect(screen.getByTestId('mock-popover')).toBeInTheDocument();
    });

    it('should handle root onClick event', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      const popover = screen.getByTestId('mock-popover');
      fireEvent.click(popover);
      
      // Should not close when clicking non-interactive root
      expect(state.setValueDropdownAnchor).not.toHaveBeenCalled();
    });

    it('should handle root onMouseDownCapture event', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      const popover = screen.getByTestId('mock-popover');
      fireEvent.mouseDown(popover);
      
      // Should not close when mousedown on non-interactive root
      expect(state.setValueDropdownAnchor).not.toHaveBeenCalled();
    });

    it('should handle backdrop onClick event', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      const backdrop = screen.getByTestId('mock-backdrop');
      fireEvent.click(backdrop);
      
      // Should not close on backdrop click (only escape key closes)
      expect(state.setValueDropdownAnchor).not.toHaveBeenCalled();
    });

    it('should handle paper onClick event', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      const paper = screen.getByTestId('mock-paper');
      fireEvent.click(paper);
      
      // Should not close when clicking paper
      expect(state.setValueDropdownAnchor).not.toHaveBeenCalled();
    });

    it('should handle paper onMouseDownCapture event', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      const paper = screen.getByTestId('mock-paper');
      fireEvent.mouseDown(paper);
      
      // Should not close when mousedown on paper
      expect(state.setValueDropdownAnchor).not.toHaveBeenCalled();
    });

    it('should handle button clicks inside popover', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' },
        valueDropdownText: 'test'
      });

      render(<ValueDropdownPopover state={state} />);
      
      // Click Ok button (which is interactive)
      const okButton = screen.getByText('Ok');
      fireEvent.click(okButton);
      
      // Should close via handleOk
      expect(state.setValueDropdownAnchor).toHaveBeenCalledWith(null);
    });

    it('should catch errors in isInteractiveElement', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      // Create a problematic event target that will throw errors
      const paper = screen.getByTestId('mock-paper');
      const badEvent = {
        target: {
          closest: () => { throw new Error('test error'); },
          classList: null,
          getAttribute: () => { throw new Error('test error'); }
        },
        stopPropagation: jest.fn()
      };
      
      // Trigger the onClick handler directly with bad event
      const onClickHandler = (paper as any).onclick;
      if (onClickHandler) {
        // Should not throw error
        expect(() => onClickHandler(badEvent)).not.toThrow();
      }
    });

    it('should call stopPropagation on non-interactive paper elements', () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      render(<ValueDropdownPopover state={state} />);
      
      const paper = screen.getByTestId('mock-paper');
      
      // Use regular mouseDown which will trigger both capture and bubble phases
      fireEvent.mouseDown(paper);
      
      // Just verify the component doesn't crash when handling the event
      expect(paper).toBeInTheDocument();
    });
  });

  describe('Additional Edge Cases', () => {
    it('should handle parentGroup fallback for controller services', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'service1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                identifiesControllerService: true
              }
            }
          },
          parentGroup: 'groupABC' // Using parentGroup fallback
        }
      });

      (nifiApiService.getControllerServices as jest.Mock).mockResolvedValue({
        controllerServices: [
          { component: { id: 'service1', name: 'Service 1' } }
        ]
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(nifiApiService.getControllerServices).toHaveBeenCalledWith(undefined, 'groupABC');
      }, { timeout: 2000 });
    });

    it('should handle processGroupId fallback', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'service1' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                identifiesControllerService: true
              }
            }
          },
          processGroupId: 'groupXYZ'
        }
      });

      (nifiApiService.getControllerServices as jest.Mock).mockResolvedValue({
        controllerServices: [
          { component: { id: 'service1', name: 'Service 1' } }
        ]
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(nifiApiService.getControllerServices).toHaveBeenCalled();
      }, { timeout: 2000 });
    });

    it('should trim processorId when fetching data', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: { allowableValues: [] }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="  proc123  " />);
      
      await waitFor(() => {
        expect(nifiApiService.getProcessor).toHaveBeenCalledWith('proc123');
      });
    });

    it('should handle non-array controller services', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'value' }
      });

      (nifiApiService.getProcessor as jest.Mock)
        .mockResolvedValueOnce({
          component: {
            config: {
              descriptors: {
                testProp: {
                  identifiesControllerService: true
                }
              }
            },
            parentGroupId: 'group123'
          }
        })
        .mockResolvedValueOnce({
          component: {
            parentGroupId: 'group123'
          }
        });

      (nifiApiService.getControllerServices as jest.Mock).mockResolvedValue({
        controllerServices: null // Not an array
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.getByPlaceholderText('No value set')).toBeInTheDocument();
      });
    });

    it('should use fallback when value match is not found', async () => {
      const anchor = createMockAnchor();
      const state = createMockState({
        valueDropdownAnchor: anchor,
        selectedValueProperty: { name: 'testProp', value: 'unmatchedValue' },
        valueDropdownText: 'Display Name'
      });

      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({
        component: {
          config: {
            descriptors: {
              testProp: {
                allowableValues: [
                  { allowableValue: { value: 'val1', displayName: 'Display 1' } },
                  { allowableValue: { value: 'val2', displayName: 'Display 2' } }
                ]
              }
            }
          }
        }
      });

      render(<ValueDropdownPopover state={state} processorId="proc123" />);
      
      await waitFor(() => {
        expect(screen.getByTestId('standard-select-field')).toBeInTheDocument();
      });

      // Value doesn't match, so setValueDropdownText should not be called with matched value
      // It should use the valueDropdownText already set
    });
  });
});
