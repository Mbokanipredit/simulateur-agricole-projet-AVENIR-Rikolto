import { config as configBase } from '@tamagui/config/v3';
import { createTamagui } from 'tamagui';

const appFontFamily =
  "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export const tamaguiConfig = createTamagui({
  ...configBase,
  fonts: {
    ...configBase.fonts,
    heading: {
      ...configBase.fonts.heading,
      family: appFontFamily,
    },
    body: {
      ...configBase.fonts.body,
      family: appFontFamily,
    },
  },
});

export type AppTamaguiConfig = typeof tamaguiConfig;

declare module 'tamagui' {
  interface TamaguiCustomConfig extends AppTamaguiConfig {}
}

export default tamaguiConfig;

