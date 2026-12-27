<script setup lang="ts">
import SettingsMembersList from '../../components/settings/SettingsMembersList.vue'

import { computed, ref } from 'vue'

import { members } from '../../composables/useWorkspace'

defineOptions({ name: 'DashboardPagesSettingsMembers' })

const inviting = ref(false)
const email = ref('')
function invite() {
  const username = email.value.trim()
  if (!username) return
  if (!members.value.some((member) => member.username === username))
    members.value.push({
      name: username.split('@')[0]!,
      username,
      role: 'member',
      avatar: { alt: username },
    })
  email.value = ''
  inviting.value = false
}
const q = ref('')

const filteredMembers = computed(() => {
  const search = q.value.toLowerCase()

  return (
    members.value?.filter(
      (member) =>
        member.name.toLowerCase().includes(search) ||
        member.username.toLowerCase().includes(search),
    ) ?? []
  )
})
</script>

<template>
  <div>
    <B24PageCard
      title="Команда"
      description="Пригласите коллегу по электронной почте."
      variant="naked"
      orientation="horizontal"
      class="mb-4"
    >
      <B24Button
        label="Пригласить"
        color="air-tertiary-no-accent"
        class="w-fit lg:ms-auto"
        @click="inviting = true"
      />
    </B24PageCard>

    <B24PageCard
      variant="outline-no-accent"
      class="dashboard-frame"
      :b24ui="{
        container: 'p-0 sm:p-0 gap-y-0',
        wrapper: 'items-stretch',
        header: 'p-4 mb-0 border-b border-default',
      }"
    >
      <template #header>
        <B24Input
          v-model="q"
          icon="i-bx24-outline-search"
          placeholder="Найти сотрудника"
          autofocus
          class="w-full"
        />
      </template>

      <B24Modal v-model:open="inviting" title="Пригласить сотрудника" description="Профиль создаётся в этом браузере.">
        <template #body>
          <form id="invite-member" class="grid gap-3" @submit.prevent="invite">
            <B24Input v-model="email" type="email" aria-label="Эл. почта" required placeholder="Адрес коллеги" />
          </form>
        </template>
        <template #footer>
          <B24Button class="dashboard-action max-md:self-end" type="submit" form="invite-member" label="Добавить" color="air-primary" />
        </template>
      </B24Modal>
      <SettingsMembersList :members="filteredMembers" />
    </B24PageCard>
  </div>
</template>
