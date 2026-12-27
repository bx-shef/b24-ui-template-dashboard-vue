<script setup lang="ts">
import { getLocalTimeZone } from '@internationalized/date'
import { demoReport, presetRange } from '../utils/report'
import HomeChart from '../components/home/HomeChart.vue'
import HomeDateRangePicker from '../components/home/HomeDateRangePicker.vue'
import HomePeriodSelect from '../components/home/HomePeriodSelect.vue'
import HomeSales from '../components/home/HomeSales.vue'
import HomeStats from '../components/home/HomeStats.vue'

import { computed, ref, shallowRef } from 'vue'
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt/components/DropdownMenu.vue'
import { useDashboard } from '../composables/useDashboard'
import type { Period, Range } from '../types'

defineOptions({ name: 'DashboardPagesIndex' })

const { isNotificationsSlideoverOpen } = useDashboard()

const items = [
  [
    {
      label: 'Новое письмо',
      icon: 'i-bx24-outline-send',
      to: '/inbox?compose=1',
    },
    {
      label: 'Новый клиент',
      icon: 'i-bx24-outline-add-person',
      to: '/customers',
    },
  ],
] satisfies DropdownMenuItem[][]

const range = shallowRef<Range>(presetRange({ days: 14 }, getLocalTimeZone()))
const period = ref<Period>('daily')
const report = computed(() => demoReport(range.value, getLocalTimeZone()))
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
                <B24Icon name="i-bx24-outline-notification" class="size-5 shrink-0" />
              </B24Chip>
            </B24Button>
          </B24Tooltip>

          <B24DropdownMenu :items="items">
            <B24Button
              icon="i-bx24-outline-plus-l"
              aria-label="Создать"
              color="air-primary"
              size="md"
              class="rounded-full"
            />
          </B24DropdownMenu>
        </template>
      </B24DashboardNavbar>

      <B24DashboardToolbar class="flex-wrap justify-start py-1.5">
        <HomeDateRangePicker v-model="range" />
        <HomePeriodSelect v-model="period" :range="range" />
      </B24DashboardToolbar>
    </template>

    <template #body>
      <p class="text-sm text-muted">Демонстрационные данные. Изменения показаны к предыдущему периоду той же длины.</p>
      <HomeStats :stats="report.stats" />
      <HomeChart :period="period" :days="report.days" />
      <HomeSales :data="report.sales" />
    </template>
  </B24DashboardPanel>
</template>
