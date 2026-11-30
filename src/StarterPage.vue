<script setup lang="ts">
import { computed, ref } from 'vue'
import { loadDeals, profile } from './utils/deals'
import type { Deal } from './utils/deals'

const sections = ['Сделки', 'Входящие', 'Клиенты', 'Настройки'] as const
const section = ref<(typeof sections)[number]>('Сделки')
const query = ref('')
const period = ref('all')
const descending = ref(true)
const loading = ref(false)
const error = ref('')
const notifications = ref(profile.notifications)
const deals = ref<Deal[]>([])
void refresh()
const columns = [
  { accessorKey: 'title', header: 'Сделка' },
  { accessorKey: 'stage', header: 'Стадия' },
  { accessorKey: 'amount', header: 'Сумма, BYN' },
  { accessorKey: 'date', header: 'Дата' }
]
const filtered = computed(() =>
  deals.value
    .filter(
      (deal) =>
        deal.title.toLowerCase().includes(query.value.trim().toLowerCase()) &&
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
const stages = ['Замер', 'Эскиз', 'Монтаж']
const pipeline = computed(() =>
  stages.map((label) => ({
    label,
    count: filtered.value.filter((deal) => deal.stage === label).length
  }))
)
const menuOpen = ref(false)
const collapsed = ref(false)
</script>

<template>
  <B24DashboardGroup
    as="main"
    :persistent="false"
    class="relative inset-auto overflow-visible min-h-[72vh]"
  >
    <B24DashboardSidebar
      v-model:open="menuOpen"
      v-model:collapsed="collapsed"
      collapsible
      :collapsed-size="64"
      :b24ui="{ root: 'min-h-0', body: 'min-w-0' }"
    >
      <template #header
        ><B24DashboardSidebarCollapse
          class="hidden lg:inline-flex"
          aria-label="Свернуть или развернуть панель"
      /></template>
      <template #default="{ collapsed: compact }">
        <nav v-if="!compact" aria-label="Разделы" class="grid gap-2">
          <strong>Рабочее место</strong>
          <B24Button
            v-for="item in sections"
            :key="item"
            :label="item"
            :aria-pressed="section === item"
            @click="
              () => {
                section = item
                menuOpen = false
              }
            "
          /></nav
      ></template>
    </B24DashboardSidebar>
    <B24DashboardPanel :b24ui="{ root: 'min-h-0' }">
      <B24DashboardNavbar title="Заказы мебельной мастерской" :toggle="false">
        <template #toggle
          ><B24Button
            class="lg:hidden"
            aria-label="Меню разделов"
            label="Меню"
            :aria-expanded="menuOpen"
            @click="menuOpen = !menuOpen"
        /></template>
        <template #right
          ><B24Button color="air-primary" label="Обновить" :disabled="loading" @click="refresh()"
        /></template>
      </B24DashboardNavbar>
      <div class="workspace-main">
        <section v-if="section === 'Сделки'" class="grid min-w-0 gap-4">
          <h2 class="text-xl font-bold">Сделки</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <B24Card
              ><span class="metric-label">Заказов в выборке</span
              ><strong class="metric-value">{{ filtered.length }}</strong></B24Card
            >
            <B24Card
              ><span class="metric-label">Стоимость заказов, BYN</span
              ><strong class="metric-value">{{
                filtered.reduce((total, deal) => total + deal.amount, 0).toLocaleString('ru-RU')
              }}</strong></B24Card
            >
          </div>
          <section class="pipeline" aria-label="Распределение заказов по стадиям">
            <h2>Заказы по стадиям</h2>
            <div v-for="stage in pipeline" :key="stage.label" class="stage">
              <span>{{ stage.label }}</span><meter
                :aria-label="stage.label"
                :min="0"
                :max="filtered.length || 1"
                :value="stage.count"
              >
                {{ stage.count }}</meter
              ><strong>{{ stage.count }}</strong>
            </div>
          </section>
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
          <div class="flex flex-wrap gap-2">
            <B24Button label="Смоделировать ошибку" :disabled="loading" @click="refresh(true)" />
          </div>
          <p v-if="loading" role="status">Загрузка сделок…</p>
          <div v-else-if="error" class="grid justify-items-start gap-2">
            <p role="alert">{{ error }}</p>
            <B24Button label="Повторить" @click="refresh()" />
          </div>
          <div v-else-if="filtered.length" class="min-w-0 overflow-x-auto">
            <B24Table :data="filtered" :columns="columns" class="min-w-[32rem]" />
          </div>
          <p v-else role="status">Сделки по этому запросу отсутствуют.</p>
        </section>
        <B24Card v-else-if="section === 'Входящие'"> Нет новых входящих сообщений. </B24Card>
        <B24Card v-else-if="section === 'Клиенты'">
          <ul class="list-inside list-disc">
            <li>Мастерская «Линия»</li>
            <li>Студия «Дуб»</li>
          </ul>
        </B24Card>
        <B24Card v-else>
          <p>{{ profile.name }}</p>
          <label><input v-model="notifications" type="checkbox" > Уведомления</label>
        </B24Card>
      </div>
    </B24DashboardPanel></B24DashboardGroup
  >
</template>
