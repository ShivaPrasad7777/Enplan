export type RowParser<T = any> = (row: any) => T;

// Minimal row parser factory: returns a parser that maps known fields or returns row as-is.
export function createRowParser<T = any>(mapping?: { [key: string]: string }): RowParser<T> {
  return (row: any) => {
    if (!mapping || typeof row !== 'object' || row == null) return row as T;
    const parsed: any = {};
    for (const key of Object.keys(mapping)) {
      const target = mapping[key];
      parsed[target] = row[key];
    }
    return parsed as T;
  };
}

export default createRowParser;
