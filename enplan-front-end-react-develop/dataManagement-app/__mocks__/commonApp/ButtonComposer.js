const React = require('react');

function ButtonComposer({ buttons }) {
  return React.createElement(
    'div',
    null,
    Array.isArray(buttons)
      ? buttons.map((b) => {
          const reserved = new Set(['icon', 'text', 'tooltip', 'variant', 'sx', 'contentSx', 'textSx']);
          const extraKeys = Object.keys(b).filter((k) => !reserved.has(k)).sort();
          const testId = `btn-${b.tooltip || b.id}`;
          return React.createElement(
            'div',
            {
              key: b.tooltip || b.id,
              'data-testid': testId,
              'data-extra': JSON.stringify(extraKeys),
              'data-disabled': b.disabled ? 'true' : 'false',
            },
            // render icon element if present so tests can inspect image elements
            b.icon || null,
            // render tooltip text when provided so tests can inspect dynamic tooltip
            b.tooltip || String(b.text)
          );
        })
      : null
  );
}

module.exports = ButtonComposer;
