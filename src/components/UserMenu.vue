<script setup lang="ts">

import { computed } from 'vue'
import { useColorMode } from '@vueuse/core'
import { profileData as user } from '../composables/useWorkspace'
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt/components/DropdownMenu.vue'

defineProps<{
  collapsed?: boolean
}>()

const colorMode = useColorMode()
type MenuItem = DropdownMenuItem
  | (DropdownMenuItem & { slot: 'resource', icon: string })

const items = computed<MenuItem[][]>(() => [
  [
    {
      type: 'label',
      label: user.value.name,
      avatar: { alt: user.value.name, src: user.value.avatar },
    },
  ],
  [
    {
      label: 'Профиль',
      icon: 'i-bx24-outline-person',
      to: '/settings',
    },
    {
      label: 'Оплаты',
      icon: 'i-bx24-main-credit-debit-card',
      to: '/',
    },
    {
      label: 'Настройки',
      icon: 'i-bx24-outline-settings',
      to: '/settings',
    },
  ],
  [
    {
      label: 'Оформление',
      slot: 'resource',
      icon: 'i-bx24-outline-contrast',
      children: [
        {
          label: 'Светлое',
          icon: 'i-bx24-outline-sun',
          type: 'checkbox',
          checked: colorMode.value === 'light',
          onSelect(e: Event) {
            e.preventDefault()

            colorMode.value = 'light'
          },
        },
        {
          label: 'Тёмное',
          icon: 'i-bx24-outline-moon',
          type: 'checkbox',
          checked: colorMode.value === 'dark',
          onSelect(e: Event) {
            e.preventDefault()

            colorMode.value = 'dark'
          },
        },
      ],
    },
  ],
  [
    {
      label: 'Шаблоны',
      slot: 'resource',
      icon: 'i-bx24-outline-browser',
      children: [
        {
          label: 'Starter',
          to: 'https://starter-vue.templates.bx-shef.by/',
        },
        {
          label: 'Dashboard',
          to: 'https://dashboard-vue.templates.bx-shef.by/',
          color: 'air-primary',
          checked: true,
          type: 'checkbox',
        },
        {
          label: 'Chat',
          to: 'https://chat-vue.templates.bx-shef.by/',
        },
      ],
    },
  ],
  [
    {
      label: 'Документация',
      slot: 'resource',
      icon: 'i-bx24-crm-book-open',
      to: 'https://b24-ui.bx-shef.by/',
      target: '_blank',
    },
    {
      label: 'Репозиторий на GitHub',
      slot: 'resource',
      icon: 'i-bx24-social-github',
      to: 'https://github.com/bx-shef/b24-ui-template-dashboard-vue',
      target: '_blank',
    },
    {
      label: 'Развернуть на Vercel',
      slot: 'resource',
      icon: 'simple-icons:vercel',
      to: 'https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbx-shef%2Fb24-ui-template-dashboard-vue',
      target: '_blank'
    },
    {
      label: 'Контейнер Docker',
      slot: 'resource',
      icon: 'simple-icons:docker',
      to: 'https://github.com/bx-shef/b24-ui/pkgs/container/b24-ui-template-dashboard-vue',
      target: '_blank',
    },
  ],
])
</script>

<template>
  <B24DropdownMenu
    :items="items"
    :content="{ align: 'center', collisionPadding: 12 }"
    :b24ui="{
      content: collapsed ? 'w-48' : 'w-(--reka-dropdown-menu-trigger-width)',
    }"
  >
    <B24Button
      v-bind="{
        avatar: { alt: user.name, src: user.avatar },
        label: collapsed ? undefined : user?.name,
        trailingIcon: collapsed ? undefined : 'i-bx24-actions-expand-1',
      }"
      color="air-tertiary-no-accent"
      variant="ghost"
      block
      class="dashboard-label data-[state=open]:bg-elevated"
      :b24ui="{
        trailingIcon: 'text-dimmed',
      }"
    />

    <template #resource-leading="{ item, active, b24ui }">
      <B24Icon
        v-if="item.icon"
        :name="item.icon"
        data-slot="itemLeadingIcon"
        :class="b24ui.itemLeadingIcon({ color: item.color, active })"
      />
    </template>

  </B24DropdownMenu>
</template>
