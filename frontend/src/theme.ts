import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

/**
 * Cool hangar greys with a deep blue for actions. The aircraft wears the desert camouflage of the
 * F-16I and is the only warm thing on the screen, so the eye goes to it first.
 */
export const system = createSystem(
  defaultConfig,
  defineConfig({
    globalCss: {
      html: { colorScheme: 'light' },
      body: { bg: 'page', color: 'ink', lineHeight: 1.45 },
    },
    theme: {
      tokens: {
        fonts: {
          heading: { value: "'IBM Plex Sans Hebrew', system-ui, sans-serif" },
          body: { value: "'IBM Plex Sans Hebrew', system-ui, sans-serif" },
        },
        colors: {
          brand: {
            50: { value: '#eef4f8' },
            100: { value: '#d6e4ee' },
            200: { value: '#aecbde' },
            300: { value: '#7ea9c6' },
            400: { value: '#4b82a7' },
            500: { value: '#2b648b' },
            600: { value: '#1d4f73' },
            700: { value: '#173f5f' },
            800: { value: '#12324b' },
            900: { value: '#0e2638' },
            950: { value: '#081823' },
          },
        },
      },
      semanticTokens: {
        colors: {
          page: { value: '#e6ebed' },
          ink: { value: '#16252d' },
          'ink.muted': { value: '#52646d' },
          line: { value: '#c8d2d6' },
          brand: {
            solid: { value: '{colors.brand.700}' },
            contrast: { value: 'white' },
            fg: { value: '{colors.brand.700}' },
            muted: { value: '{colors.brand.100}' },
            subtle: { value: '{colors.brand.50}' },
            emphasized: { value: '{colors.brand.200}' },
            focusRing: { value: '{colors.brand.500}' },
            border: { value: '{colors.brand.300}' },
          },
        },
      },
    },
  }),
);
