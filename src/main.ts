import './main.css'

import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import b24ui from '@bxshefby/b24ui-nuxt/vue-plugin'
import App from './App.vue'
import StarterPage from './StarterPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', alias: '/mock-first', component: StarterPage }]
})

createApp(App).use(router).use(b24ui).mount('#app')
