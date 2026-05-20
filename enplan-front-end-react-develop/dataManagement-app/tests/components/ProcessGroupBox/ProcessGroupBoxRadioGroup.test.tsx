import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { ProcessGroupBoxRadioGroup } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxRadioGroup';

describe('ProcessGroupBoxRadioGroup', () => {
  it('renders with Yes selected and responds to clicks and input changes', () => {
    const onChange = jest.fn();
    const { getByText, container, rerender } = render(
      <ProcessGroupBoxRadioGroup name="test" value="Yes" onChange={onChange} yesId="y1" noId="n1" />
    );

    const yesLabel = getByText('Yes');
    const noLabel = getByText('No');
    const yesInput = container.querySelector('#y1') as HTMLInputElement;
    const noInput = container.querySelector('#n1') as HTMLInputElement;

    // initial checked states
    expect(yesInput.checked).toBe(true);
    expect(noInput.checked).toBe(false);

    // clicking No label should call onChange('No')
    fireEvent.click(noLabel);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('No');

    onChange.mockClear();

    // re-render as 'No' and verify checked states
    rerender(<ProcessGroupBoxRadioGroup name="test" value="No" onChange={onChange} yesId="y1" noId="n1" />);
    expect(yesInput.checked).toBe(false);
    expect(noInput.checked).toBe(true);

    // clicking Yes label should call onChange('Yes')
    fireEvent.click(yesLabel);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('Yes');
  });

  it('does not call onChange when disabled and label clicked', () => {
    const onChange = jest.fn();
    const { getByText, container } = render(
      <ProcessGroupBoxRadioGroup name="test2" value="No" onChange={onChange} disabled yesId="y2" noId="n2" />
    );

    const yesLabel = getByText('Yes');
    const noInput = container.querySelector('#n2') as HTMLInputElement;

    fireEvent.click(yesLabel);
    expect(onChange).not.toHaveBeenCalled();

    // click on disabled input should not call onChange
    fireEvent.click(noInput);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('typography onClick only triggers when not disabled and styles change', () => {
    const onChange = jest.fn();
    const { getByText, container, rerender } = render(
      <ProcessGroupBoxRadioGroup name="test3" value="Yes" onChange={onChange} yesId="y3" noId="n3" />
    );

    const yesLabel = getByText('Yes');
    const noLabel = getByText('No');
    const yesInput = container.querySelector('#y3') as HTMLInputElement;
    const noInput = container.querySelector('#n3') as HTMLInputElement;

    // clicking yes/no labels should invoke onChange when enabled
    fireEvent.click(noLabel);
    expect(onChange).toHaveBeenCalledWith('No');
    onChange.mockClear();

    fireEvent.click(yesLabel);
    expect(onChange).toHaveBeenCalledWith('Yes');
    onChange.mockClear();

    // styles are present on inputs as inline style cursor
    expect(yesInput.style.cursor).toBe('pointer');
    expect(noInput.style.cursor).toBe('pointer');

    // rerender as disabled and verify style/opacity via Typography element attributes
    rerender(<ProcessGroupBoxRadioGroup name="test3" value="Yes" onChange={onChange} disabled yesId="y3" noId="n3" />);

    const yesTypo = getByText('Yes');
    const noTypo = getByText('No');
    // clicking when disabled should not call
    fireEvent.click(noTypo);
    expect(onChange).not.toHaveBeenCalled();

    // inputs should have not-allowed cursor
    expect((container.querySelector('#y3') as HTMLInputElement).style.cursor).toBe('not-allowed');
    expect((container.querySelector('#n3') as HTMLInputElement).style.cursor).toBe('not-allowed');
  });
});
