export const PLATFORM_TOKENS = {
  colors: {
    bgMain: '#090909',
    bgSecondary: '#101010',
    bgElevated: '#151515',
    bgCard: '#181818',
    textPrimary: '#F5F5F5',
    textSecondary: '#A3A3A3',
    textMuted: '#737373',
    border: 'rgba(255, 255, 255, 0.10)',
    borderSubtle: 'rgba(255, 255, 255, 0.06)',
    borderStrong: 'rgba(255, 255, 255, 0.20)',
    accent: '#8B5CF6',
    accentSoft: 'rgba(139, 92, 246, 0.12)',
    accentBorder: 'rgba(139, 92, 246, 0.35)',
    accentText: '#C4B5FD',
    ready: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444'
  },
  fonts: {
    sans: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
  },
  breakpoints: {
    mobile: 640,
    tablet: 960,
    laptop: 1180,
    desktop: 1440
  },
  readingWidths: {
    focused: 780,
    wide: 1040
  },
  zIndex: {
    stickyToolbar: 35,
    header: 500,
    drawerBackdrop: 1040,
    drawer: 1050,
    commandModal: 1200
  }
} as const;

