<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { customerStatuses, useWorkspace } from './utils/workspace'
import type { Customer } from './utils/workspace'

const props = defineProps<{ add?: boolean }>()
const workspace = useWorkspace()
const emit = defineEmits<{ openOrder: [title: string] }>()
const query = ref('')
const status = ref('Все статусы')
const statuses = ['Все статусы', ...customerStatuses]
const descending = ref(false)
const page = ref(1)
const pageSize = 5
const selected = ref<number[]>([])
const hidden = ref<string[]>([])
const dataColumns = [
  { accessorKey: 'name', header: 'Клиент' },
  { accessorKey: 'email', header: 'Электронная почта' },
  { accessorKey: 'owner', header: 'Менеджер' },
  { accessorKey: 'location', header: 'Город' },
  { accessorKey: 'status', header: 'Статус' }
]
const columns = computed(() => [
  { id: 'select', header: 'Выбор' },
  ...dataColumns.filter((column) => !hidden.value.includes(column.accessorKey)),
  { id: 'actions', header: 'Действия' }
])
const displayItems = computed(() => dataColumns.map((column) => ({
  label: column.header,
  type: 'checkbox' as const,
  checked: !hidden.value.includes(column.accessorKey),
  onUpdateChecked: (checked: boolean) => {
    if (checked) hidden.value = hidden.value.filter((id) => id !== column.accessorKey)
    else hidden.value.push(column.accessorKey)
  },
  onSelect: (event: Event) => event.preventDefault()
})))

const filtered = computed(() => {
  const search = query.value.trim().toLowerCase()
  return workspace.customers
    .filter((customer) =>
      [customer.name, customer.email].some((value) => value.toLowerCase().includes(search)) &&
      (status.value === 'Все статусы' || status.value === customer.status)
    )
    .sort((a, b) => descending.value ? b.email.localeCompare(a.email) : a.email.localeCompare(b.email))
})
const rows = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const allSelected = computed(() => rows.value.length > 0 && rows.value.every((row) => selected.value.includes(row.id)))
watch([query, status, descending], () => { page.value = 1 })
watch(() => filtered.value.length, (count) => {
  page.value = Math.min(page.value, Math.max(1, Math.ceil(count / pageSize)))
})

function select(id: number, checked: boolean) {
  if (checked && !selected.value.includes(id)) selected.value.push(id)
  if (!checked) selected.value = selected.value.filter((value) => value !== id)
}

function selectPage(checked: boolean) {
  rows.value.forEach((row) => select(row.id, checked))
}

const adding = ref(props.add ?? false)
const newName = ref('')
const newEmail = ref('')
const newLocation = ref('')
const feedback = ref('')
watch(() => props.add, (value) => { if (value) adding.value = true })

function addCustomer() {
  const name = newName.value.trim()
  if (name.length < 2) return
  workspace.customers.push({
    id: Date.now(), name, owner: workspace.profile.name,
    email: newEmail.value.trim(), location: newLocation.value.trim(), status: 'Новый'
  })
  query.value = name
  status.value = 'Все статусы'
  newName.value = ''
  newEmail.value = ''
  newLocation.value = ''
  adding.value = false
  feedback.value = 'Клиент добавлен в каталог.'
}

const customer = ref<Customer>()
const detailOpen = ref(false)
const toRemove = ref<number[]>([])
function removeCustomers() {
  const ids = toRemove.value
  workspace.customers = workspace.customers.filter((item) => !ids.includes(item.id))
  selected.value = selected.value.filter((id) => !ids.includes(id))
  toRemove.value = []
  feedback.value = 'Клиенты удалены из демо-каталога.'
}
const confirmOpen = computed({
  get: () => Boolean(toRemove.value.length),
  set: (open) => { if (!open) toRemove.value = [] }
})
async function copyId(id: number) {
  try {
    await navigator.clipboard.writeText(String(id))
    feedback.value = 'ID скопирован.'
  } catch {
    feedback.value = 'ID клиента: ' + id
  }
}
function rowActions(item: Customer) {
  return [
    { label: 'Открыть карточку', onSelect: () => { customer.value = item; detailOpen.value = true } },
    { label: 'Копировать ID', onSelect: () => void copyId(item.id) },
    { label: 'Удалить клиента', onSelect: () => { toRemove.value = [item.id] } }
  ]
}
</script>

<template>
  <section aria-label="Каталог клиентов" class="grid min-w-0 gap-4">
    <B24DashboardToolbar class="h-auto flex-wrap items-end gap-2 py-2">
      <B24Input v-model="query" aria-label="Поиск клиента" placeholder="Имя или электронная почта" />
      <B24Select v-model="status" aria-label="Фильтр по статусу" :items="statuses" />
      <B24Button :label="descending ? 'Почта: Я–А' : 'Почта: А–Я'" @click="descending = !descending" />
      <B24DropdownMenu :items="displayItems"><B24Button label="Столбцы" use-dropdown /></B24DropdownMenu>
      <B24Button color="air-primary" label="Добавить клиента" @click="adding = true" />
    </B24DashboardToolbar>
    <p v-if="feedback" role="status">{{ feedback }}</p>
    <div class="min-w-0 overflow-x-auto">
      <B24Table :data="rows" :columns="columns" class="min-w-[38rem]">
        <template #select-header><B24Checkbox :model-value="allSelected" aria-label="Выбрать клиентов на странице" @update:model-value="selectPage($event === true)" /></template>
        <template #select-cell="{ row }">
          <B24Checkbox :model-value="selected.includes(row.original.id)" :aria-label="'Выбрать ' + row.original.name" @update:model-value="select(row.original.id, $event === true)" />
        </template>
        <template #actions-cell="{ row }">
          <B24DropdownMenu :items="rowActions(row.original)">
            <B24Button size="sm" :aria-label="'Действия: ' + row.original.name" label="Действия" use-dropdown />
          </B24DropdownMenu>
        </template>
      </B24Table>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <span>Выбрано: {{ selected.length }} · Найдено: {{ filtered.length }}</span>
        <B24Button v-if="selected.length" label="Удалить выбранных" color="air-secondary-alert" @click="toRemove = [...selected]" />
      </div>
      <B24Pagination v-if="filtered.length > pageSize" v-model:page="page" :total="filtered.length" :items-per-page="pageSize" :show-edges="false" />
    </div>

    <B24Modal v-model:open="adding" title="Добавить клиента">
      <template #body>
        <form class="grid gap-3" @submit.prevent="addCustomer">
          <B24FormField label="Название клиента"><B24Input v-model="newName" required minlength="2" /></B24FormField>
          <B24FormField label="Электронная почта"><B24Input v-model="newEmail" type="email" /></B24FormField>
          <B24FormField label="Город"><B24Input v-model="newLocation" /></B24FormField>
          <div class="flex flex-wrap gap-2">
            <B24Button label="Сохранить клиента" color="air-primary" type="submit" :disabled="newName.trim().length < 2" />
            <B24Button label="Отмена" @click="adding = false" />
          </div>
        </form>
      </template>
    </B24Modal>
    <B24Slideover v-model:open="detailOpen" :title="customer?.name" description="Карточка клиента">
      <template v-if="customer" #body>
        <dl class="grid gap-2">
          <dt>ID</dt><dd>{{ customer.id }}</dd>
          <dt>Электронная почта</dt><dd>{{ customer.email || 'Не указана' }}</dd>
          <dt>Город</dt><dd>{{ customer.location || 'Не указан' }}</dd>
          <dt>Менеджер</dt><dd>{{ customer.owner }}</dd>
          <dt>Статус</dt><dd>{{ customer.status }}</dd>
        </dl>
        <B24Button v-if="customer.order" class="mt-4" label="Открыть заказ" @click="emit('openOrder', customer.order); detailOpen = false" />
      </template>
    </B24Slideover>
    <B24Modal v-model:open="confirmOpen" title="Удалить клиентов из демо?" :description="'Выбрано: ' + toRemove.length">
      <template #footer>
        <B24Button label="Отмена" @click="confirmOpen = false" />
        <B24Button label="Подтвердить удаление" color="air-secondary-alert" @click="removeCustomers" />
      </template>
    </B24Modal>
  </section>
</template>
