import React from 'react';
import TextField from './TextField';

type Props = React.ComponentProps<typeof TextField>;

const ReadOnlyTextField: React.FC<Props> = (props) => {
  return <TextField {...props} readOnly={true} required={false} />;
};

export default ReadOnlyTextField;
