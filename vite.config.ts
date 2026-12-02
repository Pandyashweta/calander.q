import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

function detectGithubRepoFromGitConfig(): string {
  try {
    const gitConfigPath = path.resolve(import.meta.dirname, '.git/config');
    if (!fs.existsSync(gitConfigPath)) return 'Pandyashweta/calander.q';
    const raw = fs.readFileSync(gitConfigPath, 'utf8');
    const match = raw.match(/github\.com[:/]([^/\s]+\/[^/\s]+?)(?:\.git)?\s*$/m);
    return match?.[1] || 'Pandyashweta/calander.q';
  } catch {
    return 'Pandyashweta/calander.q';
  }
}

export default defineConfig(() => {
  const autoGithubRepo = (
    process.env.VITE_GITHUB_REPO ||
    (process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
      ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
      : '') ||
    detectGithubRepoFromGitConfig()
  ).trim();
  const directInstallerUrl = (process.env.VITE_WINDOWS_INSTALLER_URL || '').trim();

  return {
    define: {
      __AUTO_GITHUB_REPO__: JSON.stringify(autoGithubRepo),
      __WINDOWS_INSTALLER_URL__: JSON.stringify(directInstallerUrl),
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.ico',
          'favicon-16x16.png',
          'favicon-32x32.png',
          'apple-touch-icon.png',
          'android-chrome-192x192.png',
          'android-chrome-512x512.png',
          'sitemap.xml',
          'robots.txt',
        ],
        manifest: {
          id: '/',
          lang: 'en',
          dir: 'ltr',
          name: 'Calander.Q',
          short_name: 'Calander.Q',
          description:
            'Universal calendar platform with 18 curated world calendars, regional holidays, Gujarati Panchang, Agenda, and Focus Timer — no account required.',
          start_url: '/?open=calendar',
          scope: '/',
          display: 'standalone',
          display_override: ['window-controls-overlay', 'standalone', 'minimal-ui'],
          orientation: 'any',
          theme_color: '#0A0908',
          background_color: '#0A0908',
          prefer_related_applications: false,
          categories: ['productivity', 'utilities'],
          launch_handler: {
            client_mode: ['focus-existing', 'auto'],
          },
          edge_side_panel: {
            preferred_width: 420,
          },
          icons: [
            {
              src: '/android-chrome-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/android-chrome-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/android-chrome-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          screenshots: [
            {
              src: '/screenshots/workspace-month-dark.png',
              sizes: '1440x900',
              type: 'image/png',
              form_factor: 'wide',
              label: 'Full-month calendar workspace with regional holidays',
            },
          ],
          shortcuts: [
            {
              name: 'Open Calendar',
              short_name: 'Calendar',
              description: 'Jump directly to your full-month calendar workspace',
              url: '/?open=calendar',
              icons: [
                {
                  src: '/android-chrome-192x192.png',
                  sizes: '192x192',
                  type: 'image/png',
                },
              ],
            },
          ],
        } as Record<string, unknown>,
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json}'],
          globIgnores: ['screenshots/**'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/downloads\//, /^\/__\//],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^\/api\/(auth|sync|email|waitlist)\b/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /^\/api\/(weather|geocode)\b/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'public-weather-api-cache',
                networkTimeoutSeconds: 5,
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 15,
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
