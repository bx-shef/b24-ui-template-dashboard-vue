<script setup lang="ts">
import MoreVerticalMIcon from '@bitrix24/b24icons-vue/outline/MoreVerticalMIcon'

import type { Member } from '../../types'
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt/components/DropdownMenu.vue'

import { members as teamMembers } from '../../composables/useWorkspace'

defineProps<{
  members: Member[]
}>()
function items(member: Member): DropdownMenuItem[] {
  return [
    {
      label: 'Изменить сотрудника',
      onSelect: () => {
        member.role = member.role === 'owner' ? 'member' : 'owner'
      },
    },
    {
      label: 'Удалить сотрудника',
      color: 'air-primary-alert' as const,
      onSelect: () => {
        teamMembers.value = teamMembers.value.filter(
          (person) => person.username !== member.username,
        )
      },
    },
  ]
}
</script>

<template>
  <ul role="list" class="divide-y divide-default">
    <li
      v-for="(member, index) in members"
      :key="index"
      class="flex items-center justify-between gap-3 py-3 px-4 sm:px-6"
    >
      <div class="flex items-center gap-3 min-w-0">
        <B24Avatar v-bind="member.avatar" size="md" />

        <div class="text-sm min-w-0">
          <p class="text-highlighted font-medium truncate">
            {{ member.name }}
          </p>
          <p class="text-muted truncate">
            {{ member.username }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <B24Select
          v-model="member.role"
          :items="[
            { label: 'Сотрудник', value: 'member' },
            { label: 'Владелец', value: 'owner' },
          ]"
          color="air-tertiary-no-accent"
          :b24ui="{ value: 'capitalize', item: 'capitalize' }"
        />

        <B24DropdownMenu :items="items(member)" :content="{ align: 'end' }">
          <B24Button
            :icon="MoreVerticalMIcon"
            color="air-tertiary-no-accent"
            variant="ghost"
          />
        </B24DropdownMenu>
      </div>
    </li>
  </ul>
</template>
