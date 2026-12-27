<script setup lang="ts">
import type { Stat } from '../../types'

defineProps<{ stats: Stat[] }>()
</script>

<template>
  <B24PageGrid class="lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-px">
    <B24PageCard
      v-for="(stat, index) in stats"
      :key="index"
      :icon="stat.icon"
      :title="stat.title"
      to="/customers"
      variant="outline-no-accent"
      :b24ui="{
        container: 'gap-y-1.5',
        wrapper: 'items-start',
        leading:
          'p-2.5 rounded-full bg-primary/10 ring ring-inset ring-primary/25',
        title: 'font-normal text-muted text-xs uppercase',
      }"
      class="dashboard-frame lg:rounded-none first:rounded-l-lg last:rounded-r-lg hover:z-1"
    >
      <div class="flex items-center gap-2">
        <span :data-revenue="stat.title === 'Выручка' ? 'card' : undefined" class="text-2xl font-semibold text-highlighted">
          {{ stat.value }}
        </span>

        <B24Badge
          :color="
            stat.variation > 0 ? 'air-primary-success' : 'air-primary-alert'
          "
          variant="subtle"
          class="dashboard-change text-xs"
        >
          {{ stat.variation > 0 ? '+' : '' }}{{ stat.variation }}%
        </B24Badge>
      </div>
    </B24PageCard>
  </B24PageGrid>
</template>
