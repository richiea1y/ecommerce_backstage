# E-commerce Backstage

A modern e-commerce backstage management system built with Vue 3, TypeScript, and Vite.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Recommended IDE Setup](#recommended-ide-setup)
- [Recommended Browser Setup](#recommended-browser-setup)
- [Type Support for `.vue` Imports in TS](#type-support-for-vue-imports-in-ts)
- [Customize Configuration](#customize-configuration)
- [Project Setup](#project-setup)
  - [Compile and Hot-Reload for Development](#compile-and-hot-reload-for-development)
  - [Type-Check, Compile and Minify for Production](#type-check-compile-and-minify-for-production)
  - [Run Unit Tests](#run-unit-tests-with-vitest)
  - [Run End-to-End Tests](#run-end-to-end-tests-with-playwright)
  - [Lint](#lint-with-eslint)
- [Deployment](#deployment)
  - [GitHub Pages](#github-pages)
  - [Router Configuration](#router-configuration)
  - [Vite Configuration](#vite-configuration)
  - [Deploy Steps](#deploy-steps)
  - [Important Notes](#important-notes)
- [HTTP Services](#http-services)
  - [API Response Format](#api-response-format)
  - [Usage](#usage)
  - [Error Handling](#error-handling)
- [Logging](#logging)
  - [Environment Behavior](#environment-behavior)
  - [Available Loggers](#available-loggers)
  - [Log Levels](#log-levels)

## Tech Stack

- **Framework**: Vue 3 + TypeScript
- **Build Tool**: Vite 7
- **UI Library**: Nuxt UI + Tailwind CSS v4
- **State Management**: Pinia
- **Router**: Vue Router (Hash Mode)
- **HTTP Client**: Axios
- **Logging**: Consola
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

## HTTP Services

The project uses a type-safe HTTP client service built on Axios with automatic error handling and response unwrapping.

### API Response Format

All backend API responses follow this standard format:

```typescript
type ApiResponse<T> = {
  Code: number      // Status code (200 for success)
  Msg: string       // Message or error description
  Data: T           // Actual data payload
  TotalCount: number // Total count for paginated results
}
```

### Usage

**Option 1: `request()` - Recommended for most cases**

Automatically unwraps responses and returns data directly:

```typescript
import { request } from '@/services/request'

// Simple GET - returns User[] directly
const users = await request<User[]>({
  method: 'GET',
  url: '/users'
})

// POST with data
const newUser = await request<User>({
  method: 'POST',
  url: '/users',
  data: { name: 'John Doe' }
})
```

**Option 2: `httpClient` - For advanced control**

Use when you need access to headers, status codes, or other response metadata:

```typescript
import { httpClient } from '@/services/request'

// Access response headers
const response = await httpClient.get<ApiResponse<User[]>>('/users')
console.log(response.headers['x-rate-limit'])
console.log(response.data.Data) // User[]
```

### Error Handling

The service automatically handles common HTTP errors:
- **401**: Unauthorized (auto logout planned)
- **403**: Forbidden
- **404**: Not Found
- **422**: Validation Error
- **500**: Internal Server Error

All errors are logged via the HTTP logger in development and production.

## Logging

The project uses Consola for production-safe, environment-aware logging.

### Environment Behavior

- **Development**: Shows all logs including debug messages (level 4)
- **Production**: Only shows warnings and errors (level 1)

### Available Loggers

```typescript
import { logger, httpLogger } from '@/shared/utils/logger'

// General application logging
logger.debug('Debugging info', { userId: 123 })  // Dev only
logger.info('User logged in')                    // Dev only
logger.warn('Deprecated API used')               // Dev + Prod
logger.error('Failed to fetch data', error)      // Dev + Prod

// HTTP-specific logging (auto-tagged with [HTTP])
httpLogger.info('API request completed', {
  method: 'GET',
  url: '/api/users',
  duration: 234
})
```

### Log Levels

- **0**: Fatal and Error
- **1**: Warnings ← Production default
- **2**: Normal logs
- **3**: Informational logs
- **4**: Debug logs ← Development default
- **5**: Trace logs
