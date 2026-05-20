import React from 'react';

type Props = {
  length?: number;
  value?: string;
  onChange?: (v: string) => void;
  autoFocus?: boolean;
  name?: string;
};

const OtpField: React.FC<Props> = ({ value = '', onChange = () => {}, autoFocus, name }) => {
  return (
    <input
      data-testid="otp-input"
      name={name}
      value={value}
      autoFocus={autoFocus}
      onChange={(e) => onChange((e.target as HTMLInputElement).value)}
    />
  );
};

export default OtpField;
import React from 'react';

type Props = {
  length?: number;
  value?: string;
  onChange?: (v: string) => void;
  autoFocus?: boolean;
  name?: string;
};

const OtpField: React.FC<Props> = ({ value = '', onChange = () => {}, autoFocus, name }) => {
  return (
    <input
      data-testid="otp-input"
      name={name}
      value={value}
      autoFocus={autoFocus}
      onChange={(e) => onChange((e.target as HTMLInputElement).value)}
    />
  );
};

export default OtpField;
import React from 'react';

export default function OtpField({ value, onChange, name }: any) {
  return (
    <input data-testid="otp" name={name} value={value} onChange={(e: any) => onChange(e.target.value)} />
  );
}
