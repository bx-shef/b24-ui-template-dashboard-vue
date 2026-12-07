<script setup lang="ts">

import type { NavigationMenuItem } from '@bxshefby/b24ui-nuxt/components/NavigationMenu.vue'

defineOptions({ name: 'DashboardPagesSettings' })

const links = [
  [
    {
      label: 'Профиль',
      icon: 'i-bx24-outline-person',
      to: '/settings',
      exact: true,
    },
    {
      label: 'Команда',
      icon: 'i-bx24-outline-group',
      to: '/settings/members',
    },
    {
      label: 'Уведомления',
      icon: 'i-bx24-outline-notification',
      to: '/settings/notifications',
    },
    {
      label: 'Безопасность',
      icon: 'i-bx24-outline-shield',
      to: '/settings/security',
    },
  ],
  [
    {
      label: 'Документация',
      icon: 'i-bx24-crm-book-open',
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
