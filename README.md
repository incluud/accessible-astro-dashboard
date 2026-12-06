# Accessible Astro Dashboard

<img width="1200" height="627" alt="Accessible Astro Dashboard preview" src="https://github.com/user-attachments/assets/898a81bd-3ba9-4c99-8a92-5660b1688a02" /><br>

[![Built with Astro](https://astro.badg.es/v2/built-with-astro/small.svg)](https://astro.build)

A ready-to-use, accessibility-focused Astro dashboard theme. Built with modern web standards and WCAG 2.2 AA guidelines in mind, it provides a foundation for inclusive dashboard interfaces. Features server-side rendering with Netlify, demo authentication with protected routes, Tailwind CSS 4, and reusable Accessible Astro components. Includes data tables, project briefs, messages, media, notifications, and settings, plus a command launcher with dark mode, high contrast, and reduced motion preferences.

[![LIVE DEMO](https://img.shields.io/badge/LIVE_DEMO-4ECCA3?style=for-the-badge&logo=astro&logoColor=black)](https://accessible-astro-dashboard.incluud.dev/) &nbsp;
[![DOCUMENTATION](https://img.shields.io/badge/DOCUMENTATION-A682FF?style=for-the-badge&logo=astro&logoColor=black)](https://accessible-astro.incluud.dev/) &nbsp;
[![Sponsor on Open Collective](https://img.shields.io/badge/Open%20Collective-7FADF2?style=for-the-badge&logo=opencollective&logoColor=white)](https://opencollective.com/incluud) &nbsp;

## Our mission

> Provide developers with accessible, easy-to-use components that make building inclusive web applications simpler and faster, without compromising on customization or performance.

## (Accessibility) Features

- Astro 7 with server-side rendering and the Netlify adapter
- Demo authentication middleware with login, logout, and protected dashboard routes
- Tailwind CSS 4 with the Vite plugin
- Strict TypeScript configuration and path aliases
- Prettier integration with Astro, CSS ordering, and Tailwind plugins
- ESLint integration with strict accessibility settings for `eslint-plugin-jsx-a11y-x`
- MDX content collections for project briefs
- Modern OKLCH color system with palettes derived from brand colors
- Atkinson Hyperlegible typography
- Lucide icon set via `astro-icon`
- Semantic landmarks, skip link, and visible keyboard focus indicators
- Responsive dashboard navigation
- Command launcher with keyboard navigation (Cmd/Ctrl+K)
- Dark mode, high contrast, and reduced motion preferences with system preference support
- Searchable, sortable data tables and drawers for project briefs
- Form components and toast notifications from `accessible-astro-components`
- Page metadata through `SiteMeta.astro`
- Astro view transitions with focus management after navigation
- Reduced-motion support for animations
- SCSS utilities, logical properties, and CSS custom properties
- Custom 404 page

## Getting started

Use Node.js 24.22.3 or newer and npm 11.17.0 or newer. If you use nvm, run `nvm install` and `nvm use` to select the version pinned in `.nvmrc`.

Clone this theme locally and run any of the following commands in your terminal:

| Command                | Action                                      |
| :--------------------- | :------------------------------------------ |
| `npm install`          | Installs dependencies                       |
| `npm run dev`          | Starts local dev server at `localhost:4321` |
| `npm run build`        | Build your production site to `./dist/`     |
| `npm run preview`      | Build and preview Netlify output locally    |
| `npm run lint`         | Check source code and accessibility rules   |
| `npm run check`        | Check Astro and TypeScript diagnostics      |
| `npm run test:deps`    | Check for unused direct dependencies        |
| `npm run test:a11y`    | Scan SSR pages and verify demo auth         |
| `npm run format`       | Format the project                          |
| `npm run format:check` | Check formatting without changing files     |

`npm run preview` runs the project-installed [Netlify `serve` command](https://cli.netlify.com/commands/serve/), which builds the production site and serves the Netlify output locally. Netlify CLI is installed with the other development dependencies. This command does not watch for changes; stop and restart it to rebuild. Use `npm run preview -- --offline` to disable features that require network access. The Netlify SSR adapter does not support `astro preview`.

Use Astro's `<Image>` or `<Picture>` components with imported images from `src/assets/images/` for page content. Files in `public/` are copied as-is; optimize static public images before committing them. The supplied public PNGs are already optimized.

## Theme configuration

Edit `theme.config.ts` to customize the Dashboard:

- `name`, `tagline`, and `logo` control the visible branding. Set `logo` to `null` for text-only branding.
- `seo` supplies default titles, descriptions, author, and social image. Images can be imported Astro assets or URL strings; individual pages can still override layout metadata.
- `colors` supplies the four brand colors used by the existing OKLCH palettes.
- `navigation.items` and `navigation.secondaryItems` supply the sidebar and launcher links. Use `excludeFromLauncher` to keep a link out of the launcher, and `showUnreadCount` on the secondary notifications link to display its live unread badge.
- `navigation.darkmode`, `highContrast`, and `reducedMotion` control which launcher preference switches are shown. System preference controllers remain active.
- `id` is the prefix shared by the launcher and its trigger.

The config is typed through `src/utils/defineThemeConfig.ts`. It configures presentation; protected routes and demo authentication remain in `src/middleware.ts`.

## Quality checks

Contributor tooling lives in the private `packages/qa` npm workspace. Install dependencies from the repository root with `npm ci`.

Before running `npm run test:a11y` for the first time, install its browser:

```bash
npx playwright install chromium
```

The scan starts and stops its own local Astro development server to exercise SSR and the real demo login flow. It checks all current Astro page routes and the invalid-login state with axe in light and dark mode, and verifies protected-route redirects and logout. It fails on detected WCAG A/AA violations or authentication failures; automated scans do not replace keyboard and screen-reader testing.

This checks development SSR behavior. Run `npm run build` separately to verify the Netlify production build; the scan does not run Netlify functions.

GitHub Actions runs these checks on pull requests, pushes to `main`, and manual dispatch. The CI workflow uses the pinned Node version, a clean npm install, formatting, linting, type and dependency checks, the Netlify build, and the authenticated SSR accessibility scan with Chromium.

## Release preparation

Pushes to `main` and manual dispatch run `.github/workflows/prepare_releases.yml`. The workflow uses git-cliff and `cliff.toml` to generate unreleased notes from the Git history, then prepares a draft **Next Release** for the rolling `latest` tag at the triggering commit. It removes the previous `latest` tag before preparing the draft. Review the notes and publish the release manually when ready; the workflow does not publish it automatically.

## Demo authentication

Open `/login` after starting the development server and use:

- **Email**: `admin@astro.demo`
- **Password**: `Astronaut570`

The middleware protects `/`, `/users`, `/projects`, `/messages`, `/media`, `/notifications`, and `/settings`. Navigate to `/logout` to clear the session.

**For demonstration only:** the middleware uses hardcoded credentials and a simple authentication cookie. Replace it with a production authentication service before using the theme for real accounts.

## Accessible Astro ecosystem

The Accessible Astro ecosystem is a collection of projects that are designed to help you build accessible web applications. It includes:

- [Accessible Astro Starter](https://github.com/incluud/accessible-astro-starter): Fully accessible starter for kickstarting Astro projects, with Tailwind.
- [Accessible Astro Components](https://github.com/incluud/accessible-astro-components/): Library of reusable, accessible components built for Astro.
- [Accessible Astro Dashboard](https://github.com/incluud/accessible-astro-dashboard/): User-friendly dashboard interface with a login screen and widgets.
- [Accessible Astro Launcher](https://github.com/incluud/accessible-astro-launcher): Command palette/launcher component for Astro projects.
- [Accessible Astro Docs](https://github.com/incluud/accessible-astro-docs): Comprehensive documentation for all Accessible Astro projects.
- [Color Contrast Checker](https://github.com/incluud/color-contrast-checker): WCAG-compliant color contrast checker with design system token generation.

Check out our [roadmap](https://github.com/orgs/incluud/projects/4/views/1) to see what's coming next!

## Contributing

We welcome contributions to improve the dashboard! You can help by:

1. [Filing an issue](https://github.com/incluud/accessible-astro-dashboard/issues)
2. [Submitting a pull request](https://github.com/incluud/accessible-astro-dashboard/pulls)
3. [Starting a discussion](https://github.com/incluud/accessible-astro-dashboard/discussions)
4. [Supporting on Open Collective](https://opencollective.com/incluud)

## Support this project

Your support helps us cover basic costs and continue building accessible solutions for the Astro ecosystem. By becoming a sponsor, you're not just supporting code – you're helping create a more inclusive web for everyone. Every contribution, big or small, helps maintain and improve these accessibility-focused tools.

[![Sponsor on Open Collective](https://img.shields.io/badge/Open%20Collective-7FADF2?style=for-the-badge&logo=opencollective&logoColor=white)](https://opencollective.com/incluud)

## Together we make a difference

We want to express our heartfelt gratitude to everyone who contributes to making the web more accessible:

- **The Astro team** for creating an amazing static site generator and the wonderful Starlight theme
- **Our contributors** who dedicate their time and expertise to improve these tools
- [**Niek Derksen**](https://niekderksen.nl) for conducting comprehensive accessibility audits to ensure WCAG compliance
- **Our sponsors** who help make this project sustainable
- **The web community** for embracing and promoting web accessibility
- **You, the developer** for choosing to make your projects more accessible

<a href="https://github.com/incluud/accessible-astro-dashboard/graphs/contributors">
  <img alt="Accessible Astro Dashboard contributors" src="https://contrib.rocks/image?repo=incluud/accessible-astro-dashboard" />
</a><br /><br />

Together, we're not just building documentation or components – we're creating a more inclusive and accessible web for everyone. Every contribution, whether it's code, documentation, bug reports, or feedback, helps move us closer to this goal. ✨

Remember: Accessibility is not a feature, it's a fundamental right. Thank you for being part of this journey!
