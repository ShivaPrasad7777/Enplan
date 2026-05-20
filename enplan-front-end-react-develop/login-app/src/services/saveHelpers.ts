export const SAVE_API_PATH = '/api/v1/data/Data/SaveData';

export const getSaveEndpoint = (): string => {
  const baseUrl = process.env.REACT_APP_DATA_API_URL ?? 'https://172.16.20.116:50005';
  const base = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  return `${base}${SAVE_API_PATH}`;
};

export function escapeSingleQuotes(value: string): string {
  if (!value.includes("'")) return value;
  return value.split("'").join("''");
}

export function quoteString(value?: string | null): string {
  if (value === null || value === undefined) return 'NULL';
  return `'${escapeSingleQuotes(String(value))}'`;
}
