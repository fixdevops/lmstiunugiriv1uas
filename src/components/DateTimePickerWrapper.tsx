/**
 * Native wrapper untuk DateTimePicker.
 * Di iOS/Android, render DateTimePicker asli.
 */
import React from 'react';
import RNDateTimePicker from '@react-native-community/datetimepicker';

const DateTimePickerWrapper = (props: React.ComponentProps<typeof RNDateTimePicker>) => {
  return <RNDateTimePicker {...props} />;
};

export default DateTimePickerWrapper;
