<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import TemplateTools from './components/TemplateTools.vue'
import WorkspaceDetails from './WorkspaceDetails.vue'
import { loadDeals } from './utils/deals'
import type { Deal } from './utils/deals'

const sections = [
  { label: 'Сделки', to: '/' },
  { label: 'Входящие', to: '/inbox' },
  { label: 'Клиенты', to: '/customers' },
  { label: 'Настройки', to: '/settings' }
]
const route = useRoute()
const section = computed(
  () =>
    sections.find(
      (item) => item.to === route.path || (item.to !== '/' && route.path.startsWith(item.to + '/'))
    )?.label ?? 'Сделки'
)
const query = ref('')
const stage = ref('Все стадии')
const period = ref('all')
const descending = ref(true)
const loading = ref(false)
const error = ref('')
const deals = ref<Deal[]>([])
void refresh()
const order = ref<Deal>()
const orderOpen = ref(false)
function openJob(deal: Deal) {
  order.value = deal
  orderOpen.value = true
  document.dispatchEvent(new CustomEvent('template-action', { detail: { name: 'job_open' } }))
}
const nextSteps: Record<string, string> = {
  Замер: 'Согласовать размеры',
  Эскиз: 'Утвердить чертёж',
  Производство: 'Проверить комплектность',
  Монтаж: 'Подписать акт приёмки'
}
const columns = [
  { accessorKey: 'title', header: 'Сделка' },
  { accessorKey: 'stage', header: 'Стадия' },
  { accessorKey: 'amount', header: 'Сумма, BYN' },
  { accessorKey: 'date', header: 'Дата заказа' },
  { accessorKey: 'nextDate', header: 'Следующий срок' }
]
const filtered = computed(() =>
  deals.value
    .filter(
      (deal) =>
        deal.title.toLowerCase().includes(query.value.trim().toLowerCase()) &&
        (stage.value === 'Все стадии' || deal.stage === stage.value) &&
        (period.value === 'all' || deal.date.startsWith(period.value))
    )
    .sort((a, b) => (descending.value ? b.amount - a.amount : a.amount - b.amount))
)

async function refresh(fail = false) {
  loading.value = true
  error.value = ''
  try {
    deals.value = await loadDeals(fail)
  } catch {
    error.value = 'Не удалось загрузить сделки.'
  } finally {
    loading.value = false
  }
}
const stages = ['Все стадии', 'Замер', 'Эскиз', 'Производство', 'Монтаж']
function setStage(value: string | number) {
  stage.value = String(value)
  document.dispatchEvent(new CustomEvent('template-action', { detail: { name: 'stage_filter' } }))
}
const totals = computed(() => filtered.value.reduce((sum, item) => sum + item.amount, 0))
const daily = computed(() => {
  const amounts = new Map<string, number>()
  for (const item of filtered.value) amounts.set(item.date, (amounts.get(item.date) ?? 0) + item.amount)
  return Array.from(amounts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date, amount }))
})
const currency = (value: number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'BYN',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(value)
const menuOpen = ref(false)
const collapsed = ref(false)
</script>

<template>
  <B24DashboardGroup as="main" :persistent="false">
    <B24DashboardSidebar
      v-model:open="menuOpen"
      v-model:collapsed="collapsed"
      collapsible
      :collapsed-size="64"
      :b24ui="{ root: 'min-h-0', body: 'min-w-0' }"
    >
      <template #header="{ collapsed: compact }">
        <B24Button v-if="!compact" to="/" label="Контур мебели" color="air-tertiary-no-accent" />
        <B24DashboardSidebarCollapse
          class="hidden lg:inline-flex"
          aria-label="Свернуть или развернуть панель"
      /></template>
      <template #default="{ collapsed: compact }">
        <nav v-if="!compact" aria-label="Разделы" class="grid gap-2">
          <B24Button
            v-for="item in sections"
            :key="item.to"
            :label="item.label"
            :to="item.to"
            :aria-current="section === item.label ? 'page' : undefined"
            :color="section === item.label ? 'air-selection' : 'air-tertiary-no-accent'"
            @click="menuOpen = false"
          /></nav
      ></template>
      <template #footer="{ collapsed: compact }"
        ><nav v-if="!compact" aria-label="Ресурсы" class="grid gap-1">
          <B24Button
            color="air-tertiary-no-accent"
            label="Возможности Битрикс24"
            to="https://www.bitrix24.ru/features/tasks/"
          />
          <B24Button
            color="air-tertiary-no-accent"
            label="Выезды монтажников · Календарь"
            to="https://calendar.templates.bx-shef.by/"
          /><TemplateTools /></nav
      ></template>
    </B24DashboardSidebar>
    <B24DashboardPanel :b24ui="{ root: 'min-h-0' }">
      <B24DashboardNavbar
        :title="section === 'Сделки' ? 'Заказы мебельной мастерской' : section"
        :toggle="false"
        :b24ui="{
          root: 'max-sm:h-auto max-sm:min-h-(--b24ui-header-height) max-sm:py-2',
          title: 'max-sm:block max-sm:whitespace-normal max-sm:text-lg max-sm:leading-tight'
        }"
      >
        <template #toggle
          ><B24Button
            class="lg:hidden"
            aria-label="Меню разделов"
            label="Меню"
            :aria-expanded="menuOpen"
            @click="menuOpen = !menuOpen"
        /></template>
        <template v-if="section === 'Сделки'" #right
          ><B24Button color="air-primary" label="Обновить" :disabled="loading" @click="refresh()"
        /></template>
      </B24DashboardNavbar>
      <div class="workspace-main min-h-0 flex-1 overflow-auto">
        <section v-if="section === 'Сделки'" class="grid min-w-0 gap-4">
          <B24DashboardToolbar class="h-auto flex-wrap justify-start items-end gap-4 py-3">
            <B24FormField label="Фильтр по названию">
              <B24Input v-model="query" />
            </B24FormField>
            <label class="grid gap-1">
              Период
              <select v-model="period" class="rounded border p-2">
                <option value="all">Все даты</option>
                <option value="2026-11">Ноябрь 2026</option>
                <option value="2026-10">Октябрь 2026</option>
              </select>
            </label>
            <B24Button
              :label="descending ? 'Сумма по убыванию' : 'Сумма по возрастанию'"
              @click="descending = !descending"
            />
          </B24DashboardToolbar>
          <h2 class="text-xl font-bold">Производственный план</h2>
          <div class="flex flex-wrap gap-2" role="group" aria-label="Стадии заказов">
            <B24Button
              v-for="label in stages"
              :key="label"
              :label="label"
              :aria-pressed="stage === label"
              :color="stage === label ? 'air-primary' : 'air-secondary-no-accent'"
              @click="setStage(label)"
            />
          </div>
          <div class="grid gap-4 grid-cols-2 xl:grid-cols-4">
            <B24Card
              ><span class="metric-label">Заказов в выборке</span
              ><strong class="metric-value">{{ filtered.length }}</strong></B24Card
            >
            <B24Card
              ><span class="metric-label">Стоимость заказов, BYN</span
              ><strong class="metric-value">{{ totals.toLocaleString('ru-RU') }}</strong></B24Card
            >
            <B24Card
              ><span class="metric-label">Средний заказ</span
              ><strong class="metric-value">{{
                currency(filtered.length ? totals / filtered.length : 0)
              }}</strong></B24Card
            >
            <B24Card
              ><span class="metric-label">На монтаже</span
              ><strong class="metric-value">{{
                filtered.filter((item) => item.stage === 'Монтаж').length
              }}</strong></B24Card
            >
          </div>
          <B24Card v-if="daily.length" :b24ui="{ body: 'p-0 overflow-hidden' }">
            <template #header
              ><h2>Стоимость заказов по датам</h2>
              <strong class="text-2xl">{{ currency(totals) }}</strong></template
            >
            <B24Chart
              :type="daily.length === 1 ? 'bar' : 'area'"
              curve="monotone"
              :data="daily"
              index="date"
              :categories="[{ key: 'amount', label: 'Заказы', color: 'air-primary' }]"
              :x-axis="false"
              :y-axis="false"
              :grid="true"
              :format="currency"
              :aspect-ratio="3"
              :initial-width="1152"
              aria-label="Стоимость заказов по датам"
            />
          </B24Card>
          <p v-if="loading" role="status">Загрузка сделок…</p>
          <div v-else-if="error" class="grid justify-items-start gap-2">
            <p role="alert">{{ error }}</p>
            <B24Button label="Повторить" @click="refresh()" />
          </div>
          <div v-else-if="filtered.length" class="min-w-0 overflow-x-auto">
            <B24Table :data="filtered" :columns="columns" class="min-w-[32rem]"
              ><template #title-cell="{ row }"
                ><B24Button
                  :label="row.original.title"
                  color="air-tertiary-accent"
                  @click="openJob(row.original)" /></template
            ></B24Table>
          </div>
          <p v-else role="status">Сделки по этому запросу отсутствуют.</p>

          <B24Slideover v-model:open="orderOpen" :title="order?.title" :description="order?.stage"
            ><template v-if="order" #body>
              <B24PageCard
                :title="nextSteps[order.stage]"
                :description="'Плановая дата · ' + order.nextDate"
                ><p>Стоимость заказа: {{ currency(order.amount) }}</p>
                <template #footer
                  ><B24Button
                    :to="'https://calendar.templates.bx-shef.by/day/' + order.nextDate"
                    label="Открыть дату в календаре"
                /></template>
              </B24PageCard> </template
          ></B24Slideover>
          <div class="flex flex-wrap gap-2">
            <B24Button label="Смоделировать ошибку" :disabled="loading" @click="refresh(true)" />
          </div>
        </section>
        <WorkspaceDetails v-show="section !== 'Сделки'" :path="route.path" />
      </div> </B24DashboardPanel
  ></B24DashboardGroup>
</template>
