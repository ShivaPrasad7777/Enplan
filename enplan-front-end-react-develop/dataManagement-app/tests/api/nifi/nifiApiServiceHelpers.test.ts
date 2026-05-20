import {
  createRevision,
  createProcessGroupRequestPayload,
  createRevisionFromExisting,
  createRequestPayloadWithDisconnected,
} from '../../../src/api/nifi/nifiApiServiceHelpers';
import { getOrGenerateClientId } from '../../../src/api/nifi/nifiApiServiceUtils';

jest.mock('../../../src/api/nifi/nifiApiServiceUtils');

describe('nifiApiServiceHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createRevision', () => {
    it('should create revision with client ID and version', () => {
      (getOrGenerateClientId as jest.Mock).mockReturnValue('generated-client-id');

      const result = createRevision('client-id', 5);

      expect(getOrGenerateClientId).toHaveBeenCalledWith('client-id');
      expect(result).toEqual({
        clientId: 'generated-client-id',
        version: 5,
      });
    });

    it('should use default version 0 when not provided', () => {
      (getOrGenerateClientId as jest.Mock).mockReturnValue('generated-client-id');

      const result = createRevision('client-id');

      expect(result).toEqual({
        clientId: 'generated-client-id',
        version: 0,
      });
    });

    it('should generate client ID when not provided', () => {
      (getOrGenerateClientId as jest.Mock).mockReturnValue('generated-client-id');

      const result = createRevision(undefined, 1);

      expect(getOrGenerateClientId).toHaveBeenCalledWith(undefined);
      expect(result.clientId).toBe('generated-client-id');
    });
  });

  describe('createProcessGroupRequestPayload', () => {
    it('should create request payload with component and revision', () => {
      (getOrGenerateClientId as jest.Mock).mockReturnValue('client-id');
      const component = { name: 'Test Group' };

      const result = createProcessGroupRequestPayload(component, 'client-id', 2);

      expect(result).toEqual({
        revision: {
          clientId: 'client-id',
          version: 2,
        },
        disconnectedNodeAcknowledged: false,
        component,
      });
    });

    it('should use default version 0 when not provided', () => {
      (getOrGenerateClientId as jest.Mock).mockReturnValue('client-id');
      const component = { name: 'Test Group' };

      const result = createProcessGroupRequestPayload(component, 'client-id');

      expect(result.revision.version).toBe(0);
    });
  });

  describe('createRevisionFromExisting', () => {
    it('should create revision from existing revision', () => {
      (getOrGenerateClientId as jest.Mock).mockReturnValue('new-client-id');
      const existingRevision = {
        version: 10,
        clientId: 'old-client-id',
      };

      const result = createRevisionFromExisting(existingRevision);

      expect(getOrGenerateClientId).toHaveBeenCalledWith('old-client-id');
      expect(result).toEqual({
        clientId: 'new-client-id',
        version: 10,
      });
    });

    it('should use new client ID when provided', () => {
      (getOrGenerateClientId as jest.Mock).mockReturnValue('new-client-id');
      const existingRevision = {
        version: 10,
        clientId: 'old-client-id',
      };

      const result = createRevisionFromExisting(existingRevision, 'override-client-id');

      expect(getOrGenerateClientId).toHaveBeenCalledWith('override-client-id');
      expect(result.clientId).toBe('new-client-id');
    });

    it('should use default version 0 when not in existing revision', () => {
      (getOrGenerateClientId as jest.Mock).mockReturnValue('client-id');
      const existingRevision = {};

      const result = createRevisionFromExisting(existingRevision);

      expect(result.version).toBe(0);
    });
  });

  describe('createRequestPayloadWithDisconnected', () => {
    it('should add disconnectedNodeAcknowledged to data', () => {
      const data = {
        field1: 'value1',
        field2: 'value2',
      };

      const result = createRequestPayloadWithDisconnected(data);

      expect(result).toEqual({
        field1: 'value1',
        field2: 'value2',
        disconnectedNodeAcknowledged: false,
      });
    });

    it('should preserve existing properties', () => {
      const data = {
        nested: {
          prop: 'value',
        },
        array: [1, 2, 3],
      };

      const result = createRequestPayloadWithDisconnected(data);

      expect(result.nested).toEqual({ prop: 'value' });
      expect(result.array).toEqual([1, 2, 3]);
      expect(result.disconnectedNodeAcknowledged).toBe(false);
    });
  });
});

