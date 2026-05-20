import COMMON_MENU_PROPS, {
  COMMON_POPPER_OPTIONS,
  COMMON_MENU_PLACEMENT,
  COMMON_ANCHOR_ORIGIN,
  COMMON_TRANSFORM_ORIGIN,
} from './menuConfig';

describe('menuConfig exports', () => {
  it('exports Popper options with expected modifiers', () => {
    expect(COMMON_POPPER_OPTIONS.strategy).toBe('fixed');

    const computeStyles = COMMON_POPPER_OPTIONS.modifiers.find((m: any) => m.name === 'computeStyles');
    expect(computeStyles).toBeDefined();
    expect(computeStyles.options?.adaptive).toBe(false);

    const offset = COMMON_POPPER_OPTIONS.modifiers.find((m: any) => m.name === 'offset');
    expect(offset).toBeDefined();
    expect(Array.isArray(offset.options?.offset)).toBe(true);
    expect(offset.options?.offset).toEqual([0, 8]);

    const flip = COMMON_POPPER_OPTIONS.modifiers.find((m: any) => m.name === 'flip');
    expect(flip).toBeDefined();
    expect(flip.enabled).toBe(false);

    const preventOverflow = COMMON_POPPER_OPTIONS.modifiers.find((m: any) => m.name === 'preventOverflow');
    expect(preventOverflow).toBeDefined();
    expect(preventOverflow.options?.padding).toBe(8);
    expect(preventOverflow.options?.boundary).toBe('viewport');
  });

  it('exports placement and origins', () => {
    expect(COMMON_MENU_PLACEMENT).toBe('bottom-start');
    expect(COMMON_ANCHOR_ORIGIN).toEqual({ vertical: 'bottom', horizontal: 'left' });
    expect(COMMON_TRANSFORM_ORIGIN).toEqual({ vertical: 'top', horizontal: 'left' });
  });

  it('default export equals COMMON_MENU_PROPS and contains PopperProps', () => {
    expect(COMMON_MENU_PROPS).toBeDefined();
    expect(COMMON_MENU_PROPS.PopperProps).toBeDefined();
    // PopperProps.popperOptions should match the exported popper options
    expect(COMMON_MENU_PROPS.PopperProps.popperOptions).toBe(COMMON_POPPER_OPTIONS);
    expect(COMMON_MENU_PROPS.disableAutoFocusItem).toBe(true);
  });
});
