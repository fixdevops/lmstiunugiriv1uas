const React = require('react');

const Ionicons = ({ name, size, color }) =>
  React.createElement('View', { testID: `icon-${name}` });

module.exports = { Ionicons };
