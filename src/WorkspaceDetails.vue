<script setup lang="ts">
import { computed, ref } from 'vue'

defineProps<{ path: string }>()
const customers = ref([
  { name: 'Мастерская «Линия»', owner: 'Анна Смирнова', status: 'Активный' },
  { name: 'Студия «Дуб»', owner: 'Виктор Орлов', status: 'Новый' }
])
const columns = [
  { accessorKey: 'name', header: 'Клиент' },
  { accessorKey: 'owner', header: 'Менеджер' },
  { accessorKey: 'status', header: 'Статус' }
]
const query = ref('')
const filtered = computed(() =>
  customers.value.filter((customer) =>
    customer.name.toLocaleLowerCase().includes(query.value.trim().toLocaleLowerCase())
  )
)
const adding = ref(false)
const newName = ref('')
function addCustomer() {
  const name = newName.value.trim()
  if (!name) return
  customers.value.push({ name, owner: 'Анна Смирнова', status: 'Новый' })
  newName.value = ''
  query.value = ''
  adding.value = false
}
const messages = ref([
  {
    id: 1,
    from: 'Мастерская «Линия»',
    subject: 'Размеры ниши',
    text: 'Ниша под шкаф готова. Можно согласовать замер на четверг?',
    read: false
  },
  {
    id: 2,
    from: 'Студия «Дуб»',
    subject: 'Дата монтажа',
    text: 'Эскиз утверждён. Когда бригада сможет приступить к монтажу?',
    read: false
  }
])
const selected = ref<number>()
const unread = ref(false)
const visible = computed(() => messages.value.filter((item) => !unread.value || !item.read))
const message = computed(() => messages.value.find((item) => item.id === selected.value))
function openMessage(item: (typeof messages.value)[number]) {
  item.read = true
  selected.value = item.id
  mobileMail.value = window.matchMedia('(max-width: 1023px)').matches
}
const name = ref('Анна Смирнова')
const saved = ref(false)
const position = ref('Менеджер по работе с клиентами')
const signature = ref('Анна, отдел заказов')
const memberQuery = ref('')
const members = [
  { name: 'Анна Смирнова', role: 'Менеджер' }, { name: 'Виктор Орлов', role: 'Менеджер' },
  { name: 'Ирина Соколова', role: 'Руководитель' }
]
const filteredMembers = computed(() => members.filter(member => member.name.toLowerCase().includes(memberQuery.value.trim().toLowerCase())))
const channels = ref([
  { label: 'Новые обращения', description: 'Письма от клиентов и ответы на запросы.', enabled: true },
  { label: 'Смена стадии сделки', description: 'Заказ принят в работу или передан на следующий этап.', enabled: true },
  { label: 'Отчёт по заказам', description: 'Сводка по завершённым заказам за неделю.', enabled: false }
])
const sessions = ref([{name: 'Рабочее место', current: true}, {name: 'Демонстрационный планшет', current: false}])
const mobileMail = ref(false)
const tabs = [
  { label: 'Профиль', to: '/settings' },
  { label: 'Сотрудники', to: '/settings/members' },
  { label: 'Уведомления', to: '/settings/notifications' },
  { label: 'Безопасность', to: '/settings/security' }
]
</script>

<template>
  <div>
    <section v-if="path === '/inbox'" aria-label="Почта" class="grid gap-4 lg:grid-cols-2">
      <div class="grid content-start gap-2">
        <B24DashboardToolbar
          ><B24Switch v-model="unread" label="Только непрочитанные"
        /></B24DashboardToolbar>
        <B24PageCard v-for="item in visible" :key="item.id" :description="item.from">
          <template #title
            ><B24Button
              :label="item.subject"
              :color="item.read ? 'air-tertiary-no-accent' : 'air-secondary-accent'"
              @click="openMessage(item)"
          /></template>
        </B24PageCard>
        <p v-if="!visible.length" role="status">Все обращения прочитаны.</p>
      </div>
      <B24PageCard v-if="message" class="hidden lg:block" :title="message.subject" :description="message.from"
        ><p>{{ message.text }}</p>
        <template #footer><B24Button label="Закрыть письмо" @click="selected = undefined" /></template
      ></B24PageCard>
      <p v-else class="hidden lg:block self-center text-center">Выберите обращение, чтобы прочитать письмо.</p>
      <B24Slideover v-model:open="mobileMail" :title="message?.subject" :description="message?.from"><template #body><p>{{ message?.text }}</p></template><template #footer><B24Button label="Закрыть письмо" @click="mobileMail = false" /></template></B24Slideover>
    </section>
    <section v-else-if="path === '/customers'" aria-label="Каталог клиентов" class="grid gap-4">
      <B24DashboardToolbar class="flex-wrap h-auto gap-3 py-2">
        <B24Input v-model="query" aria-label="Поиск клиента" placeholder="Найти клиента" />
        <B24Button color="air-primary" label="Добавить клиента" @click="adding = true" />
      </B24DashboardToolbar>
      <form v-if="adding" class="flex flex-wrap gap-2" @submit.prevent="addCustomer">
        <B24FormField label="Название клиента"><B24Input v-model="newName" required /></B24FormField>
        <B24Button
          label="Сохранить клиента"
          color="air-primary"
          type="submit"
          :disabled="!newName.trim()"
        />
        <B24Button label="Отмена" @click="adding = false" />
      </form>
      <B24Table :data="filtered" :columns="columns" />
    </section>
    <section v-else-if="path.startsWith('/settings')" class="grid gap-5">
      <nav aria-label="Настройки рабочего места" class="flex flex-wrap gap-2">
        <B24Button
          v-for="tab in tabs"
          :key="tab.to"
          v-bind="tab"
          :color="path === tab.to ? 'air-selection' : 'air-tertiary-no-accent'"
        />
      </nav>
      <div class="mx-auto grid w-full max-w-3xl gap-4">
        <B24PageCard v-if="path === '/settings/notifications'" title="Уведомления" description="Выберите события, за которыми следите в течение смены.">
          <div v-for="channel in channels" :key="channel.label" class="border-t py-3">
            <B24Switch v-model="channel.enabled" :label="channel.label" :description="channel.description" />
          </div>
        </B24PageCard>
        <B24PageCard v-else-if="path === '/settings/members'" title="Сотрудники" description="Команда, которая принимает обращения и ведёт сделки.">
          <B24Input v-model="memberQuery" aria-label="Найти сотрудника" placeholder="Найти сотрудника" />
          <ul><li v-for="member in filteredMembers" :key="member.name" class="border-t py-3">
            <B24User :name="member.name" :description="member.role" />
          </li></ul><p v-if="!filteredMembers.length">Сотрудник не найден.</p>
        </B24PageCard>
        <B24PageCard v-else-if="path === '/settings/security'" title="Активные сеансы" description="Демонстрационные устройства, с которых открыт кабинет.">
          <div v-for="session in sessions" :key="session.name" class="flex items-center justify-between border-t py-3">
            <strong>{{ session.name }}</strong><B24Badge v-if="session.current" label="Текущий сеанс" />
            <B24Button v-else label="Завершить сеанс" color="air-secondary-alert" @click="sessions = sessions.filter(item => item !== session)" />
          </div>
        </B24PageCard>
        <B24PageCard v-else title="Профиль менеджера" description="Эти сведения используются при работе с клиентами в демо.">
          <form class="grid gap-4" @input="saved = false" @submit.prevent="saved = true">
            <B24FormField label="Имя"><B24Input v-model="name" required /></B24FormField>
            <B24FormField label="Должность"><B24Input v-model="position" /></B24FormField>
            <B24FormField label="Подпись в письмах"><B24Textarea v-model="signature" /></B24FormField>
            <B24Button class="justify-self-start" label="Сохранить профиль" type="submit" color="air-primary" />
            <p v-if="saved" role="status">Профиль обновлён в демо.</p>
          </form>
        </B24PageCard>
      </div>
    </section>
  </div>
</template>
