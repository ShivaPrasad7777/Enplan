import {
  ENTITY_SETUP_ACTIONS,
  setFormData,
  updateField,
  resetForm,
  setLoading,
  setError,
  setSuccess,
  setCountries,
  setCurrencies,
  setEntityTypes,
  setStates,
  setCountryStateMap,
  setFileUpload,
  validateForm,
  submitForm,
  setEditMode,
  setOriginalFormData,
  setFormModified,
  fetchHierarchy,
  setModules,
  fetchCurrencies,
  fetchModules,
  initializeEntitySetup,
  handleCountryChange,
  handleFileUpload,
  submitEntitySetup,
  updateEntitySetup,
  updateEntityPartial,
  deleteEntity,
  saveEntityCountriesAndCurrencies,
  fetchEntityHierarchy,
  saveEntityModulesAction,
  updateEntityProgressPercentage
} from '../../../src/store/Actions/entitySetupActions';

// Mock the dependencies
jest.mock('../../../src/data/countriesStates', () => ({
  countries: [
    { name: 'US', states: ['California', 'New York'] },
    { name: 'CA', states: ['Ontario', 'Quebec'] }
  ]
}));

jest.mock('../../../src/services/entitySaveService', () => ({
  saveEntity: jest.fn(),
  saveEntityPartialUpdate: jest.fn(),
  saveEntityModules: jest.fn()
}));

jest.mock('../../../src/services/countryStateService', () => ({
  fetchCountryStateMap: jest.fn(),
  getCurrenciesForCountry: jest.fn()
}));

jest.mock('../../../src/services/currencyService', () => ({
  fetchCurrenciesFromApi: jest.fn()
}));

jest.mock('../../../src/services/moduleService', () => ({
  fetchModulesFromApi: jest.fn()
}));

jest.mock('commonApp/imageUtils', () => ({
  convertFileToBase64: jest.fn(),
  validateImageFile: jest.fn()
}));

jest.mock('../../../src/store/Reducers/entitySlice', () => ({
  fetchEntities: jest.fn(),
  updateEntityIsEnabled: jest.fn()
}));

jest.mock('../../../src/services/entitySetupService', () => ({
  fetchEntityHierarchyFromApi: jest.fn()
}));

jest.mock('../../../src/store/Actions/entityConfigurationActions', () => ({
  setDataSaved: jest.fn()
}));

jest.mock('../../../src/utils/apiUtils', () => ({
  formatTimestamp: jest.fn(),
  saveDataApiCall: jest.fn()
}));

// Also mock the aliased commonApp import used by the module
jest.mock('commonApp/apiUtils', () => ({
  formatTimestamp: jest.fn(),
  saveDataApiCall: jest.fn()
}));

describe('entitySetupActions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Action Types', () => {
    it('defines all required action types', () => {
      expect(ENTITY_SETUP_ACTIONS.SET_FORM_DATA).toBe('entitySetup/setFormData');
      expect(ENTITY_SETUP_ACTIONS.UPDATE_FIELD).toBe('entitySetup/updateField');
      expect(ENTITY_SETUP_ACTIONS.RESET_FORM).toBe('entitySetup/resetForm');
      expect(ENTITY_SETUP_ACTIONS.SET_LOADING).toBe('entitySetup/setLoading');
      expect(ENTITY_SETUP_ACTIONS.SET_ERROR).toBe('entitySetup/setError');
      expect(ENTITY_SETUP_ACTIONS.SET_SUCCESS).toBe('entitySetup/setSuccess');
      expect(ENTITY_SETUP_ACTIONS.SET_COUNTRIES).toBe('entitySetup/setCountries');
      expect(ENTITY_SETUP_ACTIONS.SET_CURRENCIES).toBe('entitySetup/setCurrencies');
      expect(ENTITY_SETUP_ACTIONS.SET_ENTITY_TYPES).toBe('entitySetup/setEntityTypes');
      expect(ENTITY_SETUP_ACTIONS.SET_STATES).toBe('entitySetup/setStates');
      expect(ENTITY_SETUP_ACTIONS.SET_COUNTRY_STATE_MAP).toBe('entitySetup/setCountryStateMap');
      expect(ENTITY_SETUP_ACTIONS.SET_FILE_UPLOAD).toBe('entitySetup/setFileUpload');
      expect(ENTITY_SETUP_ACTIONS.VALIDATE_FORM).toBe('entitySetup/validateForm');
      expect(ENTITY_SETUP_ACTIONS.SUBMIT_FORM).toBe('entitySetup/submitForm');
      expect(ENTITY_SETUP_ACTIONS.SET_EDIT_MODE).toBe('entitySetup/setEditMode');
      expect(ENTITY_SETUP_ACTIONS.SET_ORIGINAL_FORM_DATA).toBe('entitySetup/setOriginalFormData');
      expect(ENTITY_SETUP_ACTIONS.SET_FORM_MODIFIED).toBe('entitySetup/setFormModified');
      expect(ENTITY_SETUP_ACTIONS.FETCH_HIERARCHY).toBe('entitySetup/fetchHierarchy');
      expect(ENTITY_SETUP_ACTIONS.SET_MODULES).toBe('entitySetup/setModules');
    });
  });

  describe('Basic Action Creators', () => {
    it('creates setFormData action', () => {
      const formData = { name: 'Test Entity', type: 'Business' };
      const action = setFormData(formData);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_FORM_DATA);
      expect(action.payload).toEqual(formData);
    });

    it('creates updateField action', () => {
      const fieldData = { field: 'name', value: 'Updated Name' };
      const action = updateField(fieldData);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.UPDATE_FIELD);
      expect(action.payload).toEqual(fieldData);
    });

    it('creates resetForm action', () => {
      const action = resetForm();
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.RESET_FORM);
      expect(action.payload).toBeUndefined();
    });

    it('creates setLoading action', () => {
      const action = setLoading(true);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_LOADING);
      expect(action.payload).toBe(true);
    });

    it('creates setError action', () => {
      const errorMessage = 'Test error';
      const action = setError(errorMessage);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_ERROR);
      expect(action.payload).toBe(errorMessage);
    });

    it('creates setSuccess action', () => {
      const successMessage = 'Test success';
      const action = setSuccess(successMessage);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_SUCCESS);
      expect(action.payload).toBe(successMessage);
    });

    it('creates setCountries action', () => {
      const countries = ['US', 'CA', 'UK'];
      const action = setCountries(countries);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_COUNTRIES);
      expect(action.payload).toEqual(countries);
    });

    it('creates setCurrencies action', () => {
      const currencies = [
        { id: 'USD', currencyName: 'US Dollar' },
        { id: 'CAD', currencyName: 'Canadian Dollar' }
      ];
      const action = setCurrencies(currencies);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_CURRENCIES);
      expect(action.payload).toEqual(currencies);
    });

    it('creates setEntityTypes action', () => {
      const entityTypes = ['Business', 'Individual'];
      const action = setEntityTypes(entityTypes);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_ENTITY_TYPES);
      expect(action.payload).toEqual(entityTypes);
    });

    it('creates setStates action', () => {
      const states = ['California', 'New York', 'Texas'];
      const action = setStates(states);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_STATES);
      expect(action.payload).toEqual(states);
    });

    it('creates setCountryStateMap action', () => {
      const countryStateMap = {
        'US': { states: ['CA', 'NY'], currencies: ['USD'] },
        'CA': { states: ['ON', 'QC'], currencies: ['CAD'] }
      };
      const action = setCountryStateMap(countryStateMap);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_COUNTRY_STATE_MAP);
      expect(action.payload).toEqual(countryStateMap);
    });

    it('creates setFileUpload action', () => {
      const file = new File(['test'], 'test.txt', { type: 'text/plain' });
      const action = setFileUpload(file);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_FILE_UPLOAD);
      expect(action.payload).toBe(file);
    });

    it('creates validateForm action', () => {
      const action = validateForm();
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.VALIDATE_FORM);
      expect(action.payload).toBeUndefined();
    });

    it('creates submitForm action', () => {
      const action = submitForm();
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SUBMIT_FORM);
      expect(action.payload).toBeUndefined();
    });

    it('creates setEditMode action', () => {
      const action = setEditMode(true);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_EDIT_MODE);
      expect(action.payload).toBe(true);
    });

    it('creates setOriginalFormData action', () => {
      const originalData = { name: 'Original Entity' };
      const action = setOriginalFormData(originalData);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_ORIGINAL_FORM_DATA);
      expect(action.payload).toEqual(originalData);
    });

    it('creates setFormModified action', () => {
      const action = setFormModified(true);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_FORM_MODIFIED);
      expect(action.payload).toBe(true);
    });

    it('creates fetchHierarchy action', () => {
      const action = fetchHierarchy();
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.FETCH_HIERARCHY);
      expect(action.payload).toBeUndefined();
    });

    it('creates setModules action', () => {
      const modules = ['Module1', 'Module2'];
      const action = setModules(modules);
      expect(action.type).toBe(ENTITY_SETUP_ACTIONS.SET_MODULES);
      expect(action.payload).toEqual(modules);
    });
  });

  describe('Async Action Creators', () => {
    it('creates fetchCurrencies action', () => {
      const action = fetchCurrencies();
      expect(typeof action).toBe('function');
    });

    it('creates fetchModules action', () => {
      const action = fetchModules();
      expect(typeof action).toBe('function');
    });

    it('creates initializeEntitySetup action', () => {
      const action = initializeEntitySetup();
      expect(typeof action).toBe('function');
    });

    it('creates handleCountryChange action', () => {
      const action = handleCountryChange('US');
      expect(typeof action).toBe('function');
    });

    it('creates handleFileUpload action', () => {
      const file = new File(['test'], 'test.txt', { type: 'text/plain' });
      const action = handleFileUpload(file);
      expect(typeof action).toBe('function');
    });


    it('creates fetchEntityHierarchy action', () => {
      const action = fetchEntityHierarchy();
      expect(typeof action).toBe('function');
    });
  });

  describe('Action Creator Properties', () => {
    it('has correct action creator types', () => {
      expect(typeof setFormData).toBe('function');
      expect(typeof updateField).toBe('function');
      expect(typeof resetForm).toBe('function');
      expect(typeof setLoading).toBe('function');
      expect(typeof setError).toBe('function');
      expect(typeof setSuccess).toBe('function');
      expect(typeof setCountries).toBe('function');
      expect(typeof setCurrencies).toBe('function');
      expect(typeof setEntityTypes).toBe('function');
      expect(typeof setStates).toBe('function');
      expect(typeof setCountryStateMap).toBe('function');
      expect(typeof setFileUpload).toBe('function');
      expect(typeof validateForm).toBe('function');
      expect(typeof submitForm).toBe('function');
      expect(typeof setEditMode).toBe('function');
      expect(typeof setOriginalFormData).toBe('function');
      expect(typeof setFormModified).toBe('function');
      expect(typeof fetchHierarchy).toBe('function');
      expect(typeof setModules).toBe('function');
    });
  });

  describe('Action Creator Consistency', () => {
    it('maintains consistent action structure', () => {
      const actions = [
        setFormData({}),
        updateField({ field: 'test', value: 'test' }),
        resetForm(),
        setLoading(true),
        setError('test'),
        setSuccess('test'),
        setCountries([]),
        setCurrencies([]),
        setEntityTypes([]),
        setStates([]),
        setCountryStateMap({}),
        setFileUpload(null),
        validateForm(),
        submitForm(),
        setEditMode(true),
        setOriginalFormData({}),
        setFormModified(true),
        fetchHierarchy(),
        setModules([])
      ];

      actions.forEach(action => {
        expect(action).toHaveProperty('type');
        expect(typeof action.type).toBe('string');
        expect(action.type).toMatch(/^entitySetup\//);
      });
    });
  });

  describe('Action Payload Types', () => {
    it('handles different payload types correctly', () => {
      // String payload
      const stringAction = setError('Error message');
      expect(stringAction.payload).toBe('Error message');

      // Boolean payload
      const booleanAction = setLoading(true);
      expect(booleanAction.payload).toBe(true);

      // Object payload
      const objectAction = setFormData({ name: 'Test' });
      expect(objectAction.payload).toEqual({ name: 'Test' });

      // Array payload
      const arrayAction = setCountries(['US', 'CA']);
      expect(arrayAction.payload).toEqual(['US', 'CA']);

      // Null payload
      const nullAction = setFileUpload(null);
      expect(nullAction.payload).toBeNull();

      // Undefined payload
      const undefinedAction = resetForm();
      expect(undefinedAction.payload).toBeUndefined();
    });
  });

  describe('Action Type Constants', () => {
    it('has unique action type constants', () => {
      const actionTypes = Object.values(ENTITY_SETUP_ACTIONS);
      const uniqueActionTypes = [...new Set(actionTypes)];
      expect(actionTypes.length).toBe(uniqueActionTypes.length);
    });

    it('has properly formatted action type constants', () => {
      Object.values(ENTITY_SETUP_ACTIONS).forEach(actionType => {
        expect(actionType).toMatch(/^entitySetup\//);
        expect(typeof actionType).toBe('string');
        expect(actionType.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Runtime behavior (thunks)', () => {
    it('fetchCurrencies success and failure paths', async () => {
      const currencyService = jest.requireMock('../../../src/services/currencyService');
      const dispatch = jest.fn();

      // success
      currencyService.fetchCurrenciesFromApi.mockResolvedValue([{ id: 'USD', currencyName: 'US Dollar' }]);
      await fetchCurrencies()(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setLoading(true));
      expect(dispatch).toHaveBeenCalledWith(setCurrencies([{ id: 'USD', currencyName: 'US Dollar' }]));

      // failure
      dispatch.mockClear();
      currencyService.fetchCurrenciesFromApi.mockRejectedValue(new Error('fail'));
      await fetchCurrencies()(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to fetch currencies'));
      expect(dispatch).toHaveBeenCalledWith(setCurrencies([]));
    });

    it('fetchModules success and failure paths', async () => {
      const moduleService = jest.requireMock('../../../src/services/moduleService');
      const dispatch = jest.fn();

      moduleService.fetchModulesFromApi.mockResolvedValue([{ id: 'm1', name: 'M' }]);
      await fetchModules()(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setLoading(true));
      expect(dispatch).toHaveBeenCalledWith(setModules([{ id: 'm1', name: 'M' }]));

      dispatch.mockClear();
      moduleService.fetchModulesFromApi.mockRejectedValue(new Error('boom'));
      await fetchModules()(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to fetch modules'));
      expect(dispatch).toHaveBeenCalledWith(setModules([]));
    });

    it('initializeEntitySetup uses API map or falls back', async () => {
      const countryService = jest.requireMock('../../../src/services/countryStateService');
      const currencyService = jest.requireMock('../../../src/services/currencyService');
      const dispatch = jest.fn();

      // API map available
      countryService.fetchCountryStateMap.mockResolvedValue({ Z: { states: ['S'], currencies: ['C'] } });
      currencyService.fetchCurrenciesFromApi.mockResolvedValue([{ id: 'C', currencyName: 'C' }]);
      await initializeEntitySetup()(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setCountryStateMap({ Z: { states: ['S'], currencies: ['C'] } }));
      expect(dispatch).toHaveBeenCalledWith(setCountries(['Z']));

      // API map throws -> fallback
      dispatch.mockClear();
      countryService.fetchCountryStateMap.mockRejectedValue(new Error('no map'));
      currencyService.fetchCurrenciesFromApi.mockRejectedValue(new Error('no curr'));
      await initializeEntitySetup()(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setCountries(expect.any(Array)));
      expect(dispatch).toHaveBeenCalledWith(setCurrencies([]));
    });

    it('handleCountryChange uses map and falls back to getCurrenciesForCountry', async () => {
      const countryService = jest.requireMock('../../../src/services/countryStateService');
      const dispatch = jest.fn();

      const getStateWithMap = () => ({ entitySetup: { countryStateMap: { US: { states: ['CA'], currencies: ['USD'] } } } });
      await handleCountryChange('US')(dispatch, getStateWithMap);
      expect(dispatch).toHaveBeenCalledWith(setStates(['CA']));

      // fallback path where getCurrenciesForCountry throws
      dispatch.mockClear();
      const getStateEmpty = () => ({ entitySetup: { countryStateMap: {} } });
      countryService.getCurrenciesForCountry.mockRejectedValue(new Error('nope'));
      await handleCountryChange('XX')(dispatch, getStateEmpty);
      expect(dispatch).toHaveBeenCalledWith(setStates(expect.any(Array)));
    });

    it('handleCountryChange restores Vatican City original state and clears modified flag', async () => {
      const dispatch = jest.fn();
      const getState = () => ({ entitySetup: { countryStateMap: {}, originalFormData: { country: 'Vatican City', state: null } } });

      await handleCountryChange('Vatican City')(dispatch, getState as any);

      // Expect that state was set to the original value (null -> empty string) and form modified flag cleared
      expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'entitySetup/updateField', payload: { field: 'state', value: '' } }));
      expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'entitySetup/setFormModified', payload: false }));
    });

    it('handleCountryChange swallows errors in Vatican City post-change fix and logs a warning', async () => {
      const consoleWarn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      // dispatch will throw when setFormModified is attempted to simulate an error inside the inner try
      const dispatch = jest.fn((action: any) => {
        if (action && action.type === 'entitySetup/setFormModified') throw new Error('boom');
        return undefined;
      });
      const getState = () => ({ entitySetup: { countryStateMap: {}, originalFormData: { country: 'Vatican City', state: 'X' } } });

      await handleCountryChange('Vatican City')(dispatch as any, getState as any);

      expect(consoleWarn).toHaveBeenCalledWith(expect.stringContaining('Error while applying Vatican City post-change fix'), expect.any(Error));
      consoleWarn.mockRestore();
    });

    it('handleFileUpload invalid and valid paths', async () => {
      const imageUtils = jest.requireMock('commonApp/imageUtils');
      const dispatch = jest.fn();
      const file = new File(['x'], 'x.png', { type: 'image/png' });

      imageUtils.validateImageFile.mockReturnValue({ isValid: false, error: 'bad file' });
      await handleFileUpload(file)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('bad file'));

      dispatch.mockClear();
      imageUtils.validateImageFile.mockReturnValue({ isValid: true });
      imageUtils.convertFileToBase64.mockResolvedValue({ success: true, data: 'data' });
      await handleFileUpload(file)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setFileUpload(file));
      expect(dispatch).toHaveBeenCalledWith(updateField({ field: 'logo', value: 'data' }));
    });

    it('submitEntitySetup handles addAnother false and true and errors', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const dispatch = jest.fn();
      const form = { legalBusinessName: 'A' };

      entityService.saveEntity.mockResolvedValue({ status: 'Ok' });
      await submitEntitySetup({ ...form, addAnother: false })(dispatch);
      expect(dispatch).toHaveBeenCalledWith(resetForm());

      dispatch.mockClear();
      await submitEntitySetup({ ...form, addAnother: true })(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setFormData(expect.objectContaining({ addAnother: false })));
      expect(dispatch).toHaveBeenCalledWith(setStates([]));
      expect(dispatch).toHaveBeenCalledWith(setSuccess('Entity saved successfully. Add another entity.'));

      // error path
      dispatch.mockClear();
      entityService.saveEntity.mockRejectedValue(new Error('fail'));
      await submitEntitySetup(form)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to submit entity setup'));
    });

    it('updateEntityPartial updates isEnabled and success path', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const entitySlice = jest.requireMock('../../../src/store/Reducers/entitySlice');
      const dispatch = jest.fn();

      entityService.saveEntityPartialUpdate.mockResolvedValue({ status: 'Ok' });
      const form = { id: '1', isEnabled: false };
      await updateEntityPartial(form)(dispatch);
      expect(entitySlice.updateEntityIsEnabled).toHaveBeenCalledWith({ id: '1', isEnabled: false });
      expect(dispatch).toHaveBeenCalledWith(setSuccess('Entity updated successfully'));
    });

    it('deleteEntity calls saveEntity', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const dispatch = jest.fn();
      entityService.saveEntity.mockResolvedValue({ status: 'Ok' });
      await deleteEntity('del-id')(dispatch);
      expect(entityService.saveEntity).toHaveBeenCalled();
    });

    it('saveEntityCountriesAndCurrencies success and failure', async () => {
      const apiUtils = jest.requireMock('commonApp/apiUtils');
      const actions = jest.requireMock('../../../src/store/Actions/entityConfigurationActions');
      const dispatch = jest.fn();
      apiUtils.saveDataApiCall.mockResolvedValue({});
      await saveEntityCountriesAndCurrencies('e1', { a: 1 }, { b: 2 }, false, 0)(dispatch);
      expect(actions.setDataSaved).toHaveBeenCalledWith({ entityId: 'e1', isSaved: true });

      // failure
      dispatch.mockClear();
      apiUtils.saveDataApiCall.mockRejectedValue(new Error('fail'));
      await expect(saveEntityCountriesAndCurrencies('e1', {}, {}, false, 0)(dispatch)).rejects.toThrow();
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to save countries and currencies'));
    });

    it('updateEntitySetup success and failure', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const dispatch = jest.fn();
      entityService.saveEntity.mockResolvedValue({ status: 'Ok' });
      await updateEntitySetup({ id: '1' })(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setSuccess('Entity updated successfully'));

      dispatch.mockClear();
      entityService.saveEntity.mockRejectedValue(new Error('bad'));
      await updateEntitySetup({ id: '1' })(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to update entity'));
    });

    it('updateEntityPartial error path rethrows', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const dispatch = jest.fn();
      entityService.saveEntityPartialUpdate.mockRejectedValue(new Error('partial-fail'));
      await expect(updateEntityPartial({ id: '1' })(dispatch)).rejects.toThrow('partial-fail');
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to update entity'));
    });

    it('saveEntityCountriesAndCurrencies respects currentProgress when higher', async () => {
      const apiUtils = jest.requireMock('commonApp/apiUtils');
      const actions = jest.requireMock('../../../src/store/Actions/entityConfigurationActions');
      const dispatch = jest.fn();
      apiUtils.saveDataApiCall.mockResolvedValue({});
      await saveEntityCountriesAndCurrencies('e2', { a: 1 }, { b: 2 }, false, 50)(dispatch);
      const payload = apiUtils.saveDataApiCall.mock.calls[0][0];
      expect(payload.csvData[1]).toContain('|50|');
    });

    it('saveEntityCountriesAndCurrencies handles unserializable JSON and rollup branch', async () => {
      const apiUtils = jest.requireMock('commonApp/apiUtils');
      const dispatch = jest.fn();
      apiUtils.saveDataApiCall.mockResolvedValue({});

      // circular object to trigger JSON.stringify failure
      const circular: any = { a: 1 };
      circular.self = circular;
      await saveEntityCountriesAndCurrencies('e3', circular, circular, true, 0)(dispatch);
      const payload = apiUtils.saveDataApiCall.mock.calls[apiUtils.saveDataApiCall.mock.calls.length - 1][0];
      // countries/currencies should be the quoted empty string fallback
      expect(payload.csvData[1]).toContain("''");
      // rollup branch sets newProgressPercentage to 50
      expect(payload.csvData[1]).toContain('|50|');
    });

    it('initializeEntitySetup respects skipReset option', async () => {
      const countryService = jest.requireMock('../../../src/services/countryStateService');
      const currencyService = jest.requireMock('../../../src/services/currencyService');
      const dispatch = jest.fn();
      countryService.fetchCountryStateMap.mockResolvedValue({ A: { states: [], currencies: [] } });
      currencyService.fetchCurrenciesFromApi.mockResolvedValue([]);
      await initializeEntitySetup({ skipReset: true })(dispatch);
      // resetForm should not have been dispatched
      expect(dispatch).not.toHaveBeenCalledWith(resetForm());
    });

    it('fetchEntityHierarchy success and failure', async () => {
      const svc = jest.requireMock('../../../src/services/entitySetupService');
      const dispatch = jest.fn();
      svc.fetchEntityHierarchyFromApi.mockResolvedValue({});
      await fetchEntityHierarchy()(dispatch);

      svc.fetchEntityHierarchyFromApi.mockRejectedValue(new Error('nope'));
      await fetchEntityHierarchy()(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to fetch entity hierarchy'));
    });

    it('saveEntityModulesAction success and failure', async () => {
      const svc = jest.requireMock('../../../src/services/entitySaveService');
      const dispatch = jest.fn();
      svc.saveEntityModules.mockResolvedValue({});
      await saveEntityModulesAction('e1', ['m'])(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setSuccess('Entity modules saved successfully'));

      svc.saveEntityModules.mockRejectedValue(new Error('boom'));
      await expect(saveEntityModulesAction('e1', ['m'])(dispatch)).rejects.toThrow();
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to save entity modules'));
    });

    it('updateEntityProgressPercentage success and failure', async () => {
      const svc = jest.requireMock('../../../src/services/entitySaveService');
      const dispatch = jest.fn();
      svc.saveEntityPartialUpdate.mockResolvedValue({});
      await updateEntityProgressPercentage('e1', '30', false)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setSuccess('Entity progress updated to 30%'));

      svc.saveEntityPartialUpdate.mockRejectedValue(new Error('err'));
      await expect(updateEntityProgressPercentage('e1', '40')(dispatch)).rejects.toThrow();
      expect(dispatch).toHaveBeenCalledWith(setError(expect.stringContaining('Failed to update progress')));
    });

    it('initializeEntitySetup falls back when country map is empty and does not set currencies when API returns empty', async () => {
      const countryService = jest.requireMock('../../../src/services/countryStateService');
      const currencyService = jest.requireMock('../../../src/services/currencyService');
      const dispatch = jest.fn();

      // fetchCountryStateMap resolves to an empty object -> should trigger fallback
      countryService.fetchCountryStateMap.mockResolvedValue({});
      // currencies API returns empty array -> should NOT dispatch setCurrencies
      currencyService.fetchCurrenciesFromApi.mockResolvedValue([]);

      await initializeEntitySetup()(dispatch);

      expect(dispatch).toHaveBeenCalledWith(setCountries(expect.any(Array)));
      expect(dispatch).not.toHaveBeenCalledWith(setCountryStateMap(expect.any(Object)));
      expect(dispatch).not.toHaveBeenCalledWith(setCurrencies(expect.any(Array)));
    });

    it('saveEntityCountriesAndCurrencies handles nulls (quoteJson null branch) and uses 33% progress when not rollup', async () => {
      const apiUtils = jest.requireMock('commonApp/apiUtils');
      const actions = jest.requireMock('../../../src/store/Actions/entityConfigurationActions');
      const dispatch = jest.fn();
      apiUtils.saveDataApiCall.mockResolvedValue({});

      await saveEntityCountriesAndCurrencies('e-null', null, null, false, 0)(dispatch);
      const payload = apiUtils.saveDataApiCall.mock.calls[apiUtils.saveDataApiCall.mock.calls.length - 1][0];
      // null values should be serialized to the quoted empty string
      expect(payload.csvData[1]).toContain("''");
      // non-rollup branch uses 33 as the progress percentage
      expect(payload.csvData[1]).toContain('|33|');
      expect(actions.setDataSaved).toHaveBeenCalledWith({ entityId: 'e-null', isSaved: true });
    });

    it('updateEntityProgressPercentage honors skipRefresh and does not call fetchEntities when skipped', async () => {
      const svc = jest.requireMock('../../../src/services/entitySaveService');
      const entitySlice = jest.requireMock('../../../src/store/Reducers/entitySlice');
      const dispatch = jest.fn();
      svc.saveEntityPartialUpdate.mockResolvedValue({});

      // Call with skipRefresh = true
      await updateEntityProgressPercentage('e-skip', '45', true)(dispatch);

      // fetchEntities mock should not have been called during this invocation
      expect(entitySlice.fetchEntities).not.toHaveBeenCalled();
      expect(dispatch).toHaveBeenCalledWith(setSuccess('Entity progress updated to 45%'));
    });

    it('handleCountryChange fallback populates currencies when getCurrenciesForCountry succeeds', async () => {
      const countryService = jest.requireMock('../../../src/services/countryStateService');
      const dispatch = jest.fn();
      const getStateEmpty = () => ({ entitySetup: { countryStateMap: {} } });

      countryService.getCurrenciesForCountry.mockResolvedValue(['GBP', 'EUR']);
      await handleCountryChange('XX')(dispatch, getStateEmpty);

      expect(dispatch).toHaveBeenCalledWith(setStates(expect.any(Array)));
      expect(dispatch).toHaveBeenCalledWith(updateField({ field: 'currencies', value: expect.any(String) }));
    });

    it('handleCountryChange fallback uses countriesStates when countryObj found', async () => {
      const countryService = jest.requireMock('../../../src/services/countryStateService');
      const dispatch = jest.fn();
      const getStateEmpty = () => ({ entitySetup: { countryStateMap: {} } });

      countryService.getCurrenciesForCountry.mockResolvedValue(['USD']);
      await handleCountryChange('US')(dispatch, getStateEmpty);

      expect(dispatch).toHaveBeenCalledWith(setStates(['California', 'New York']));
    });

    it('handleFileUpload conversion failure sets error', async () => {
      const imageUtils = jest.requireMock('commonApp/imageUtils');
      const dispatch = jest.fn();
      const file = new File(['x'], 'x.png', { type: 'image/png' });

      imageUtils.validateImageFile.mockReturnValue({ isValid: true });
      imageUtils.convertFileToBase64.mockResolvedValue({ success: false, error: 'conv fail' });
      await handleFileUpload(file)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('conv fail'));
    });

    it('deleteEntity failure sets error', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const dispatch = jest.fn();
      entityService.saveEntity.mockRejectedValue(new Error('del-fail'));
      await deleteEntity('bad-id')(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to delete entity'));
    });

    it('initializeEntitySetup outer catch dispatches error when dispatch throws on entity types', async () => {
      const dispatch = jest.fn((action: any) => {
        if (action.type === ENTITY_SETUP_ACTIONS.SET_ENTITY_TYPES) throw new Error('boom');
        return undefined;
      });

      await initializeEntitySetup()(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to initialize entity setup'));
    });

    it('handleCountryChange catch path dispatches setError when getState throws', async () => {
      const dispatch = jest.fn();
      const getStateThrow = () => { throw new Error('nope'); };
      await handleCountryChange('US')(dispatch, getStateThrow);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to update country selection'));
    });

    it('handleFileUpload thrown error sets upload error', async () => {
      const imageUtils = jest.requireMock('commonApp/imageUtils');
      const dispatch = jest.fn();
      const file = new File(['x'], 'x.png', { type: 'image/png' });

      imageUtils.validateImageFile.mockReturnValue({ isValid: true });
      imageUtils.convertFileToBase64.mockRejectedValue(new Error('boom'));
      await handleFileUpload(file)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to upload file'));
    });

    it('handleFileUpload conversion default error uses fallback message', async () => {
      const imageUtils = jest.requireMock('commonApp/imageUtils');
      const dispatch = jest.fn();
      const file = new File(['x'], 'x.png', { type: 'image/png' });

      imageUtils.validateImageFile.mockReturnValue({ isValid: true });
      imageUtils.convertFileToBase64.mockResolvedValue({ success: false });
      await handleFileUpload(file)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Failed to convert file'));
    });

    it('handleFileUpload validation default error uses fallback Invalid file', async () => {
      const imageUtils = jest.requireMock('commonApp/imageUtils');
      const dispatch = jest.fn();
      const file = new File(['x'], 'x.png', { type: 'image/png' });

      imageUtils.validateImageFile.mockReturnValue({ isValid: false });
      await handleFileUpload(file)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError('Invalid file'));
    });

    it('submitEntitySetup uses update op when id present and dispatches fetchEntities', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const entitySlice = jest.requireMock('../../../src/store/Reducers/entitySlice');
      entityService.saveEntity.mockResolvedValue({ status: 'Ok' });
      entitySlice.fetchEntities.mockImplementation(() => async (d: any) => Promise.resolve());

      const dispatch: any = jest.fn((action: any) => {
        if (typeof action === 'function') return action(dispatch);
        return undefined;
      });

      await submitEntitySetup({ id: 'exists' })(dispatch);
      expect(entityService.saveEntity).toHaveBeenCalledWith(expect.objectContaining({ id: 'exists' }), 'u');
      expect(entitySlice.fetchEntities).toHaveBeenCalled();
    });

    it('submitEntitySetup actually executes dispatched thunks (fetchEntities & fetchEntityHierarchy)', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const entitySlice = jest.requireMock('../../../src/store/Reducers/entitySlice');
      const entitySetupSvc = jest.requireMock('../../../src/services/entitySetupService');
      entityService.saveEntity.mockResolvedValue({ status: 'Ok' });

      // make fetchEntities a thunk so dispatch(fetchEntities()) will be a function
      entitySlice.fetchEntities.mockImplementation(() => async (d: any) => Promise.resolve());

      // Make dispatch execute functions it receives so awaited dispatch(fetchEntities()) runs
      const dispatch: any = jest.fn((action: any) => {
        if (typeof action === 'function') return action(dispatch);
        return undefined;
      });

      await submitEntitySetup({})(dispatch);
      expect(entitySlice.fetchEntities).toHaveBeenCalled();
      expect(entitySetupSvc.fetchEntityHierarchyFromApi).toHaveBeenCalled();
    });

    it('submitEntitySetup sets state to null for Vatican City on update', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const entitySlice = jest.requireMock('../../../src/store/Reducers/entitySlice');

      // make fetchEntities a thunk so dispatch(fetchEntities()) will be a function
      entitySlice.fetchEntities.mockImplementation(() => async (d: any) => Promise.resolve());

      // Make dispatch execute functions it receives so awaited dispatch(fetchEntities()) runs
      const dispatch: any = jest.fn((action: any) => {
        if (typeof action === 'function') return action(dispatch);
        return undefined;
      });

      entityService.saveEntity.mockResolvedValue({ status: 'Ok' });

      // Call submit with Vatican City and an id (update)
      await submitEntitySetup({ id: 'v1', country: 'Vatican City', state: 'ShouldBeCleared' })(dispatch);

      // Ensure saveEntity was called and state was set to null in payload
      expect(entityService.saveEntity).toHaveBeenCalledWith(expect.objectContaining({ id: 'v1', country: 'Vatican City', state: null }), 'u');
    });

    it('submitEntitySetup sets state to null for Vatican City on create', async () => {
      const entityService = jest.requireMock('../../../src/services/entitySaveService');
      const dispatch: any = jest.fn();
      entityService.saveEntity.mockResolvedValue({ status: 'Ok' });

      // Call submit with Vatican City and no id (create)
      await submitEntitySetup({ country: 'Vatican City', state: 'ShouldBeCleared' })(dispatch);

      // Ensure saveEntity was called and state was set to null in payload for create
      expect(entityService.saveEntity).toHaveBeenCalledWith(expect.objectContaining({ country: 'Vatican City', state: null }), 'n');
    });

    it('saveEntityCountriesAndCurrencies dispatches clear setError(null) at start', async () => {
      const apiUtils = jest.requireMock('commonApp/apiUtils');
      const dispatch = jest.fn();
      apiUtils.saveDataApiCall.mockResolvedValue({});

      await saveEntityCountriesAndCurrencies('e-test', { a: 1 }, { b: 2 })(dispatch);
      expect(dispatch).toHaveBeenCalledWith(setError(null));
    });
  });
});
