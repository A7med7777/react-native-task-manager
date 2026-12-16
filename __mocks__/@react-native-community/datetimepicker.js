// Native date picker stand-in: a View carrying the picker's props so tests can fire its callbacks.
const React = require('react');
const { View } = require('react-native');

module.exports = function MockDateTimePicker(props) {
  return React.createElement(View, { testID: 'native-date-picker', ...props });
};
