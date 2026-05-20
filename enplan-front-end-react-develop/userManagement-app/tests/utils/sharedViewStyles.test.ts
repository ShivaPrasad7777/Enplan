import { getReadOnlyPermissionsStyles, getUserViewPermissionsStyles, getRoleViewPermissionsStyles } from '../../src/utils/sharedViewStyles';

describe('sharedViewStyles', () => {
  it('getReadOnlyPermissionsStyles returns expected base selectors and important flags', () => {
    const styles = getReadOnlyPermissionsStyles();
    expect(styles).toBeTruthy();
    // top-level checkbox selector exists
    expect(styles['& .MuiCheckbox-root']).toBeDefined();
    // nested checked color rule exists and contains rgba value
    const checkboxRoot: any = styles['& .MuiCheckbox-root'];
    expect(checkboxRoot['&.Mui-checked']).toBeDefined();
    expect(checkboxRoot['&.Mui-checked'].color).toContain('rgba(120, 172, 244, 1)');
    // chip rules exist
    expect(styles['& .MuiChip-root']).toBeDefined();
    // permissions-action-buttons contains nested button rules
    expect(styles['& .permissions-action-buttons']).toBeDefined();
    const perm = styles['& .permissions-action-buttons'];
    expect(perm['& button']).toBeDefined();
    expect(perm['& > div:last-child > div:last-child']).toBeDefined();
  });

  it('getUserViewPermissionsStyles extends read-only styles and adds spacing reductions', () => {
    const base = getReadOnlyPermissionsStyles();
    const userStyles = getUserViewPermissionsStyles();
    // Should include base selectors
    expect(userStyles['& .MuiCheckbox-root']).toEqual(base['& .MuiCheckbox-root']);
    // Should include user-view specific selector for direct child div
    expect(userStyles['& > div']).toBeDefined();
    // The user-view div should set padding and marginBottom
    const divRules: any = userStyles['& > div'];
    expect(divRules.padding).toContain('8px');
    expect(divRules.marginBottom).toContain('8px');
  });

  it('getRoleViewPermissionsStyles extends read-only styles and hides access scope elements', () => {
    const base = getReadOnlyPermissionsStyles();
    const roleStyles = getRoleViewPermissionsStyles();
    // Should include base selector
    expect(roleStyles['& .MuiCheckbox-root']).toEqual(base['& .MuiCheckbox-root']);
    // Role view should hide the first few sections via nth-of-type selectors
    expect(roleStyles['& > * > div:nth-of-type(1)']).toBeDefined();
    expect(roleStyles['& > * > div:nth-of-type(1)'].display).toContain('none');
    expect(roleStyles['& > * > div:nth-of-type(2)']).toBeDefined();
    expect(roleStyles['& > * > div:nth-of-type(3)']).toBeDefined();
    expect(roleStyles['& > * > div:nth-of-type(4)']).toBeDefined();

    // Check header cell height preservation
    const headerKey = '& > * > div:last-child > div:first-of-type > div';
    expect(roleStyles[headerKey]).toBeDefined();
    const headerRules: any = roleStyles[headerKey];
    expect(headerRules.height).toContain('34px');

    // Check body container rules
    const bodyKey = '& > * > div:last-child > div:last-of-type';
    expect(roleStyles[bodyKey]).toBeDefined();
    const bodyRules: any = roleStyles[bodyKey];
    expect(bodyRules.height).toContain('250px');
    // Inside body, columns should have overflow and maxHeight rules
    expect(bodyRules['& > div']).toBeDefined();
    expect(bodyRules['& > div'].overflowY).toContain('auto');
  });

  it('functions return fresh objects on each call', () => {
    const a1 = getReadOnlyPermissionsStyles();
    const a2 = getReadOnlyPermissionsStyles();
    expect(a1).not.toBe(a2);
    const u1 = getUserViewPermissionsStyles();
    const u2 = getUserViewPermissionsStyles();
    expect(u1).not.toBe(u2);
    const r1 = getRoleViewPermissionsStyles();
    const r2 = getRoleViewPermissionsStyles();
    expect(r1).not.toBe(r2);
  });
});
