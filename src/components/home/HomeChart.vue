<script setup lang="ts">
import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import type { Period } from '../../types'
import { groupRevenue, formatRevenue as formatNumber } from '../../utils/report'

const props = defineProps<{
  period: Period
  days: { day: number, amount: number }[]
}>()

const isWide = useMediaQuery('(min-width: 48rem)', { ssrWidth: 1152 })
const chartHeight = computed(() => isWide.value ? 360 : 240)
const data = computed(() => groupRevenue(props.days, props.period))
const total = computed(() => data.value.reduce((sum, point) => sum + point.amount, 0))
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
        <p data-revenue="chart" class="text-3xl text-highlighted font-semibold">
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
