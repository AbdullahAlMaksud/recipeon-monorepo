import { StyleSheet } from 'react-native-unistyles';

import { appThemes, breakpoints, type AppBreakpoints, type AppThemes } from './theme';

/* eslint-disable @typescript-eslint/no-empty-object-type -- Unistyles' documented module-augmentation pattern */
declare module 'react-native-unistyles' {
  export interface UnistylesThemes extends AppThemes {}
  export interface UnistylesBreakpoints extends AppBreakpoints {}
}

StyleSheet.configure({
  themes: appThemes,
  breakpoints,
  settings: {
    // Follow the phone's light/dark setting automatically.
    adaptiveThemes: true,
  },
});
