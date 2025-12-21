# E-commerce Backstage

A modern e-commerce backstage management system built with Vue 3, TypeScript, and Vite.

## Tech Stack

- **Framework**: Vue 3 + TypeScript
- **Build Tool**: Vite 7
- **UI Library**: Nuxt UI + Tailwind CSS v4
- **State Management**: Pinia
- **Router**: Vue Router (Hash Mode)
- **HTTP Client**: Axios
- **Testing**: Vitest + Playwright
- **Code Quality**: ESLint + Oxlint + Prettier

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev)

```sh
# Install browsers for the first run
npx playwright install

# When testing on CI, must build the project first
npm run build

# Runs the end-to-end tests
npm run test:e2e
# Runs the tests only on Chromium
npm run test:e2e -- --project=chromium
# Runs the tests of a specific file
npm run test:e2e -- tests/example.spec.ts
# Runs the tests in debug mode
npm run test:e2e -- --debug
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

## Deployment

### GitHub Pages

This project is deployed on GitHub Pages: https://richiea1y.github.io/ecommerce_backstage/

#### Router Configuration

**Why Hash Mode?**

GitHub Pages serves static files only and cannot handle SPA routing. When users directly access a sub-route (e.g., `/main`), the server returns a 404 error because the file doesn't exist on the server.

**Solution**: Hash Mode

```typescript
// src/router/index.ts
import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  // ...
})
```

**Result**:
- ✅ URL format: `/#/main` (content after `#` is not sent to the server)
- ✅ Direct access to sub-routes works without 404 errors
- ✅ Page refresh works correctly

#### Vite Configuration

```typescript
// vite.config.ts
export default defineConfig({
  base: './',  // Use relative paths for correct asset loading
  // ...
})
```

The `base: './'` configuration ensures that static assets (JS, CSS, images) use relative paths instead of absolute paths. This allows the application to work correctly when deployed to a subdirectory like `/ecommerce_backstage/`.

**Without `base: './'`**:
```html
<script src="/js/index.js"></script>
<!-- Resolves to: https://richiea1y.github.io/js/index.js ❌ -->
```

**With `base: './'`**:
```html
<script src="./js/index.js"></script>
<!-- Resolves to: https://richiea1y.github.io/ecommerce_backstage/js/index.js ✅ -->
```

#### Deploy Steps

```sh
# 1. Install dependencies
npm install

# 2. Run the deployment script
sh deploy.sh

# The script will automatically:
# - Clean old dist folder
# - Build the project (npm run build)
# - Push to gh-pages branch
```

#### Important Notes

- ⚠️ **Do NOT change router to `createWebHistory`** - This will cause 404 errors on deployment
- ⚠️ **Do NOT modify `base: './'`** - Static assets will fail to load
- ⚠️ **Ensure `.env.production` has the correct API endpoint**

## Environment Variables

The project uses `.env` files for environment-specific configuration:

```sh
# .env.production
VITE_BASE_API=https://nocodenolife.net/richiea1y/  # Backend API endpoint
```

**Note**:
- `.env.local` files are not committed to Git (for local development)
- Production deployment uses `.env.production` configuration
- All Vite environment variables must be prefixed with `VITE_`
