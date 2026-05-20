module.exports = {
  createEllipsisCellRenderer: () => (params) => `<ellipsis>${(params && params.value) || ''}</ellipsis>`
};
