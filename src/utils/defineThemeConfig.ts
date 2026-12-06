import type { ImageMetadata } from 'astro'

export type NavigationItem = {
  label: string
  href: string
  icon: string
  showUnreadCount?: boolean
  excludeFromLauncher?: boolean
}

export type ThemeConfig = {
  name: string
  id: string
  tagline?: string
  logo?: ImageMetadata | null
  seo: {
    title: string
    subtitle?: string
    description?: string
    author?: string
    image?: ImageMetadata | string | null
  }
  colors: {
    primary: string
    secondary: string
    neutral: string
    outline: string
  }
  navigation: {
    darkmode?: boolean
    highContrast?: boolean
    reducedMotion?: boolean
    items: NavigationItem[]
    secondaryItems: NavigationItem[]
  }
}

const defaultConfig: Omit<ThemeConfig, 'name' | 'id'> = {
  tagline: '',
  logo: null,
  seo: {
    title: 'My Dashboard',
    description: 'A dashboard built with Accessible Astro Dashboard',
    author: '',
    image: null,
  },
  colors: {
    primary: '#d648ff',
    secondary: '#00d1b7',
    neutral: '#b9bec4',
    outline: '#ff4500',
  },
  navigation: {
    darkmode: true,
    highContrast: true,
    reducedMotion: true,
    items: [],
    secondaryItems: [],
  },
}

export function defineThemeConfig(config: ThemeConfig): ThemeConfig {
  return {
    ...defaultConfig,
    ...config,
    seo: { ...defaultConfig.seo, ...config.seo },
    colors: { ...defaultConfig.colors, ...config.colors },
    navigation: { ...defaultConfig.navigation, ...config.navigation },
  }
}
