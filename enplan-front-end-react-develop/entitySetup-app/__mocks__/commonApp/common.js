const React = require('react');

function MockToggle({ handleToggle, disabled, isOn }) {
  return React.createElement('button', { role: 'switch', 'data-testid': 'mock-toggle-switch', 'aria-checked': isOn, disabled, onClick: () => handleToggle && handleToggle() });
}
MockToggle.displayName = 'MockToggle';

function MockAction({ text, onClick, disabled, sx }) {
  return React.createElement('button', { 'data-testid': 'mock-action-button', onClick: () => onClick && onClick(), disabled, sx }, text);
}
MockAction.displayName = 'MockAction';

function ToggleActionCard(props) {
  const { id, data, onToggle, onAction, isEnabled, isEditable, actionProps, footer } = props || {};
  const toggleHandle = onToggle ? (() => onToggle(data && data.id, !(data && data.isEnabled))) : undefined;
  // Include a MockCard wrapper so tests that search for MockCard find it
  function MockCard({ content, ...cprops }) {
    const { id, data } = cprops || {};
    return React.createElement('div', { 'data-testid': 'mock-card', 'data-id': id, 'data-data': data ? JSON.stringify(data) : undefined },
      React.createElement('div', null, content)
    );
  }
  MockCard.displayName = 'MockCard';

  const cardProps = { id, data };
  return React.createElement(MockCard, cardProps,
    React.createElement('div', { 'data-testid': 'mock-toggle-action-card' },
      React.createElement(MockToggle, { handleToggle: toggleHandle, disabled: !isEditable, isOn: isEnabled }),
      React.createElement(MockAction, { text: actionProps && actionProps.text, onClick: onAction, disabled: actionProps && actionProps.disabled }),
      footer || null
    )
  );
}

module.exports = { ToggleActionCard };
