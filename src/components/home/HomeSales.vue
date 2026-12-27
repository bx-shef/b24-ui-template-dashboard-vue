<script setup lang="ts">
import B24Badge from '@bxshefby/b24ui-nuxt/components/Badge.vue'

import { h, ref, watch } from 'vue'
import type { TableColumn } from '@bxshefby/b24ui-nuxt/components/Table.vue'
import { randomInt, randomFrom } from '../../utils'
import type { Period, Range, Sale } from '../../types'

const props = defineProps<{
  period: Period
  range: Range
}>()

const sampleEmails = [
  'james.anderson@example.com',
  'mia.white@example.com',
  'william.brown@example.com',
  'emma.davis@example.com',
  'ethan.harris@example.com',
]

const data = ref<Sale[]>([])

watch(
  [() => props.period, () => props.range],
  () => {
    const sales: Sale[] = []
    const currentDate = new Date()

    for (let i = 0; i < 5; i++) {
      const hoursAgo = randomInt(0, 48)
      const date = new Date(currentDate.getTime() - hoursAgo * 3600000)

      sales.push({
        id: (4600 - i).toString(),
        date: date.toISOString(),
        status: randomFrom(['paid', 'failed', 'refunded']),
        email: randomFrom(sampleEmails),
        amount: randomInt(100, 1000),
      })
    }

    data.value = sales.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    )
  },
  { immediate: true },
)

const columns: TableColumn<Sale>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => `#${row.getValue('id')}`,
  },
  {
    accessorKey: 'date',
    header: 'Дата',
    cell: ({ row }) => {
      return new Date(row.getValue('date')).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    },
  },
  {
    accessorKey: 'status',
    header: 'Статус',
    cell: ({ row }) => {
      const color = {
        paid: 'air-primary-success' as const,
        failed: 'air-primary-alert' as const,
        refunded: 'air-tertiary-no-accent' as const,
      }[row.getValue('status') as string]

      return h(
        B24Badge,
        { class: 'capitalize', variant: 'subtle', color },
        () =>
          ({ paid: 'Оплачен', failed: 'Отклонён', refunded: 'Возврат' })[
            row.original.status
          ],
      )
    },
  },
  {
    accessorKey: 'email',
    header: 'Эл. почта',
  },
  {
    accessorKey: 'amount',
    header: () => h('div', { class: 'text-right' }, 'Сумма'),
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue('amount'))

      const formatted = new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'BYN',
      }).format(amount)

      return h('div', { class: 'text-right font-medium' }, formatted)
    },
  },
]
</script>

<template>
  <B24Table
    :data="data"
    :columns="columns"
    class="shrink-0"
    :b24ui="{
      base: 'table-fixed border-separate border-spacing-0',
      thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
      tbody: '[&>tr]:last:[&>td]:border-b-0',
      th: 'first:rounded-l-lg last:rounded-r-lg border-y border-(--ui-color-base-3) first:border-l last:border-r',
      td: 'border-b border-(--ui-color-base-3)',
    }"
  />
</template>
