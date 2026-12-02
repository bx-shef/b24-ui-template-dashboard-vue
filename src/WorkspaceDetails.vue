<script setup lang="ts">
import WorkspaceCustomers from './WorkspaceCustomers.vue'
import WorkspaceInbox from './WorkspaceInbox.vue'
import WorkspaceSettings from './WorkspaceSettings.vue'

defineProps<{
  path: string
  compose?: boolean
  addCustomer?: boolean
  threadId?: number
}>()

const emit = defineEmits<{ openOrder: [title: string]; reset: [] }>()
</script>

<template>
  <WorkspaceInbox
    v-if="path === '/inbox'"
    :compose="compose"
    :thread-id="threadId"
    @open-order="emit('openOrder', $event)"
  />
  <WorkspaceCustomers
    v-else-if="path === '/customers'"
    :add="addCustomer"
    @open-order="emit('openOrder', $event)"
  />
  <WorkspaceSettings
    v-else-if="path.startsWith('/settings')"
    :path="path"
    @reset="emit('reset')"
  />
</template>
