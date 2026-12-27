/// <reference types="node" />
import { globSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { icons } from '@bxshefby/icons-json'
import { defineConfig, type Plugin } from 'vite'
import { pageMeta, routes } from './src/page-meta.ts'
import vue from '@vitejs/plugin-vue'
import b24ui from '@bxshefby/b24ui-nuxt/vite'

// B24 UI registers its component dictionary. Collect the dashboard's own icons as well.
const root = fileURLToPath(new URL('.', import.meta.url))
const iconNames = new Set<string>()
for (const file of globSync('src/**/*.{ts,vue}', { cwd: root })) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  for (const match of source.matchAll(/i-bx24-([a-z0-9-]+)/g)) iconNames.add(match[1]!)
}
const dashboardIcons = Object.fromEntries([...iconNames].map(name => {
  const icon = icons.icons[name]
  if (!icon) throw new Error(`В коллекции bx24 отсутствует иконка ${name}`)
  return [name, icon]
}))

function renderPage(html: string, path: string) {
  const { title, description, url } = pageMeta(path)
  const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
  return html.replaceAll('__PAGE_TITLE__', escape(title))
    .replaceAll('__PAGE_DESCRIPTION__', escape(description))
    .replaceAll('__PAGE_URL__', escape(url))
}

// Crawlers and link previews need the same metadata as Vue Router before JS runs.
function routeHtml(): Plugin {
  return {
    name: 'dashboard-route-html',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      if (ctx.server) return renderPage(html, (ctx.originalUrl ?? '/').split('?')[0]!)
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset' || typeof index.source !== 'string') throw new Error('Missing index.html')
        const template = index.source
        index.source = renderPage(template, '/')
        for (const path of routes.filter(path => path !== '/')) {
          this.emitFile({ type: 'asset', fileName: '_pages' + path + '.html', source: renderPage(template, path) })
        }
      }
    },
    configurePreviewServer(server) {
      const index = readFileSync(resolve(server.config.root, server.config.build.outDir, 'index.html'))
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0]?.toLowerCase().replace(/\/$/, '') || '/'
        if (path !== '/' && routes.includes(path)) {
          req.url = '/_pages' + path + '.html'
        } else if (path.startsWith('/_pages/') || (path !== '/mock-first' && path !== '/' && (!path.includes('.') || path.endsWith('.html') && path !== '/template-metrics.html'))) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
          res.end(index)
          return
        }
        next()
      })
    }
  }
}

export default defineConfig({
  define: {
    __DASHBOARD_ICONS__: JSON.stringify({
      prefix: icons.prefix, width: icons.width, height: icons.height, icons: dashboardIcons
    })
  },
  plugins: [vue(), b24ui(), routeHtml()],
  resolve: { dedupe: ['vue', 'vue-router'] }
})
