<script setup lang="ts">

import { computed, watchEffect } from 'vue'
import { useStorage, useColorMode } from '@vueuse/core'
import { profileData as user } from '../composables/useWorkspace'
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt/components/DropdownMenu.vue'

defineProps<{
  collapsed?: boolean
}>()

const colorMode = useColorMode()
const palette = useStorage('dashboard-vue:palette', {
  primary: 'blue',
  neutral: 'slate',
})
watchEffect(() => {
  document.documentElement.style.setProperty(
    '--ui-color-accent-main-primary',
    `var(--color-${palette.value.primary}-500)`,
  )
  document.documentElement.style.setProperty(
    '--ui-color-base-3',
    `var(--color-${palette.value.neutral}-500)`,
  )
})

const colors = [
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
]
const neutrals = [
  'slate',
  'gray',
  'zinc',
  'neutral',
  'stone',
  'taupe',
  'mauve',
  'mist',
  'olive',
]

type MenuItem = DropdownMenuItem
  | (DropdownMenuItem & { slot: 'resource', icon: string })
  | (DropdownMenuItem & { slot: 'chip', chip: string })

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
      label: 'Тема',
      slot: 'resource',
      icon: 'i-bx24-outline-palette',
      children: [
        {
          label: 'Акцент',
          slot: 'chip',
          chip: palette.value.primary,
          content: {
            align: 'center',
            collisionPadding: 16,
          },
          children: colors.map((color) => ({
            label: color,
            chip: color,
            slot: 'chip',
            checked: palette.value.primary === color,
            type: 'checkbox',
            onSelect: (e) => {
              e.preventDefault()

              palette.value.primary = color
            },
          })),
        },
        {
          label: 'Нейтральный',
          slot: 'chip',
          chip:
            palette.value.neutral === 'neutral'
              ? 'old-neutral'
              : palette.value.neutral,
          content: {
            align: 'end',
            collisionPadding: 16,
          },
          children: neutrals.map((color) => ({
            label: color,
            chip: color === 'neutral' ? 'old-neutral' : color,
            slot: 'chip',
            type: 'checkbox',
            checked: palette.value.neutral === color,
            onSelect: (e) => {
              e.preventDefault()

              palette.value.neutral = color
            },
          })),
        },
      ],
    },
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
      icon: simple-icons:docker'i-bx24-solid-earth',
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
      class="data-[state=open]:bg-elevated"
      :b24ui="{
        trailingIcon: 'text-dimmed',
      }"
    />

    <template #resource-leading="{ item }">
      <B24Icon v-if="item.icon" :name="item.icon" class="size-5 shrink-0" />
    </template>

    <template #chip-leading="{ item }">
      <div class="inline-flex items-center justify-center shrink-0 size-5">
        <span
          class="rounded-full ring ring-bg bg-(--chip-light) dark:bg-(--chip-dark) size-2"
          :style="{
            '--chip-light': `var(--color-${item.chip}-500)`,
            '--chip-dark': `var(--color-${item.chip}-400)`,
          }"
        />
      </div>
    </template>
  </B24DropdownMenu>
</template>
