
export default function MultiSelectField(props: any) {
  const { value, onChange, options = [], multiple = true, 'data-testid': dataTestId = 'multi-select' } = props;

  return (
    <select
      multiple={multiple}
      data-testid={dataTestId}
      value={value}
      onChange={(e) => {
        const values = Array.from((e.target as HTMLSelectElement).selectedOptions, (opt) => opt.value);
        onChange && onChange(values);
      }}
    >
      {options.map((opt: any) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}
