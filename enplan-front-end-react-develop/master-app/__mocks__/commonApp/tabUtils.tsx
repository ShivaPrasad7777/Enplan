export const calls: any[] = [];

export const createTabStyles = (isActive: boolean, marginLeft: string, options?: any) => {
  calls.push({ isActive, marginLeft, options });
  return { mocked: true, isActive, marginLeft, options };
};

export default createTabStyles;
