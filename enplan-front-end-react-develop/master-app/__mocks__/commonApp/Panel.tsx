import React from 'react';

export default function Panel(props: any) {
  return (
    <div data-testid="panel">
      <div data-testid="panel-title">{props.title}</div>
      <button data-testid="reset" onClick={props.onReset}>Reset</button>
      <button data-testid="submit" onClick={props.onSubmit} disabled={props.submitButtonDisabled}>Add</button>
      <button data-testid="close" onClick={props.onClose}>Close</button>
      <div data-testid="panel-children">{props.children}</div>
    </div>
  );
}
