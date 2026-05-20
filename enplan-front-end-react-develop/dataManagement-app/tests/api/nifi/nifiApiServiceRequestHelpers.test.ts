import {
  createProcessorRunStatusRequest,
  createRequestWithRevision,
  createRequestWithRevisionFromExisting,
} from '../../../src/api/nifi/nifiApiServiceRequestHelpers';
import { createRevision, createRevisionFromExisting } from '../../../src/api/nifi/nifiApiServiceHelpers';

jest.mock('../../../src/api/nifi/nifiApiServiceHelpers');

describe('nifiApiServiceRequestHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createProcessorRunStatusRequest', () => {
    it('should create processor run status request', () => {
      (createRevisionFromExisting as jest.Mock).mockReturnValue({
        clientId: 'client-id',
        version: 5,
      });
      const processor = {
        revision: {
          version: 5,
          clientId: 'old-client-id',
        },
      };

      const result = createProcessorRunStatusRequest(processor, 'STOPPED', 'new-client-id');

      expect(createRevisionFromExisting).toHaveBeenCalledWith(
        { version: 5, clientId: 'old-client-id' },
        'new-client-id'
      );
      expect(result).toEqual({
        revision: {
          clientId: 'client-id',
          version: 5,
        },
        disconnectedNodeAcknowledged: false,
        state: 'STOPPED',
      });
    });

    it('should use default version 0 when revision not present', () => {
      (createRevisionFromExisting as jest.Mock).mockReturnValue({
        clientId: 'client-id',
        version: 0,
      });
      const processor = {};

      const result = createProcessorRunStatusRequest(processor, 'DISABLED');

      expect(createRevisionFromExisting).toHaveBeenCalledWith(
        { version: 0, clientId: undefined },
        undefined
      );
      expect(result.state).toBe('DISABLED');
    });
  });

  describe('createRequestWithRevision', () => {
    it('should create request with revision and disconnectedNodeAcknowledged', () => {
      (createRevision as jest.Mock).mockReturnValue({
        clientId: 'client-id',
        version: 2,
      });
      const data = {
        field1: 'value1',
        field2: 'value2',
      };

      const result = createRequestWithRevision(data, 'client-id', 2);

      expect(createRevision).toHaveBeenCalledWith('client-id', 2);
      expect(result).toEqual({
        field1: 'value1',
        field2: 'value2',
        revision: {
          clientId: 'client-id',
          version: 2,
        },
        disconnectedNodeAcknowledged: false,
      });
    });

    it('should use default version 0 when not provided', () => {
      (createRevision as jest.Mock).mockReturnValue({
        clientId: 'client-id',
        version: 0,
      });
      const data = { field: 'value' };

      const result = createRequestWithRevision(data, 'client-id');

      expect(createRevision).toHaveBeenCalledWith('client-id', 0);
      expect(result.revision.version).toBe(0);
    });
  });

  describe('createRequestWithRevisionFromExisting', () => {
    it('should create request with revision from existing', () => {
      (createRevisionFromExisting as jest.Mock).mockReturnValue({
        clientId: 'new-client-id',
        version: 10,
      });
      const data = {
        field1: 'value1',
      };
      const existingRevision = {
        version: 10,
        clientId: 'old-client-id',
      };

      const result = createRequestWithRevisionFromExisting(data, existingRevision, 'override-client-id');

      expect(createRevisionFromExisting).toHaveBeenCalledWith(existingRevision, 'override-client-id');
      expect(result).toEqual({
        field1: 'value1',
        revision: {
          clientId: 'new-client-id',
          version: 10,
        },
        disconnectedNodeAcknowledged: false,
      });
    });
  });
});

