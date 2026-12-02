<script setup lang="ts">
import ChatListIcon from '@bitrix24/b24icons-vue/outline/ChatListIcon'
import CodeIcon from '@bitrix24/b24icons-vue/common-service/CodeIcon'
import GroupIcon from '@bitrix24/b24icons-vue/solid/GroupIcon'
import HomeIcon from '@bitrix24/b24icons-vue/solid/HomeIcon'
import InfoCircleIcon from '@bitrix24/b24icons-vue/outline/InfoCircleIcon'
import MailIcon from '@bitrix24/b24icons-vue/button/MailIcon'
import SettingsIcon from '@bitrix24/b24icons-vue/common-service/SettingsIcon'
import UserMenu from '../components/UserMenu.vue'
import NotificationsSlideover from '../components/NotificationsSlideover.vue'
import { useToast } from '@bxshefby/b24ui-nuxt/composables/useToast'

import TemplateTools from '../components/TemplateTools.vue'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useStorage } from '@vueuse/core'
import type { NavigationMenuItem } from '@bxshefby/b24ui-nuxt/components/NavigationMenu.vue'

import metadata from '../../template-build.json'

defineOptions({ name: 'DashboardLayoutsDefault' })

const toast = useToast()
const route = useRoute()

const open = ref(false)

const links = [
  [
    {
      label: 'Обзор',
      icon: HomeIcon,
      to: '/',
      onSelect: () => {
        open.value = false
      },
    },
    {
      label: 'Входящие',
      icon: MailIcon,
      to: '/inbox',
      badge: '4',
      onSelect: () => {
        open.value = false
      },
    },
    {
      label: 'Клиенты',
      icon: GroupIcon,
      to: '/customers',
      onSelect: () => {
        open.value = false
      },
    },
    {
      label: 'Настройки',
      to: '/settings',
      icon: SettingsIcon,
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
      icon: ChatListIcon,
      to: 'https://github.com/bx-shef/b24-ui-template-dashboard-vue',
      target: '_blank',
    },
    {
      label: 'Поддержка',
      icon: InfoCircleIcon,
      to: 'https://github.com/bx-shef/b24-ui',
      target: '_blank',
    },
  ],
] satisfies NavigationMenuItem[][]
const revision =
  'sourceSha' in metadata ? metadata.sourceSha : 'port/upstream-dashboard-vue'
const groups = computed(() => [
  {
    id: 'links',
    label: 'Перейти',
    items: links.flat(),
  },
  {
    id: 'code',
    label: 'Исходники',
    items: [
      {
        id: 'source',
        label: 'Открыть код страницы',
        icon: CodeIcon,
        to: `https://github.com/bx-shef/b24-ui-template-dashboard-vue/blob/${revision}/src/pages${route.path === '/' ? '/index' : route.path}.vue`,
        target: '_blank',
      },
    ],
  },
])

const cookie = useStorage('dashboard-vue:consent', 'pending')
if (cookie.value === 'pending') {
  toast.add({
    title: 'Для настроек интерфейса используются локальные файлы cookie.',
    duration: 0,
    close: false,
    actions: [
      {
        label: 'Принять',
        color: 'air-tertiary-no-accent',
        closeOnClick: true,
        onClick: () => {
          cookie.value = 'accepted'
        },
      },
      {
        label: 'Отклонить',
        color: 'air-tertiary-no-accent',
        closeOnClick: true,
        onClick: () => {
          cookie.value = 'declined'
        },
      },
    ],
  })
}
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
          :collapsed="collapsed"
          :items="links[0]"
          orientation="vertical"
          tooltip
          popover
        />

        <B24NavigationMenu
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

    <RouterView />

    <NotificationsSlideover />
  </B24DashboardGroup>
</template>
