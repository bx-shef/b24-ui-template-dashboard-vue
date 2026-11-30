import './main.css'

import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import b24ui from '@bxshefby/b24ui-nuxt/vue-plugin'
import App from './App.vue'
import StarterPage from './StarterPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: ['/', '/mock-first', '/inbox', '/customers', '/settings', '/settings/notifications', '/settings/members', '/settings/security'].map(path => ({ path, component: StarterPage }))
})

router.afterEach((to) => {
  const canonical = new URL(
    to.path === '/mock-first' ? '/' : to.path,
    'https://dashboard-vue.templates.bx-shef.by'
  ).href
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical)
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical)
})

createApp(App).use(router).use(b24ui).mount('#app')
