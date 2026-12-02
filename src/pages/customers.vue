<script setup lang="ts">
import BulletedListIcon from '@bitrix24/b24icons-vue/editor/BulletedListIcon'
import CopyIcon from '@bitrix24/b24icons-vue/outline/CopyIcon'
import LetterSortDownIcon from '@bitrix24/b24icons-vue/outline/LetterSortDownIcon'
import LetterSortUpIcon from '@bitrix24/b24icons-vue/outline/LetterSortUpIcon'
import MoreVerticalMIcon from '@bitrix24/b24icons-vue/outline/MoreVerticalMIcon'
import SearchIcon from '@bitrix24/b24icons-vue/button/SearchIcon'
import SettingsIcon from '@bitrix24/b24icons-vue/common-service/SettingsIcon'
import SortActivityIcon from '@bitrix24/b24icons-vue/outline/SortActivityIcon'
import TrashcanIcon from '@bitrix24/b24icons-vue/solid/TrashcanIcon'
import WalletIcon from '@bitrix24/b24icons-vue/crm/WalletIcon'
import CustomersAddModal from '../components/customers/CustomersAddModal.vue'
import CustomersDeleteModal from '../components/customers/CustomersDeleteModal.vue'
import { useToast } from '@bxshefby/b24ui-nuxt/composables/useToast'
import B24Avatar from '@bxshefby/b24ui-nuxt/components/Avatar.vue'
import B24Button from '@bxshefby/b24ui-nuxt/components/Button.vue'
import B24Badge from '@bxshefby/b24ui-nuxt/components/Badge.vue'
import B24DropdownMenu from '@bxshefby/b24ui-nuxt/components/DropdownMenu.vue'
import B24Checkbox from '@bxshefby/b24ui-nuxt/components/Checkbox.vue'

import { useTemplateRef, h, ref, computed, watch } from 'vue'
import { upperFirst } from 'scule'
import type { TableColumn } from '@bxshefby/b24ui-nuxt/components/Table.vue'
import { getPaginationRowModel, type Row } from '@tanstack/table-core'
import type { User } from '../types'

import { customers as data } from '../composables/useWorkspace'

defineOptions({ name: 'DashboardPagesCustomers' })

const toast = useToast()
const table = useTemplateRef('table')

const columnFilters = ref([
  {
    id: 'email',
    value: '',
  },
])
const selectedCustomer = ref<User>()
const detailOpen = ref(false)
const detailTitle = ref('')
function inspectCustomer(customer: User, title: string) {
  selectedCustomer.value = customer
  detailTitle.value = title
  detailOpen.value = true
}
function removeSelection() {
  const ids =
    table.value?.tableApi
      .getFilteredSelectedRowModel()
      .rows.map((row) => row.original.id) ?? []
  data.value = data.value.filter((customer) => !ids.includes(customer.id))
  table.value?.tableApi.resetRowSelection(true)
}
const columnVisibility = ref()
const rowSelection = ref({ 1: true })

function getRowItems(
  row: Row<User>,
): import('@bxshefby/b24ui-nuxt/components/DropdownMenu.vue').DropdownMenuItem[] {
  return [
    {
      type: 'label',
      label: 'Действия',
    },
    {
      label: 'Скопировать номер клиента',
      icon: CopyIcon,
      onSelect() {
        navigator.clipboard.writeText(row.original.id.toString())
        toast.add({
          title: 'Скопировано',
          description: 'Номер клиента скопирован',
        })
      },
    },
    {
      type: 'separator',
    },
    {
      label: 'Карточка клиента',
      icon: BulletedListIcon,
      onSelect: () => inspectCustomer(row.original, 'Карточка клиента'),
    },
    {
      label: 'Оплаты клиента',
      icon: WalletIcon,
      onSelect: () => inspectCustomer(row.original, 'Оплаты клиента'),
    },
    {
      type: 'separator',
    },
    {
      label: 'Удалить клиента',
      icon: TrashcanIcon,
      color: 'air-primary-alert',
      onSelect() {
        data.value = data.value.filter(
          (customer) => customer.id !== row.original.id,
        )
        toast.add({
          title: 'Клиент удалён',
          description: 'Клиент удалён из списка.',
        })
      },
    },
  ]
}

const columns: TableColumn<User>[] = [
  {
    id: 'select',
    header: ({ table }) =>
      h(B24Checkbox, {
        modelValue: table.getIsSomePageRowsSelected()
          ? 'indeterminate'
          : table.getIsAllPageRowsSelected(),
        'onUpdate:modelValue': (value: unknown) =>
          table.toggleAllPageRowsSelected(!!value),
        ariaLabel: 'Выбрать все',
      }),
    cell: ({ row }) =>
      h(B24Checkbox, {
        modelValue: row.getIsSelected(),
        'onUpdate:modelValue': (value: unknown) => row.toggleSelected(!!value),
        ariaLabel: 'Выбрать строку',
      }),
  },
  {
    accessorKey: 'id',
    header: 'ID',
  },
  {
    accessorKey: 'name',
    header: 'Имя',
    cell: ({ row }) => {
      return h('div', { class: 'flex items-center gap-3' }, [
        h(B24Avatar, {
          ...row.original.avatar,
          size: 'lg',
        }),
        h('div', undefined, [
          h('p', { class: 'font-medium text-highlighted' }, row.original.name),
          h('p', { class: '' }, `@${row.original.name}`),
        ]),
      ])
    },
  },
  {
    accessorKey: 'email',
    header: ({ column }) => {
      const isSorted = column.getIsSorted()

      return h(B24Button, {
        color: 'air-tertiary-no-accent',
        variant: 'ghost',
        label: 'Эл. почта',
        icon: isSorted
          ? isSorted === 'asc'
            ? LetterSortUpIcon
            : LetterSortDownIcon
          : SortActivityIcon,
        class: '-mx-2.5',
        onClick: () => column.toggleSorting(column.getIsSorted() === 'asc'),
      })
    },
  },
  {
    accessorKey: 'location',
    header: 'Город',
    cell: ({ row }) => row.original.location,
  },
  {
    accessorKey: 'status',
    header: 'Статус',
    filterFn: 'equals',
    cell: ({ row }) => {
      const color = {
        subscribed: 'air-primary-success' as const,
        unsubscribed: 'air-primary-alert' as const,
        bounced: 'air-primary-warning' as const,
      }[row.original.status]

      return h(
        B24Badge,
        { class: 'capitalize', variant: 'subtle', color },
        () =>
          ({
            subscribed: 'Подписан',
            unsubscribed: 'Отписан',
            bounced: 'Ошибка доставки',
          })[row.original.status],
      )
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      return h(
        'div',
        { class: 'text-right' },
        h(
          B24DropdownMenu,
          {
            content: {
              align: 'end',
            },
            items: getRowItems(row),
          },
          () =>
            h(B24Button, {
              icon: MoreVerticalMIcon,
              color: 'air-tertiary-no-accent',
              variant: 'ghost',
              class: 'ml-auto',
            }),
        ),
      )
    },
  },
]

const statusFilter = ref('all')

watch(
  () => statusFilter.value,
  (newVal) => {
    if (!table?.value?.tableApi) return

    const statusColumn = table.value.tableApi.getColumn('status')
    if (!statusColumn) return

    if (newVal === 'all') {
      statusColumn.setFilterValue(undefined)
    } else {
      statusColumn.setFilterValue(newVal)
    }
  },
)

const email = computed({
  get: (): string => {
    return (
      (table.value?.tableApi?.getColumn('email')?.getFilterValue() as string) ||
      ''
    )
  },
  set: (value: string) => {
    table.value?.tableApi
      ?.getColumn('email')
      ?.setFilterValue(value || undefined)
  },
})

const pagination = ref({
  pageIndex: 0,
  pageSize: 10,
})
</script>

<template>
  <B24DashboardPanel id="customers">
    <template #header>
      <B24DashboardNavbar title="Клиенты">
        <template #leading>
          <B24DashboardSidebarCollapse />
        </template>

        <template #right>
          <CustomersAddModal />
        </template>
      </B24DashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <B24Input
          v-model="email"
          class="max-w-sm"
          :icon="SearchIcon"
          placeholder="Найти по адресу…"
        />

        <div class="flex flex-wrap items-center gap-1.5">
          <CustomersDeleteModal
            :count="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
            @confirm="removeSelection"
          >
            <B24Button
              v-if="table?.tableApi?.getFilteredSelectedRowModel().rows.length"
              label="Удалить"
              color="air-primary-alert"
              variant="subtle"
              :icon="TrashcanIcon"
            >
              <template #trailing>
                <B24Kbd>
                  {{
                    table?.tableApi?.getFilteredSelectedRowModel().rows.length
                  }}
                </B24Kbd>
              </template>
            </B24Button>
          </CustomersDeleteModal>

          <B24Select
            v-model="statusFilter"
            :items="[
              { label: 'Все', value: 'all' },
              { label: 'Подписан', value: 'subscribed' },
              { label: 'Отписан', value: 'unsubscribed' },
              { label: 'Ошибка доставки', value: 'bounced' },
            ]"
            :b24ui="{
              trailingIcon:
                'group-data-[state=open]:rotate-180 transition-transform duration-200',
            }"
            placeholder="Статус подписки"
            class="min-w-28"
          />
          <B24DropdownMenu
            :items="
              table?.tableApi
                ?.getAllColumns()
                .filter((column: any) => column.getCanHide())
                .map((column: any) => ({
                  label: upperFirst(column.id),
                  type: 'checkbox' as const,
                  checked: column.getIsVisible(),
                  onUpdateChecked(checked: boolean) {
                    table?.tableApi
                      ?.getColumn(column.id)
                      ?.toggleVisibility(!!checked)
                  },
                  onSelect(e?: Event) {
                    e?.preventDefault()
                  },
                }))
            "
            :content="{ align: 'end' }"
          >
            <B24Button
              label="Столбцы"
              color="air-tertiary-no-accent"
              variant="outline"
              :trailing-icon="SettingsIcon"
            />
          </B24DropdownMenu>
        </div>
      </div>

      <B24Table
        ref="table"
        v-model:column-filters="columnFilters"
        v-model:column-visibility="columnVisibility"
        v-model:row-selection="rowSelection"
        v-model:pagination="pagination"
        :pagination-options="{
          getPaginationRowModel: getPaginationRowModel(),
        }"
        class="shrink-0"
        :data="data ?? []"
        :columns="columns"
        :b24ui="{
          base: 'table-fixed border-separate border-spacing-0',
          thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
          tbody: '[&>tr]:last:[&>td]:border-b-0',
          th: 'py-2 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
          td: 'border-b border-default',
          separator: 'h-0',
        }"
      />

      <div
        class="flex items-center justify-between gap-3 border-t border-default pt-4 mt-auto"
      >
        <div class="text-sm text-muted">
          {{
            table?.tableApi?.getFilteredSelectedRowModel().rows.length || 0
          }}
          из
          {{ table?.tableApi?.getFilteredRowModel().rows.length || 0 }} записей
          выбрано.
        </div>

        <div class="flex items-center gap-1.5">
          <B24Pagination
            :default-page="
              (table?.tableApi?.getState().pagination.pageIndex || 0) + 1
            "
            :items-per-page="table?.tableApi?.getState().pagination.pageSize"
            :total="table?.tableApi?.getFilteredRowModel().rows.length"
            @update:page="(p: number) => table?.tableApi?.setPageIndex(p - 1)"
          />
        </div>
      </div>
    </template>
  </B24DashboardPanel>
  <B24Modal v-model:open="detailOpen" :title="detailTitle">
    <template #body
      ><div v-if="selectedCustomer" class="grid gap-2">
        <strong>{{ selectedCustomer.name }}</strong>
        <p>{{ selectedCustomer.email }}</p>
        <p>{{ selectedCustomer.location }}</p>
        <p v-if="detailTitle === 'Оплаты клиента'">Сохранённых оплат нет.</p>
      </div></template
    >
  </B24Modal>
</template>
