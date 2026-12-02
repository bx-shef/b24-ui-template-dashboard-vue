<script setup lang="ts">
import AddPersonIcon from '@bitrix24/b24icons-vue/outline/AddPersonIcon'
import NotificationIcon from '@bitrix24/b24icons-vue/common-b24/NotificationIcon'
import PlusMIcon from '@bitrix24/b24icons-vue/outline/PlusMIcon'
import SendIcon from '@bitrix24/b24icons-vue/outline/SendIcon'
import HomeChart from '../components/home/HomeChart.vue'
import HomeDateRangePicker from '../components/home/HomeDateRangePicker.vue'
import HomePeriodSelect from '../components/home/HomePeriodSelect.vue'
import HomeSales from '../components/home/HomeSales.vue'
import HomeStats from '../components/home/HomeStats.vue'

import { ref, shallowRef } from 'vue'
import { sub } from 'date-fns'
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt/components/DropdownMenu.vue'
import { useDashboard } from '../composables/useDashboard'
import type { Period, Range } from '../types'

defineOptions({ name: 'DashboardPagesIndex' })

const { isNotificationsSlideoverOpen } = useDashboard()

const items = [
  [
    {
      label: 'Новое письмо',
      icon: SendIcon,
      to: '/inbox?compose=1',
    },
    {
      label: 'Новый клиент',
      icon: AddPersonIcon,
      to: '/customers',
    },
  ],
] satisfies DropdownMenuItem[][]

const range = shallowRef<Range>({
  start: sub(new Date(), { days: 14 }),
  end: new Date(),
})
const period = ref<Period>('daily')
</script>

<template>
  <B24DashboardPanel id="home">
    <template #header>
      <B24DashboardNavbar title="Обзор" :b24ui="{ right: 'gap-3' }">
        <template #leading>
          <B24DashboardSidebarCollapse />
        </template>

        <template #right>
          <B24Tooltip text="Уведомления" :kbds="['n']">
            <B24Button
              color="air-tertiary-no-accent"
              variant="ghost"
              aria-label="Уведомления"
              @click="isNotificationsSlideoverOpen = true"
            >
              <B24Chip color="air-primary-alert" inset>
                <NotificationIcon class="size-5 shrink-0" />
              </B24Chip>
            </B24Button>
          </B24Tooltip>

          <B24DropdownMenu :items="items">
            <B24Button
              :icon="PlusMIcon"
              aria-label="Создать"
              color="air-primary"
              size="md"
              class="rounded-full"
            />
          </B24DropdownMenu>
        </template>
      </B24DashboardNavbar>

      <B24DashboardToolbar>
        <template #left>
          <!-- NOTE: The `-ms-1` class is used to align with the `DashboardSidebarCollapse` button here. -->
          <HomeDateRangePicker v-model="range" class="-ms-1" />

          <HomePeriodSelect v-model="period" :range="range" />
        </template>
      </B24DashboardToolbar>
    </template>

    <template #body>
      <HomeStats :period="period" :range="range" />
      <HomeChart :period="period" :range="range" />
      <HomeSales :period="period" :range="range" />
    </template>
  </B24DashboardPanel>
</template>
