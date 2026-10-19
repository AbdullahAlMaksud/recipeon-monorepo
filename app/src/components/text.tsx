import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { StyleSheet, type UnistylesVariants } from 'react-native-unistyles';

type Props = RNTextProps & UnistylesVariants<typeof styles>;

/** The one text component: size / tone / weight come from the theme. */
export function Text({ size, tone, weight, style, ...rest }: Props) {
  styles.useVariants({ size, tone, weight });
  return <RNText style={[styles.text, style]} {...rest} />;
}

const styles = StyleSheet.create((theme) => ({
  text: {
    variants: {
      size: {
        default: { fontSize: 16, lineHeight: 26 },
        caption: { fontSize: 12, lineHeight: 18 },
        small: { fontSize: 14, lineHeight: 22 },
        body: { fontSize: 16, lineHeight: 26 },
        lead: { fontSize: 18, lineHeight: 28 },
        title: { fontSize: 22, lineHeight: 32 },
        heading: { fontSize: 30, lineHeight: 42 },
      },
      tone: {
        default: { color: theme.colors.text },
        muted: { color: theme.colors.textMuted },
        primary: { color: theme.colors.primary },
        onPrimary: { color: theme.colors.onPrimary },
        success: { color: theme.colors.success },
        danger: { color: theme.colors.danger },
      },
      weight: {
        default: { fontFamily: theme.fonts.regular },
        regular: { fontFamily: theme.fonts.regular },
        medium: { fontFamily: theme.fonts.medium },
        semibold: { fontFamily: theme.fonts.semibold },
        bold: { fontFamily: theme.fonts.bold },
      },
    },
  },
}));
