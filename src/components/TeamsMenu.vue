<script setup lang="ts">

import { useStorage } from '@vueuse/core'
import { ref, computed } from 'vue'
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt/components/DropdownMenu.vue'

defineProps<{
  collapsed?: boolean
}>()

const teams = useStorage('dashboard-vue:teams', [
  'Мастерская',
  'Отдел продаж',
  'Монтажники',
])
const team = useStorage('dashboard-vue:team', 'Мастерская')
const selectedTeam = computed(() => ({
  label: team.value,
  avatar: { alt: team.value },
}))
const newTeam = ref('')
const creating = ref(false)
function createTeam() {
  const name = newTeam.value.trim()
  if (!name) return
  if (!teams.value.includes(name)) teams.value.push(name)
  team.value = name
  creating.value = false
  newTeam.value = ''
}
const items = computed<DropdownMenuItem[][]>(() => {
  return [
    teams.value.map((name) => ({
      label: name,
      onSelect() {
        team.value = name
      },
    })),
    [
      {
        label: 'Создать команду',
        icon: 'i-bx24-outline-circle-plus',
        onSelect: () => {
          creating.value = true
        },
      },
      {
        label: 'Управление командами',
        icon: 'i-bx24-outline-settings',
        to: '/settings/members',
      },
    ],
  ]
})
</script>

<template>
  <B24DropdownMenu
    :items="items"
    :content="{ align: 'center', collisionPadding: 12 }"
    :b24ui="{
      content: collapsed ? 'w-40' : 'w-(--reka-dropdown-menu-trigger-width)',
    }"
  >
    <B24Button
      v-bind="{
        avatar: selectedTeam?.avatar,
        label: collapsed ? undefined : selectedTeam?.label,
        trailingIcon: collapsed ? undefined : 'i-bx24-actions-expand-1',
      }"
      color="air-tertiary-no-accent"
      variant="ghost"
      block
      class="data-[state=open]:bg-elevated"
      :class="[!collapsed && 'py-2']"
      :b24ui="{
        trailingIcon: 'text-dimmed',
      }"
    />
  </B24DropdownMenu>
  <B24Modal v-model:open="creating" title="Создать команду">
    <template #body>
      <form id="create-team" class="grid gap-3" @submit.prevent="createTeam">
        <B24Input v-model="newTeam" aria-label="Название команды" required />
      </form>
    </template>
    <template #footer>
      <B24Button class="dashboard-action max-md:self-end" type="submit" form="create-team" label="Создать" color="air-primary" />
    </template>
  </B24Modal>
</template>
