import { normalizeWorkspacePath } from './utils/activity'
import { installTemplateRuntime } from './utils/templateRuntime'
import './main.css'

import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import b24ui from '@bxshefby/b24ui-nuxt/vue-plugin'
import App from './App.vue'
import StarterPage from './StarterPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    '/',
    '/mock-first',
    '/inbox',
    '/customers',
    '/settings',
    '/settings/notifications',
    '/settings/members',
    '/settings/security'
  ].map((path) => ({ path, component: StarterPage }))
})

router.afterEach((to) => {
  const path = normalizeWorkspacePath(to.path)
  const titles: Record<string, string> = {
    '/inbox': 'Входящие',
    '/customers': 'Клиенты',
    '/settings': 'Профиль',
    '/settings/members': 'Сотрудники',
    '/settings/notifications': 'Уведомления',
    '/settings/security': 'Безопасность'
  }
  document.title = (titles[path] ?? 'Заказы мебельной мастерской') + ' · Контур мебели'
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title)
  const canonical = new URL(
    path === '/mock-first' ? '/' : path,
    'https://dashboard-vue.templates.bx-shef.by'
  ).href
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical)
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical)
})

createApp(App).use(router).use(b24ui).mount('#app')

void router.isReady().then(() => installTemplateRuntime(router))
