export interface CreateTabOptions {
  hover?: boolean;
  underlineUseWidth?: boolean;
  [k: string]: any;
}

export const createTabStyles = (
  isActive: boolean,
  marginLeft?: string,
  options?: CreateTabOptions | null
): Record<string, any> => {
  const opts = options == null ? { hover: true, underlineUseWidth: true } : options;
  return { mocked: true, isActive, marginLeft, options: opts };
};
