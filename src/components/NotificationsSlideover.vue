<script setup lang="ts">
import { useDashboard } from '../composables/useDashboard'

import { notifications } from '../composables/useWorkspace'
const relativeTime = new Intl.RelativeTimeFormat('ru', { numeric: 'auto' })

const { isNotificationsSlideoverOpen } = useDashboard()
</script>

<template>
  <B24Slideover v-model:open="isNotificationsSlideoverOpen" title="Уведомления">
    <template #body>
      <RouterLink
        v-for="notification in notifications"
        :key="notification.id"
        to="/inbox"
        class="px-3 py-2.5 rounded-md hover:bg-elevated/50 flex items-center gap-3 relative -mx-3 first:-mt-3 last:-mb-3"
        @click="isNotificationsSlideoverOpen = false"
      >
        <B24Chip color="air-primary-alert" :show="!!notification.unread" inset>
          <B24Avatar
            v-bind="notification.sender.avatar"
            :alt="notification.sender.name"
            size="md"
          />
        </B24Chip>

        <div class="text-sm flex-1">
          <p class="flex items-center justify-between">
            <span class="text-highlighted font-medium">{{
              notification.sender.name
            }}</span>

            <time
              :datetime="notification.date"
              class="text-muted text-xs"
              v-text="
                relativeTime.format(
                  Math.round(
                    (Date.parse(notification.date) - Date.now()) / 3600000,
                  ),
                  'hour',
                )
              "
            />
          </p>

          <p class="text-dimmed">
            {{ notification.body }}
          </p>
        </div>
      </RouterLink>
    </template>
  </B24Slideover>
</template>
