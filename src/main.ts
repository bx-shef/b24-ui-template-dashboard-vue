import { installTemplateRuntime } from './utils/templateRuntime'
import './main.css'

import simpleIcons from '../shared/icons/simple-icons.json'
import { addCollection } from '@iconify/vue'
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import b24ui from '@bxshefby/b24ui-nuxt/vue-plugin'
import App from './App.vue'
import DashboardLayout from './layouts/default.vue'

declare const __DASHBOARD_ICONS__: Parameters<typeof addCollection>[0]
addCollection(__DASHBOARD_ICONS__)
addCollection(simpleIcons)

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: DashboardLayout,
      children: [
        { path: '', component: () => import('./pages/index.vue') },
        { path: 'inbox', component: () => import('./pages/inbox.vue') },
        { path: 'customers', component: () => import('./pages/customers.vue') },
        {
          path: 'settings',
          component: () => import('./pages/settings.vue'),
          children: [
            { path: '', component: () => import('./pages/settings/index.vue') },
            {
              path: 'members',
              component: () => import('./pages/settings/members.vue'),
            },
            {
              path: 'notifications',
              component: () => import('./pages/settings/notifications.vue'),
            },
            {
              path: 'security',
              component: () => import('./pages/settings/security.vue'),
            },
          ],
        },
      ],
    },
    { path: '/mock-first', redirect: '/' },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('./pages/not-found.vue'),
    },
  ],
})

router.beforeEach((to) => {
  if (to.name !== 'not-found') return
  let path: string
  try {
    path = decodeURI(to.path)
  } catch {
    return
  }
  if (path !== to.path && router.resolve(path).name !== 'not-found') {
    return { path, query: to.query, hash: to.hash, replace: true }
  }
})

router.afterEach((to) => {
  const path = to.path
  const titles: Record<string, string> = {
    '/inbox': 'Входящие',
    '/customers': 'Клиенты',
    '/settings': 'Профиль',
    '/settings/members': 'Сотрудники',
    '/settings/notifications': 'Уведомления',
    '/settings/security': 'Безопасность',
  }
  const title = to.name === 'not-found'
    ? 'Страница не найдена'
    : titles[path] ?? 'Заказы мебельной мастерской'
  document.title = title + ' · Контур мебели'
  document
    .querySelector('meta[property="og:title"]')
    ?.setAttribute('content', document.title)
  const canonical = new URL(
    path === '/mock-first' ? '/' : path,
    'https://dashboard-vue.templates.bx-shef.by',
  ).href
  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute('href', canonical)
  document
    .querySelector('meta[property="og:url"]')
    ?.setAttribute('content', canonical)
})

createApp(App).use(router).use(b24ui).mount('#app')

void router.isReady().then(() => installTemplateRuntime(router))
