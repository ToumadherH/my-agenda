import { TextStyle } from 'react-native';
import Colors from './Colors';

export const FontFamily = {
  brand: 'Caveat_600SemiBold',
  regular: 'NunitoSans_400Regular',
  semiBold: 'NunitoSans_600SemiBold',
  bold: 'NunitoSans_700Bold',
};

export const Typography: Record<string, TextStyle> = {
  displayBrand: {
    fontFamily: FontFamily.brand,
    fontSize: 32,
    lineHeight: 38,
    color: Colors.onSurface,
  },
  displayBrandLarge: {
    fontFamily: FontFamily.brand,
    fontSize: 44,
    lineHeight: 48,
    color: Colors.onSurface,
  },
  headlineLg: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.5,
    color: Colors.onSurface,
  },
  headlineMd: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
    color: Colors.onSurface,
  },
  headlineSm: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: Colors.onSurface,
  },
  bodyLg: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.onSurface,
  },
  bodyMd: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.onSurface,
  },
  bodySm: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.outline,
  },
  labelLg: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: Colors.onSurface,
  },
  labelMd: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    color: Colors.onSurface,
  },
  labelCaps: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: Colors.outline,
  },
};

export default Typography;
