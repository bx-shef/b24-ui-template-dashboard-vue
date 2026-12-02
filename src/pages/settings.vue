<script setup lang="ts">
import BookmarkIcon from '@bitrix24/b24icons-vue/solid/BookmarkIcon'
import GroupIcon from '@bitrix24/b24icons-vue/solid/GroupIcon'
import NotificationIcon from '@bitrix24/b24icons-vue/common-b24/NotificationIcon'
import PersonIcon from '@bitrix24/b24icons-vue/solid/PersonIcon'
import ShieldIcon from '@bitrix24/b24icons-vue/solid/ShieldIcon'

import type { NavigationMenuItem } from '@bxshefby/b24ui-nuxt/components/NavigationMenu.vue'

defineOptions({ name: 'DashboardPagesSettings' })

const links = [
  [
    {
      label: 'Профиль',
      icon: PersonIcon,
      to: '/settings',
      exact: true,
    },
    {
      label: 'Команда',
      icon: GroupIcon,
      to: '/settings/members',
    },
    {
      label: 'Уведомления',
      icon: NotificationIcon,
      to: '/settings/notifications',
    },
    {
      label: 'Безопасность',
      icon: ShieldIcon,
      to: '/settings/security',
    },
  ],
  [
    {
      label: 'Документация',
      icon: BookmarkIcon,
      to: 'https://b24-ui.bx-shef.by/',
      target: '_blank',
    },
  ],
] satisfies NavigationMenuItem[][]
</script>

<template>
  <B24DashboardPanel id="settings" :b24ui="{ body: 'lg:py-12' }">
    <template #header>
      <B24DashboardNavbar title="Настройки">
        <template #leading>
          <B24DashboardSidebarCollapse />
        </template>
      </B24DashboardNavbar>

      <B24DashboardToolbar>
        <!-- NOTE: The `-mx-1` class is used to align with the `DashboardSidebarCollapse` button here. -->
        <B24NavigationMenu :items="links" highlight class="-mx-1 flex-1" />
      </B24DashboardToolbar>
    </template>

    <template #body>
      <div
        class="flex flex-col gap-4 sm:gap-6 lg:gap-12 w-full lg:max-w-2xl mx-auto"
      >
        <RouterView />
      </div>
    </template>
  </B24DashboardPanel>
</template>
