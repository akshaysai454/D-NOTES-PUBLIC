import { extendTheme, type ThemeConfig } from '@chakra-ui/react'

const config: ThemeConfig = {
  initialColorMode: 'dark',
  useSystemColorMode: false,
}

const colors = {
  brand: {
    50:  '#ede9fe',
    100: '#ddd6fe',
    200: '#c4b5fd',
    300: '#a78bfa',
    400: '#8b5cf6',
    500: '#7c3aed',
    600: '#6d28d9',
    700: '#5b21b6',
    800: '#4c1d95',
    900: '#2e1065',
  },
  surface: {
    50:  '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    700: '#1e293b',
    800: '#0f172a',
    900: '#020617',
  },
}

const fonts = {
  heading: `'Inter', -apple-system, sans-serif`,
  body:    `'Inter', -apple-system, sans-serif`,
}

const styles = {
  global: {
    body: {
      bg: 'surface.900',
      color: 'whiteAlpha.900',
    },
  },
}

const components = {
  Button: {
    defaultProps: { colorScheme: 'brand' },
    variants: {
      solid: {
        bg: 'brand.500',
        color: 'white',
        _hover: { bg: 'brand.600', transform: 'translateY(-1px)', boxShadow: 'lg' },
        _active: { bg: 'brand.700' },
        transition: 'all 0.2s',
      },
      ghost: {
        _hover: { bg: 'whiteAlpha.100' },
      },
    },
  },
  Card: {
    baseStyle: {
      container: {
        bg: 'surface.800',
        border: '1px solid',
        borderColor: 'whiteAlpha.100',
        borderRadius: 'xl',
        overflow: 'hidden',
        transition: 'all 0.2s',
        _hover: { borderColor: 'brand.500', transform: 'translateY(-2px)', boxShadow: '0 0 20px rgba(124,58,237,0.2)' },
      },
    },
  },
  Input: {
    variants: {
      filled: {
        field: {
          bg: 'whiteAlpha.50',
          borderColor: 'whiteAlpha.200',
          _hover: { bg: 'whiteAlpha.100', borderColor: 'brand.400' },
          _focus: { bg: 'whiteAlpha.100', borderColor: 'brand.500', boxShadow: '0 0 0 1px var(--chakra-colors-brand-500)' },
        },
      },
    },
    defaultProps: { variant: 'filled' },
  },
  Textarea: {
    variants: {
      filled: {
        bg: 'whiteAlpha.50',
        borderColor: 'whiteAlpha.200',
        _hover: { bg: 'whiteAlpha.100', borderColor: 'brand.400' },
        _focus: { bg: 'whiteAlpha.100', borderColor: 'brand.500', boxShadow: '0 0 0 1px var(--chakra-colors-brand-500)' },
      },
    },
    defaultProps: { variant: 'filled' },
  },
  Modal: {
    baseStyle: {
      dialog: {
        bg: 'surface.800',
        border: '1px solid',
        borderColor: 'whiteAlpha.100',
      },
      overlay: { bg: 'blackAlpha.700', backdropFilter: 'blur(4px)' },
    },
  },
  Table: {
    variants: {
      simple: {
        th: { borderColor: 'whiteAlpha.100', color: 'whiteAlpha.600', fontWeight: '600', textTransform: 'uppercase', fontSize: 'xs', letterSpacing: 'wider' },
        td: { borderColor: 'whiteAlpha.50' },
        tr: { _hover: { bg: 'whiteAlpha.50', transition: 'background 0.15s' } },
      },
    },
  },
}

const theme = extendTheme({ config, colors, fonts, styles, components })

export default theme
