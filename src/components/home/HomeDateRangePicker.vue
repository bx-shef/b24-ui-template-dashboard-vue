<script setup lang="ts">
import type { DateValue } from '@internationalized/date'

import { shallowRef as ref, watch } from 'vue'
import {
  DateFormatter,
  getLocalTimeZone,
  CalendarDate,
  today,
} from '@internationalized/date'
import type { Range } from '../../types'

import { useMediaQuery } from '@vueuse/core'
const mobile = useMediaQuery('(max-width: 639px)')
const df = new DateFormatter('ru-RU', {
  dateStyle: 'medium',
})

const selected = defineModel<Range>({ required: true })

const ranges = [
  { label: 'Последние 7 дней', days: 7 },
  { label: 'Последние 14 дней', days: 14 },
  { label: 'Последние 30 дней', days: 30 },
  { label: 'Последние 3 месяца', months: 3 },
  { label: 'Последние 6 месяцев', months: 6 },
  { label: 'Последний год', years: 1 },
]

const toCalendarDate = (date: Date) => {
  return new CalendarDate(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  )
}

// Keep the first date while the user chooses the end of the range.
const calendarRange = ref({
  start: toCalendarDate(selected.value.start) as DateValue,
  end: toCalendarDate(selected.value.end) as DateValue | undefined
})
watch(selected, value => {
  calendarRange.value = { start: toCalendarDate(value.start), end: toCalendarDate(value.end) }
})
function updateCalendar(value: { start?: DateValue, end?: DateValue } | null | undefined) {
  if (!value?.start) return
  calendarRange.value = { start: value.start, end: value.end }
  if (value.end) {
    selected.value = {
      start: value.start.toDate(getLocalTimeZone()),
      end: value.end.toDate(getLocalTimeZone())
    }
  }
}
const isRangeSelected = (range: {
  days?: number
  months?: number
  years?: number
}) => {
  if (!selected.value.start || !selected.value.end) return false

  const currentDate = today(getLocalTimeZone())
  let startDate = currentDate.copy()

  if (range.days) {
    startDate = startDate.subtract({ days: range.days })
  } else if (range.months) {
    startDate = startDate.subtract({ months: range.months })
  } else if (range.years) {
    startDate = startDate.subtract({ years: range.years })
  }

  const selectedStart = toCalendarDate(selected.value.start)
  const selectedEnd = toCalendarDate(selected.value.end)

  return (
    selectedStart.compare(startDate) === 0 &&
    selectedEnd.compare(currentDate) === 0
  )
}

const selectRange = (range: {
  days?: number
  months?: number
  years?: number
}) => {
  const endDate = today(getLocalTimeZone())
  let startDate = endDate.copy()

  if (range.days) {
    startDate = startDate.subtract({ days: range.days })
  } else if (range.months) {
    startDate = startDate.subtract({ months: range.months })
  } else if (range.years) {
    startDate = startDate.subtract({ years: range.years })
  }

  selected.value = {
    start: startDate.toDate(getLocalTimeZone()),
    end: endDate.toDate(getLocalTimeZone()),
  }
}
</script>

<template>
  <B24Popover :content="{ align: 'start' }" :modal="true">
    <B24Button
      color="air-tertiary-no-accent"
      variant="ghost"
      icon="i-bx24-outline-calendar-empty"
      class="dashboard-label min-w-0 max-w-full data-[state=open]:bg-elevated group"
    >
      <span class="truncate">
        <template v-if="selected.start">
          <template v-if="selected.end">
            {{ df.format(selected.start) }} - {{ df.format(selected.end) }}
          </template>
          <template v-else>
            {{ df.format(selected.start) }}
          </template>
        </template>
        <template v-else> Выберите дату </template>
      </span>

      <template #trailing>
        <B24Icon
name="i-bx24-outline-chevron-down-l"
          class="shrink-0 text-dimmed size-5 group-data-[state=open]:rotate-180 transition-transform duration-200"
        />
      </template>
    </B24Button>

    <template #content>
      <div class="flex items-stretch sm:divide-x divide-default">
        <div class="hidden sm:flex flex-col justify-center">
          <B24Button
            v-for="(range, index) in ranges"
            :key="index"
            :label="range.label"
            color="air-tertiary-no-accent"
            variant="ghost"
            class="rounded-none px-4"
            :class="[
              isRangeSelected(range) ? 'bg-elevated' : 'hover:bg-elevated/50',
            ]"
            truncate
            @click="selectRange(range)"
          />
        </div>

        <B24Calendar
          :model-value="calendarRange"
          class="p-2 max-[359px]:px-0"
          :number-of-months="mobile ? 1 : 2"
          range
          @update:model-value="updateCalendar"
        />
      </div>
    </template>
  </B24Popover>
</template>
