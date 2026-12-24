const theme = new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light'
Scalar.createApiReference('#app', {
  url: '/openapi.json',
  theme: 'default',
  forceDarkModeState: theme,
  hideDarkModeToggle: true,
  hideTestRequestButton: true, // examples only: keys are not typed into the docs site
  hideClientButton: true,
  withDefaultFonts: false,
  telemetry: false,
  showDeveloperTools: 'never',
  defaultOpenAllTags: false,
  agent: { disabled: true },
  mcp: { disabled: true },
  metaData: { title: 'WebRobot API reference' },
})
