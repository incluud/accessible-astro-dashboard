import { defineThemeConfig } from '@utils/defineThemeConfig'
import logoImage from '@assets/img/logo.svg'

export default defineThemeConfig({
  name: 'Accessible Astro',
  id: 'dashboard',
  tagline: 'Dashboard theme for Astro',
  logo: logoImage,
  seo: {
    title: 'Accessible Astro Dashboard',
    description:
      'An accessible dashboard theme for Astro with a login page, data tables, drawers, toasts and a launcher, built on WCAG 2.2 AA.',
    author: 'Incluud',
    image: '/social-preview-image.png',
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
    items: [
      { label: 'Home', icon: 'lucide:house', href: '/' },
      { label: 'Users', icon: 'lucide:users', href: '/users' },
      { label: 'Projects', icon: 'lucide:folder-tree', href: '/projects' },
      { label: 'Messages', icon: 'lucide:mail', href: '/messages' },
      { label: 'Media', icon: 'lucide:image', href: '/media' },
    ],
    secondaryItems: [
      { label: 'Notifications', icon: 'lucide:bell', href: '/notifications', showUnreadCount: true },
      { label: 'Settings', icon: 'lucide:settings', href: '/settings' },
      { label: 'Logout', icon: 'lucide:log-out', href: '/logout' },
    ],
  },
})
