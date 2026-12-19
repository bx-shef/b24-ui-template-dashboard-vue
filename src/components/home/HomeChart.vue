<script setup lang="ts">
import { ru } from 'date-fns/locale'
import {
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  format,
} from 'date-fns'
import { computed, ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import type { Period, Range } from '../../types'
import { randomInt } from '../../utils'

const isWide = useMediaQuery('(min-width: 48rem)')
const chartHeight = computed(() => isWide.value ? 360 : 240)

const props = defineProps<{
  period: Period
  range: Range
}>()

type DataRecord = {
  date: string
  amount: number
}

const formatNumber = new Intl.NumberFormat('ru', {
  style: 'currency',
  currency: 'BYN',
  maximumFractionDigits: 0,
}).format

const formatDate = (date: Date): string => {
  return {
    daily: format(date, 'd MMM', { locale: ru }),
    weekly: format(date, 'd MMM yyyy', { locale: ru }),
    monthly: format(date, 'MMM yyyy', { locale: ru }),
  }[props.period]
}

const data = ref<DataRecord[]>([])

watch(
  [() => props.period, () => props.range],
  () => {
    const dates = (
      {
        daily: eachDayOfInterval,
        weekly: eachWeekOfInterval,
        monthly: eachMonthOfInterval,
      } as Record<Period, typeof eachDayOfInterval>
    )[props.period](props.range)

    // The y axis rounds the highest amount up to its next step, so keeping it just above 7,000 leaves room above the peak
    const amounts = dates.map(() => randomInt(1000, 7000))
    amounts[randomInt(0, amounts.length - 1)] = randomInt(7100, 7200)

    data.value = dates.map((date, i) => ({
      date: formatDate(date),
      amount: amounts[i]!,
    }))
  },
  { immediate: true },
)

const total = computed(() =>
  data.value.reduce((acc: number, { amount }) => acc + amount, 0),
)
</script>

<template>
  <B24Card
    :b24ui="{
      root: 'overflow-visible',
      body: 'p-0! overflow-hidden rounded-b-[inherit]',
    }"
  >
    <template #header>
      <div>
        <p class="text-xs text-muted uppercase mb-1.5">Выручка</p>
        <p class="text-3xl text-highlighted font-semibold">
          {{ formatNumber(total) }}
        </p>
      </div>
    </template>

    <B24Chart
      type="area"
      :area-fill-opacity="0.16"
      curve="monotone"
      :data="data"
      index="date"
      :categories="[{ key: 'amount', label: 'Выручка' }]"
      :y-axis="false"
      :grid="true"
      :format="formatNumber"
      :height="chartHeight"
      :initial-width="1152"
      class="-my-px"
      aria-label="Выручка"
    />
  </B24Card>
</template>
