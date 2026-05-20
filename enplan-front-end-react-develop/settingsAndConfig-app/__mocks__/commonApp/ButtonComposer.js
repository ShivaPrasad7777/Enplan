const React = require('react');

function ButtonComposer(props) {
  return React.createElement('div', { 'data-testid': 'mock-button-composer' }, props && props.children);
}

function ComposerButton(props) {
  const { children, ...rest } = props || {};
  return React.createElement('button', { 'data-testid': 'composer-button', ...rest }, children);
}

module.exports = ButtonComposer;
module.exports.ComposerButton = ComposerButton;
module.exports.__esModule = true;
module.exports.default = ButtonComposer;
