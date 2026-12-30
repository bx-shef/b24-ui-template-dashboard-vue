<script setup lang="ts">
import { unreadMails } from '../composables/useWorkspace'
import UserMenu from '../components/UserMenu.vue'
import NotificationsSlideover from '../components/NotificationsSlideover.vue'

import TemplateTools from '../components/TemplateTools.vue'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useStorage } from '@vueuse/core'
import type { NavigationMenuItem } from '@bxshefby/b24ui-nuxt/components/NavigationMenu.vue'


defineOptions({ name: 'DashboardLayoutsDefault' })

const route = useRoute()

const open = ref(false)

const links = computed(() => [
  [
    {
      label: 'Обзор',
      icon: 'i-bx24-outline-home',
      to: '/',
      exact: true,
      onSelect: () => {
        open.value = false
      },
    },
    {
      label: 'Входящие',
      icon: 'i-bx24-outline-mail',
      to: '/inbox',
      badge: unreadMails.value.length || undefined,
      onSelect: () => {
        open.value = false
      },
    },
    {
      label: 'Клиенты',
      icon: 'i-bx24-outline-group',
      to: '/customers',
      onSelect: () => {
        open.value = false
      },
    },
    {
      label: 'Настройки',
      to: '/settings',
      icon: 'i-bx24-outline-settings',
      defaultOpen: true,
      type: 'trigger',
      children: [
        {
          label: 'Профиль',
          to: '/settings',
          exact: true,
          onSelect: () => {
            open.value = false
          },
        },
        {
          label: 'Команда',
          to: '/settings/members',
          onSelect: () => {
            open.value = false
          },
        },
        {
          label: 'Уведомления',
          to: '/settings/notifications',
          onSelect: () => {
            open.value = false
          },
        },
        {
          label: 'Безопасность',
          to: '/settings/security',
          onSelect: () => {
            open.value = false
          },
        },
      ],
    },
  ],
  [
    {
      label: 'Обратная связь',
      icon: 'i-bx24-outline-messenger',
      to: 'https://github.com/bx-shef/b24-ui-template-dashboard-vue',
      target: '_blank',
    },
    {
      label: 'Поддержка',
      icon: 'i-bx24-outline-info-circle',
      to: 'https://github.com/bx-shef/b24-ui',
      target: '_blank',
    },
  ],
] satisfies NavigationMenuItem[][])
const groups = computed(() => [
  {
    id: 'links',
    label: 'Перейти',
    items: links.value.flat(),
  },
  {
    id: 'code',
    label: 'Исходники',
    items: [
      {
        id: 'source',
        label: 'Открыть код страницы',
        icon: 'i-bx24-social-github',
        to: `https://github.com/bx-shef/b24-ui-template-dashboard-vue/blob/main/src/pages${route.path === '/' ? '/index' : route.path}.vue`,
        target: '_blank',
      },
    ],
  },
])

const cookie = useStorage('dashboard-vue:consent', 'pending')
</script>

<template>
  <B24DashboardGroup unit="px" storage="local">
    <B24DashboardSidebar
      id="default"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
      :b24ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <TeamsMenu :collapsed="collapsed" />
      </template>

      <template #default="{ collapsed }">
        <B24DashboardSearchButton
          :collapsed="collapsed"
          class="bg-transparent ring-default"
        />

        <B24NavigationMenu
          aria-label="Разделы кабинета"
          :collapsed="collapsed"
          :items="links[0]"
          orientation="vertical"
          tooltip
          popover
        />

        <B24NavigationMenu
          aria-label="Дополнительные ссылки"
          :collapsed="collapsed"
          :items="links[1]"
          orientation="vertical"
          tooltip
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <div class="flex w-full flex-col gap-1">
          <UserMenu :collapsed="collapsed" /><TemplateTools v-if="!collapsed" />
        </div>
      </template>
    </B24DashboardSidebar>

    <B24DashboardSearch :groups="groups" />

    <div class="flex min-h-0 min-w-0 flex-1 flex-col">
      <main id="dashboard-content" tabindex="-1" class="flex min-w-0 min-h-0 flex-1">
        <RouterView />
      </main>

      <section
        v-if="cookie === 'pending'"
        aria-label="Настройки cookie"
        class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-default bg-default px-3 py-2"
      >
        <p class="min-w-0 text-sm">Для настроек интерфейса используются локальные файлы cookie.</p>
        <div class="flex flex-wrap items-center gap-2">
          <B24Button label="Принять" color="air-tertiary-no-accent" @click="cookie = 'accepted'" />
          <B24Button label="Отклонить" color="air-tertiary-no-accent" @click="cookie = 'declined'" />
        </div>
      </section>
    </div>

    <NotificationsSlideover />
  </B24DashboardGroup>
</template>
