const React = require('react');

module.exports = {
  __esModule: true,
  default: (props) => {
    const safeProps = {};
    if (props.onClick) safeProps.onClick = props.onClick;
    if (props.ariaLabel) safeProps['aria-label'] = props.ariaLabel;
    return React.createElement('button', safeProps, 'x');
  }
};
