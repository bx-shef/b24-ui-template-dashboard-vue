<script setup lang="ts">
import AppsIcon from '@bitrix24/b24icons-vue/solid/AppsIcon'
import BookmarkIcon from '@bitrix24/b24icons-vue/solid/BookmarkIcon'
import CardIcon from '@bitrix24/b24icons-vue/outline/CardIcon'
import ChevronDownMIcon from '@bitrix24/b24icons-vue/outline/ChevronDownMIcon'
import CodeIcon from '@bitrix24/b24icons-vue/common-service/CodeIcon'
import EarthIcon from '@bitrix24/b24icons-vue/solid/EarthIcon'
import MoonIcon from '@bitrix24/b24icons-vue/solid/MoonIcon'
import PersonIcon from '@bitrix24/b24icons-vue/solid/PersonIcon'
import SettingsIcon from '@bitrix24/b24icons-vue/common-service/SettingsIcon'
import SunIcon from '@bitrix24/b24icons-vue/outline/SunIcon'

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
const appConfig = { ui: { colors: palette.value } }
watchEffect(() => {
  document.documentElement.style.setProperty(
    '--color-primary',
    `var(--color-${palette.value.primary}-500)`,
  )
  document.documentElement.style.setProperty(
    '--color-muted',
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

const items = computed<DropdownMenuItem[][]>(() => [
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
      icon: PersonIcon,
      to: '/settings',
    },
    {
      label: 'Оплаты',
      icon: CardIcon,
      to: '/',
    },
    {
      label: 'Настройки',
      icon: SettingsIcon,
      to: '/settings',
    },
  ],
  [
    {
      label: 'Тема',
      icon: SettingsIcon,
      children: [
        {
          label: 'Акцент',
          slot: 'chip',
          chip: appConfig.ui.colors.primary,
          content: {
            align: 'center',
            collisionPadding: 16,
          },
          children: colors.map((color) => ({
            label: color,
            chip: color,
            slot: 'chip',
            checked: appConfig.ui.colors.primary === color,
            type: 'checkbox',
            onSelect: (e) => {
              e.preventDefault()

              appConfig.ui.colors.primary = color
            },
          })),
        },
        {
          label: 'Нейтральный',
          slot: 'chip',
          chip:
            appConfig.ui.colors.neutral === 'neutral'
              ? 'old-neutral'
              : appConfig.ui.colors.neutral,
          content: {
            align: 'end',
            collisionPadding: 16,
          },
          children: neutrals.map((color) => ({
            label: color,
            chip: color === 'neutral' ? 'old-neutral' : color,
            slot: 'chip',
            type: 'checkbox',
            checked: appConfig.ui.colors.neutral === color,
            onSelect: (e) => {
              e.preventDefault()

              appConfig.ui.colors.neutral = color
            },
          })),
        },
      ],
    },
    {
      label: 'Оформление',
      icon: SunIcon,
      children: [
        {
          label: 'Светлое',
          icon: SunIcon,
          type: 'checkbox',
          checked: colorMode.value === 'light',
          onSelect(e: Event) {
            e.preventDefault()

            colorMode.value = 'light'
          },
        },
        {
          label: 'Тёмное',
          icon: MoonIcon,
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
      icon: AppsIcon,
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
      icon: BookmarkIcon,
      to: 'https://b24-ui.bx-shef.by/',
      target: '_blank',
    },
    {
      label: 'Репозиторий на GitHub',
      icon: CodeIcon,
      to: 'https://github.com/bx-shef/b24-ui-template-dashboard-vue',
      target: '_blank',
    },
    {
      label: 'Контейнер Docker',
      icon: EarthIcon,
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
        trailingIcon: collapsed ? undefined : ChevronDownMIcon,
      }"
      color="air-tertiary-no-accent"
      variant="ghost"
      block
      class="data-[state=open]:bg-elevated"
      :b24ui="{
        trailingIcon: 'text-dimmed',
      }"
    />

    <template #chip-leading="{ item }">
      <div class="inline-flex items-center justify-center shrink-0 size-5">
        <span
          class="rounded-full ring ring-bg bg-(--chip-light) dark:bg-(--chip-dark) size-2"
          :style="{
            '--chip-light': `var(--color-${(item as any).chip}-500)`,
            '--chip-dark': `var(--color-${(item as any).chip}-400)`,
          }"
        />
      </div>
    </template>
  </B24DropdownMenu>
</template>
