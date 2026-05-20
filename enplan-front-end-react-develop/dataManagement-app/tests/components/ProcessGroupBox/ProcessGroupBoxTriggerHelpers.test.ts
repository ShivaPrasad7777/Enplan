import { handleTriggerConfigureEffect } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxTriggerHelpers';

describe('handleTriggerConfigureEffect', () => {
  let lastProcessedRef: { current: number };
  let handleConfigure: jest.Mock<Promise<void>, []>;

  beforeEach(() => {
    lastProcessedRef = { current: 0 };
    handleConfigure = jest.fn(async () => Promise.resolve());
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    (console.log as jest.Mock).mockRestore();
    jest.resetAllMocks();
  });

  it('opens panel and calls handleConfigure when new trigger and panel closed', async () => {
    handleTriggerConfigureEffect(2, handleConfigure, lastProcessedRef, false);
    expect(lastProcessedRef.current).toBe(2);
    expect(handleConfigure).toHaveBeenCalledTimes(1);
  });

  it('updates ref but does not call handleConfigure when panel already open', () => {
    lastProcessedRef.current = 1;
    handleTriggerConfigureEffect(3, handleConfigure, lastProcessedRef, true);
    expect(lastProcessedRef.current).toBe(3);
    expect(handleConfigure).not.toHaveBeenCalled();
  });

  it('does nothing when trigger not incremented', () => {
    lastProcessedRef.current = 5;
    handleTriggerConfigureEffect(5, handleConfigure, lastProcessedRef, false);
    expect(lastProcessedRef.current).toBe(5);
    expect(handleConfigure).not.toHaveBeenCalled();
  });

  it('resets ref when triggerConfigure is 0 and ref > 0', () => {
    lastProcessedRef.current = 4;
    handleTriggerConfigureEffect(0, handleConfigure, lastProcessedRef, false);
    expect(lastProcessedRef.current).toBe(0);
    expect(handleConfigure).not.toHaveBeenCalled();
  });

  it('does not call or change ref when triggerConfigure is undefined and ref is 0', () => {
    lastProcessedRef.current = 0;
    handleTriggerConfigureEffect(undefined, handleConfigure, lastProcessedRef, false);
    expect(lastProcessedRef.current).toBe(0);
    expect(handleConfigure).not.toHaveBeenCalled();
  });
});


