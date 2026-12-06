# Accessible Astro Dashboard

An accessible dashboard theme for Astro with authentication and server-side rendering, built with WCAG 2.2 AA guidelines in mind.

## Project Overview

- **Type**: Dashboard theme with authentication and protected routes
- **Output Mode**: SSR (server-side rendering)
- **Adapter**: Netlify (`@astrojs/netlify`)
- **Homepage**: https://accessible-astro-dashboard.incluud.dev/
- **Repository**: https://github.com/incluud/accessible-astro-dashboard

Check `package.json` for current version and all dependencies.

### Key Dependencies

- `astro` - Framework (Astro 7.x, Node 24+ — see `.nvmrc`)
- `accessible-astro-components` - Core component library
- `accessible-astro-launcher` - Command launcher and preference controls
- `tailwindcss` - Styling (v4.x with Vite plugin)
- `@astrojs/mdx` - MDX support
- `@astrojs/netlify` - Netlify SSR adapter
- `netlify-cli` - Local production preview through `npm run preview`
- `astro-icon` - Icon system (using Lucide icon set)
- ESLint with `eslint-plugin-jsx-a11y-x` - Accessibility linting
- Prettier with Astro and Tailwind plugins - Code formatting

## Project Purpose

This is the **dashboard theme** of the Accessible Astro ecosystem:

- **Target Audience**: Developers building dashboards and administration interfaces
- **Features**: Protected routes, data tables, project briefs, messages, media, notifications, and settings
- **Showcase**: Demonstrates dashboard-oriented components from `accessible-astro-components`
- **Accessibility**: Use WCAG 2.2 AA as the contribution target and verify relevant behavior when making changes
- **Rendering**: Server-side rendering with the Netlify adapter and demo authentication middleware

## Authentication System

This project includes a simple demo authentication system via middleware:

- **Demo Credentials**:
  - Email: `admin@astro.demo`
  - Password: `Astronaut570`
- **Auth Cookie**: `auth-token` (httpOnly, secure on HTTPS, sameSite strict, 7-day expiry)
- **Protected Routes**: `/`, `/users`, `/projects`, `/messages`, `/media`, `/notifications`, `/settings`
- **Public Routes**: `/login`, `/404`
- **Logout**: Navigate to `/logout` to clear auth session

⚠️ **Important**: The authentication in `src/middleware.ts` is for demonstration purposes only. In production, use proper authentication services (Auth.js, Supabase, Firebase Auth, etc.).

## Dev Environment Setup

Use Node.js 24.22.3 or newer and npm 11.17.0 or newer. Run `nvm install` and `nvm use` to install and select the version pinned in `.nvmrc`.

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Start dev server**:

   ```bash
   npm run dev
   # or
   npm start
   ```

   Server starts at `http://localhost:4321`

3. **Build production site**:

   ```bash
   npm run build
   ```

   Output: `./dist/`

4. **Preview production build with the Netlify CLI**:

   ```bash
   npm run preview
   ```

   This runs the project-installed `netlify serve`, building and serving Netlify output locally. Netlify CLI is installed with the other development dependencies. Stop and restart the command after changes; it does not watch files. The Netlify SSR adapter does not support `astro preview`.

   The script runs from `scripts/` with `--cwd ..` to explicitly target the root Dashboard and avoid Netlify CLI selecting the private QA workspace. `netlify.toml` supplies the build command and publish directory. For an offline local preview, use `npm run preview -- --offline`.

### npm Installation Policy

- Commit `package-lock.json` and use `npm ci` for reproducible clean installs.
- `.npmrc` enables `strict-allow-scripts=true`.
- `package.json` lists version-pinned install-script approvals in `allowScripts`. When updating dependencies, review any new or changed install scripts and update these entries to match the lockfile before running a clean install.

### Workspace Development (Symlinked Components)

This project can work with locally linked `accessible-astro-components` and `accessible-astro-launcher`:

- The `astro.config.mjs` automatically detects symlinked packages
- When symlinks are detected, it enables:
  - Auto-reload on component changes
  - Filesystem access to parent directories
  - Symlink preservation in Vite

**To link local components**:

```bash
cd ../accessible-astro-components
npm link
cd ../accessible-astro-dashboard
npm link accessible-astro-components
```

### QA Workspace (`packages/qa`)

The private npm workspace supplies Astro Check, TypeScript, Playwright, and axe. Install from the repository root with `npm ci`; do not install the QA workspace separately.

- `npm run check`: Astro and TypeScript diagnostics
- `npm run test:deps`: Checks root direct dependency references, excluding generated output and workspace tooling
- `npm run test:a11y`: Starts a local Astro SSR development server, scans pages in light and dark mode, and verifies demo authentication; closes the server and browser after the run
- Install Chromium first with `npx playwright install chromium` (CI on Linux can use `--with-deps chromium`)

The dependency check keeps documented allowances for implicitly loaded tools. Remove unused direct dependencies rather than adding an allowance just to silence a failure.

The accessibility scan discovers `.astro` page routes. `/login` and `/404` are public; other page routes must redirect anonymous users. Update the scan when adding public pages or dynamic routes. It verifies invalid credentials, real UI login, authenticated pages, cookie flags, and logout. No axe rules or page elements are excluded.

The scan exercises development SSR, not the built Netlify functions. Keep `npm run build` as a separate production build check. Automated axe results do not establish WCAG conformance or replace manual keyboard and screen-reader testing.

### Continuous Integration

`.github/workflows/ci.yml` runs on pull requests, pushes to `main`, and manual dispatch. It uses `.nvmrc`, npm caching, `npm ci`, and the repository's formatting, lint, type, dependency, build, and authenticated SSR accessibility checks. Chromium and its Linux dependencies are installed before the scan.

The workflow has read-only repository permissions, cancels superseded runs for the same ref, and limits the job to 20 minutes. The accessibility script manages its own local server and demo login; no deployment or authentication secrets are required.

### Release Automation

`.github/workflows/prepare_releases.yml` follows the Starter's draft-release workflow. Pushes to `main` and manual dispatch check out full Git history, generate notes with git-cliff (`--unreleased --verbose`) using `cliff.toml`, remove the previous rolling `latest` tag, and prepare a draft **Next Release** targeting the triggering commit.

The workflow requires `contents: write` for release and tag operations and cancels superseded preparation runs. Publishing remains a manual action. Do not trigger the workflow, push tags, or publish a release as part of local validation unless explicitly requested.

## Code Style Guidelines

### TypeScript

- Strict mode enabled
- Path aliases configured for cleaner imports:
  - `@components` → `./src/components`
  - `@layouts` → `./src/layouts`
  - `@assets` → `./src/assets`
  - `@content` → `./src/content`
  - `@pages` → `./src/pages`
  - `@public` → `./public`
  - `@post-images` → `./public/posts`
  - `@project-images` → `./public/projects`
  - `@utils` → `./src/utils`
  - `@theme-config` → `./theme.config.ts`

The list above reflects Vite aliases in `astro.config.mjs`. `tsconfig.json` declares paths for `@components/*`, `@layouts/*`, `@assets/*`, `@utils/*`, and `@theme-config`, matching the Starter's shared TypeScript aliases.

### Formatting

- **Prettier** is configured with:
  - `prettier-plugin-astro`
  - `prettier-plugin-css-order`
  - `prettier-plugin-tailwindcss`
- Run formatting: `npm run format`; check formatting without changes: `npm run format:check`.

### Linting

- **ESLint** configured with:
  - `@typescript-eslint/eslint-plugin`
  - `eslint-plugin-astro`
  - `eslint-plugin-jsx-a11y-x` (strict accessibility rules)
- Run lint checks: `npm run lint`.

### Styling

- **Theme Configuration**: `theme.config.ts` owns brand colors; `DefaultLayout.astro` exposes them as CSS custom properties
- **Tailwind CSS v4** with Vite plugin
- **SCSS** with custom utilities in `src/assets/scss/`
- **Modern OKLCH** color system with palettes derived from brand colors
- Use logical properties (e.g., `inline-start` instead of `left`)
- Custom properties for theming
- **Atkinson Hyperlegible** font for improved readability

### Central Theme Configuration

- `theme.config.ts` uses the typed `defineThemeConfig()` helper in `src/utils/defineThemeConfig.ts`, following the Starter pattern.
- Branding (`name`, `tagline`, optional `logo`) is rendered by `Logo.astro`.
- `seo` supplies layout defaults; page props still override them. `SiteMeta.astro` resolves imported or URL-based social images and uses the configured title or optional subtitle as the title suffix.
- `colors` supplies primary, secondary, neutral, and outline colors. Keep palette calculations in SCSS; edit brand values in the config.
- Navigation is flat for this Dashboard: `items` and `secondaryItems` feed the sidebar and launcher in the same order. Keep notification counts in the notification data/state code; `showUnreadCount` opts the secondary notifications link into its badge.
- `excludeFromLauncher` hides a link only in the launcher. Preference flags control launcher switch visibility, not the underlying system preference controllers.
- `id` must produce a unique launcher ID; the launcher and trigger both derive `${id}-launcher` from it.
- This config does not define access control. Update `src/middleware.ts` separately when changing protected routes.

### Image Assets

- Import page images from `src/assets/images/` and render them with Astro's `<Image>` or `<Picture>` components.
- Files in `public/` are copied as-is. Optimize static public images before committing them; the build does not run a separate image compression integration.

## Accessibility Requirements

Use **WCAG 2.2 AA** as the accessibility target. When contributing:

### Essential Practices

1. **Semantic HTML**: Use appropriate elements (`<button>`, `<nav>`, `<main>`, etc.)
2. **Keyboard Navigation**: All interactive elements must be keyboard accessible
3. **Focus Indicators**: Never remove focus outlines without accessible alternatives
4. **Alt Text**: Provide meaningful alt text for images (or use `alt=""` for decorative images)
5. **Color Contrast**: Ensure text has 4.5:1 contrast (3:1 for large text)
6. **ARIA**: Only use ARIA when native HTML is insufficient
7. **Heading Hierarchy**: Maintain proper h1-h6 order
8. **Forms**: Use `<label>`, proper input types, and error messages
9. **Motion**: Respect `prefers-reduced-motion` for all animations

### Testing

- Test with keyboard only (no mouse)
- Test with screen readers (VoiceOver, NVDA, JAWS)
- Use ESLint's jsx-a11y rules to catch common issues
- Check color contrast ratios
- Verify `prefers-reduced-motion` is respected
- Test responsive design on mobile

## File Structure

```
src/
├── components/          # Custom dashboard components
│   ├── Navigation.astro
│   ├── LauncherConfig.astro
│   ├── LoginForm.astro
│   └── SiteMeta.astro
├── content/             # MDX content (projects)
├── layouts/
│   └── DefaultLayout.astro  # Shared dashboard and login layout
├── pages/               # File-based routes
│   ├── index.astro      # Dashboard overview
│   ├── login.astro      # Demo login
│   ├── projects.astro   # Project table and briefs
│   ├── notifications.astro
│   └── ... (users, messages, media, settings, 404)
├── assets/
│   ├── images/          # Static images
│   ├── img/             # SVG assets (logos, etc.)
│   └── scss/            # SCSS utility classes
├── styles/
│   └── tailwind.css     # Global Tailwind styles
├── utils/
│   └── defineThemeConfig.ts  # Typed theme configuration helper
├── middleware.ts        # Auth middleware (DEMO ONLY - see Security section)
├── content.config.ts    # Content collections config
└── env.d.ts             # Type definitions

theme.config.ts         # Branding, SEO, colors, navigation, and launcher controls

public/                  # Static assets (served as-is)
├── fonts/               # Atkinson Hyperlegible web fonts
└── favicon.svg
```

**Important**: The `middleware.ts` file contains demo authentication only. Replace with a proper auth service for production.

## Working with Components

### Using Accessible Astro Components

Import from the package:

```astro
---
import { Button, Modal, DarkMode } from 'accessible-astro-components'
---
```

### Creating Custom Components

- Place in `src/components/`
- Use semantic HTML
- Add proper ARIA attributes when needed
- Ensure keyboard accessibility
- Follow existing patterns in the codebase
- Import and use components from the package when possible

## Content Collections

The project uses Astro Content Collections for MDX content:

- **Projects**: `src/content/projects/`
- Schema defined in `src/content.config.ts`
- Use frontmatter for metadata
- Query with `getCollection()` API

### Adding Projects

Projects are MDX content in `src/content/projects/`:

1. Create a new `.mdx` file in `src/content/projects/`.
2. Add frontmatter following the schema in `src/content.config.ts`.
3. Write the project brief in MDX format.
4. Check the project table and brief drawer on `/projects`.

## Key Pages and Features

- **Dashboard (`index.astro`)**: Overview with quick links, statistics, and team information
- **Login (`login.astro`)**: Demo authentication form handled by middleware
- **Projects (`projects.astro`)**: Searchable, sortable project table and MDX brief drawers
- **Users, messages, media, notifications, and settings**: Dashboard component demonstrations with sample data

## Deployment

This project is configured for **Netlify** deployment with SSR:

`netlify.toml` records the build command and publish directory used by local previews and Netlify builds.

1. Build command: `npm run build`
2. Publish directory: `dist`
3. Netlify adapter handles server functions automatically
4. Environment variables (if needed):
   - Set via Netlify dashboard
   - Access via `import.meta.env`

### Build Configuration

- Site URL configured in `astro.config.mjs`: `site: 'https://accessible-astro-dashboard.incluud.dev'`
- `output: 'server'` and `@astrojs/netlify` provide SSR
- `compressHTML: true` compresses HTML output
- No sitemap or separate asset compression integration is configured
- Use `npm run preview` for production previews through Netlify CLI; `astro preview` is not supported by this adapter

## Security Considerations

⚠️ **Critical**: The authentication system is for demonstration purposes only.

### Demo Auth System

The `src/middleware.ts` file contains a simple authentication demo that:

- Uses hardcoded credentials (admin@astro.demo / Astronaut570)
- Stores auth state in a simple cookie
- Protects routes via middleware

**For Production**: Replace this with a proper authentication service:

- Auth.js (formerly NextAuth.js)
- Supabase Auth
- Firebase Auth
- Clerk
- Any OAuth provider

### Current Security Measures

- **Cookies**: Using httpOnly, secure on HTTPS, sameSite strict for auth token
- **Dependencies**: Keep updated for security patches

### Protected Routes

Protected routes are defined in `src/middleware.ts`:

- Dashboard pages: `/`, `/users`, `/projects`, `/messages`, `/media`, `/notifications`, `/settings`
- Public pages: `/login`, `/404`
- Logout endpoint: `/logout`

## Commit Guidelines

Follow conventional commits format:

```
type(scope): subject

[optional body]

[optional footer]
```

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

**Examples**:

- `feat(auth): add remember me functionality`
- `fix(modal): resolve keyboard trap issue`
- `docs(readme): update installation instructions`
- `a11y(forms): improve error message announcements`

## PR Instructions

- **Title format**: `[dashboard] Brief description`
- **Check before submitting**:
  - Run `npm run format:check` - no formatting differences
  - Run `npm run check` - no Astro or TypeScript errors
  - Run `npm run test:deps` - no unused direct dependencies
  - Run `npm run build` - no errors
  - Run `npm run lint` - no lint violations
  - Run `npm run test:a11y` - no detected axe violations or authentication failures
  - Test authentication flow works
  - Test keyboard navigation
  - Verify no console errors
  - Check responsive design on mobile
  - Test with screen reader if accessibility-related
  - Verify `prefers-reduced-motion` respected
- **Include in PR description**:
  - What changed and why
  - Any accessibility considerations
  - Screenshots/videos for UI changes
  - Testing steps performed
  - Which pages are affected

## Troubleshooting

### Symlinked Components Not Updating

1. Check if symlink is detected: Look for "Workspace detected" message on dev server start
2. Verify symlink: `ls -la node_modules/accessible-astro-components`
3. Try restarting dev server

### Authentication Not Working

1. Check cookies are enabled in browser
2. Verify middleware is running (check console logs)
3. Clear cookies and try again
4. Check credentials match exactly (case-sensitive)

### Build Failures

1. Clear cache: `rm -rf node_modules/.astro node_modules/.vite`
2. Reinstall: `rm -rf node_modules && npm install`
3. Check Node version compatibility (Node 24.22.3+; run `nvm use`)
4. Verify imported images exist in `src/assets/images/` and URL-based assets exist in `public/`

### Content Collections Not Working

1. Verify schema in `src/content.config.ts`
2. Check frontmatter matches schema
3. Restart dev server
4. Clear Astro cache: `rm -rf node_modules/.astro`

### Styles Not Loading

1. Check Tailwind entry: `src/styles/tailwind.css` (Tailwind v4, no `tailwind.config.js`)
2. Verify Vite plugin in `astro.config.mjs`
3. Clear cache and rebuild
4. Check browser console for CSS errors

## Related Projects

This is part of the Accessible Astro ecosystem:

- **[Accessible Astro Components](https://github.com/incluud/accessible-astro-components)**: Component library (dependency)
- **[Accessible Astro Starter](https://github.com/incluud/accessible-astro-starter)**: General purpose starter
- **[Accessible Astro Launcher](https://github.com/incluud/accessible-astro-launcher)**: Command launcher and preference controls
- **[Accessible Astro Docs](https://github.com/incluud/accessible-astro-docs)**: Documentation site

## Resources

- [WCAG 2.2 Guidelines](https://www.w3.org/TR/WCAG22/)
- [Astro Documentation](https://docs.astro.build/)
- [Tailwind CSS v4](https://tailwindcss.com/docs)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [MDX Documentation](https://mdxjs.com/)
- [Project Roadmap](https://github.com/orgs/incluud/projects/4/views/1)
