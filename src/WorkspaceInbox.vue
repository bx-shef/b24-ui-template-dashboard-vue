<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useWorkspace } from './utils/workspace'
import type { Thread } from './utils/workspace'

const props = defineProps<{ compose?: boolean; threadId?: number }>()
const workspace = useWorkspace()
const emit = defineEmits<{ openOrder: [title: string] }>()
const filters = [
  { label: 'Все', value: 'all' },
  { label: 'Непрочитанные', value: 'unread' },
  { label: 'Архив', value: 'archive' }
]
const filter = ref('all')
const selected = ref<number>()
const reply = ref('')
const feedback = ref('')
const compact = ref(false)
let breakpoint: MediaQueryList | undefined

function updateWidth() {
  compact.value = breakpoint?.matches ?? false
}
onMounted(() => {
  breakpoint = window.matchMedia('(max-width: 1023px)')
  updateWidth()
  breakpoint.addEventListener('change', updateWidth)
})
onUnmounted(() => breakpoint?.removeEventListener('change', updateWidth))

const visible = computed(() =>
  workspace.threads.filter((item) => {
    const archived = item.flags.includes('Архив')
    return filter.value === 'archive' ? archived : !archived && (filter.value !== 'unread' || !item.read)
  })
)
const message = computed(() => workspace.threads.find((item) => item.id === selected.value))
const mobileMail = computed({
  get: () => compact.value && Boolean(message.value),
  set: (open) => { if (!open) selected.value = undefined }
})

function openMessage(item: Thread) {
  item.read = true
  selected.value = item.id
  reply.value = item.draft
  feedback.value = ''
  document.dispatchEvent(new CustomEvent('template-action', { detail: { name: 'inbox_thread_open' } }))
}

function closeMail() {
  selected.value = undefined
}

function toggleFlag(item: Thread, flag: string) {
  const index = item.flags.indexOf(flag)
  if (index < 0) item.flags.push(flag)
  else item.flags.splice(index, 1)
}

const actions = computed(() => {
  const item = message.value
  if (!item) return []
  return [
    { label: 'Отметить непрочитанным', onSelect: () => { item.read = false; closeMail() } },
    ...['Важное', 'Избранное', 'Без уведомлений'].map((flag) => ({
      label: item.flags.includes(flag) ? 'Снять отметку «' + flag + '»' : flag,
      onSelect: () => toggleFlag(item, flag)
    })),
    {
      label: item.flags.includes('Архив') ? 'Вернуть во входящие' : 'Архивировать',
      onSelect: () => { toggleFlag(item, 'Архив'); closeMail() }
    }
  ]
})

function saveDraft(item: Thread) {
  item.draft = reply.value
  feedback.value = 'Черновик сохранён в этом браузере.'
}

function sendReply(item: Thread) {
  const text = reply.value.trim()
  if (!text) return
  item.replies.push(text)
  item.draft = ''
  reply.value = ''
  feedback.value = 'Демо-ответ добавлен в переписку.'
}

const composing = ref(props.compose ?? false)
const recipient = ref('')
const subject = ref('')
const body = ref('')
const outboxStatus = ref('')
watch(() => props.compose, (value) => { if (value) composing.value = true })

onMounted(() => {
  watch(() => [props.threadId, workspace.threads] as const, ([id]) => {
    const item = workspace.threads.find((thread) => thread.id === id)
    if (item) {
      filter.value = item.flags.includes('Архив') ? 'archive' : 'all'
      openMessage(item)
    }
  }, { immediate: true, flush: 'post' })
})

function composeMail() {
  if (!recipient.value.trim() || !subject.value.trim() || !body.value.trim()) return
  workspace.threads.unshift({
    id: Date.now(),
    from: recipient.value.trim(),
    subject: subject.value.trim(),
    text: body.value.trim(),
    time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    read: true,
    flags: ['Исходящее'],
    draft: '',
    replies: []
  })
  recipient.value = ''
  subject.value = ''
  body.value = ''
  filter.value = 'all'
  composing.value = false
  outboxStatus.value = 'Демо-письмо добавлено в список.'
}
</script>

<template>
  <section aria-label="Почта" class="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <div class="grid min-w-0 content-start gap-2">
      <B24DashboardToolbar class="h-auto flex-wrap gap-2 py-2">
        <B24Tabs v-model="filter" :items="filters" :content="false" size="sm" />
        <B24Button label="Новое письмо" color="air-primary" @click="composing = true" />
      </B24DashboardToolbar>
      <p v-if="outboxStatus" role="status">{{ outboxStatus }}</p>
      <B24PageCard v-for="item in visible" :key="item.id" :description="item.from" class="min-w-0">
        <template #title>
          <B24Button
            :label="item.subject"
            :color="item.read ? 'air-tertiary-no-accent' : 'air-secondary-accent'"
            :aria-pressed="selected === item.id"
            class="max-w-full"
            @click="openMessage(item)"
          />
        </template>
        <template #footer>
          <div class="flex flex-wrap items-center gap-2">
            <B24Badge :label="item.read ? 'Прочитано' : 'Новое'" />
            <span>{{ item.time }}</span>
            <B24Badge v-for="flag in item.flags" :key="flag" :label="flag" />
          </div>
        </template>
      </B24PageCard>
      <p v-if="!visible.length" role="status">В этом списке пока нет писем.</p>
    </div>

    <B24PageCard v-if="message && !compact" :title="message.subject" :description="message.from" class="min-w-0">
      <div class="grid gap-3">
        <p class="whitespace-pre-wrap break-words">{{ message.text }}</p>
        <p v-for="(text, index) in message.replies" :key="index" class="border-t pt-2 whitespace-pre-wrap break-words">
          <strong>Ваш ответ</strong><br>{{ text }}
        </p>
        <div class="flex flex-wrap gap-2">
          <B24Button v-if="message.order" label="Открыть заказ" @click="emit('openOrder', message.order); closeMail()" />
          <B24DropdownMenu :items="actions"><B24Button label="Действия с письмом" use-dropdown /></B24DropdownMenu>
          <B24Button label="Закрыть письмо" @click="closeMail" />
        </div>
        <form class="grid gap-2" @submit.prevent="sendReply(message)">
          <B24FormField label="Ответ">
            <B24Textarea v-model="reply" class="w-full" placeholder="Напишите ответ" @update:model-value="feedback = ''" />
          </B24FormField>
          <div class="flex flex-wrap gap-2">
            <B24Button label="Сохранить черновик" @click="saveDraft(message)" />
            <B24Button type="submit" label="Отправить ответ" color="air-primary" :disabled="!reply.trim()" />
          </div>
          <p v-if="feedback" role="status">{{ feedback }}</p>
        </form>
      </div>
    </B24PageCard>
    <p v-else-if="!compact" class="hidden self-center text-center lg:block">Выберите письмо, чтобы открыть переписку.</p>

    <B24Slideover v-model:open="mobileMail" :title="message?.subject" :description="message?.from">
      <template v-if="message" #body>
        <div class="grid gap-3">
          <p class="whitespace-pre-wrap break-words">{{ message.text }}</p>
          <p v-for="(text, index) in message.replies" :key="index" class="border-t pt-2 whitespace-pre-wrap break-words">
            <strong>Ваш ответ</strong><br>{{ text }}
          </p>
          <div class="flex flex-wrap gap-2">
            <B24Button v-if="message.order" label="Открыть заказ" @click="emit('openOrder', message.order); closeMail()" />
            <B24DropdownMenu :items="actions"><B24Button label="Действия с письмом" use-dropdown /></B24DropdownMenu>
            <B24Button label="Закрыть письмо" @click="closeMail" />
          </div>
          <form class="grid gap-2" @submit.prevent="sendReply(message)">
            <B24FormField label="Ответ">
              <B24Textarea v-model="reply" class="w-full" placeholder="Напишите ответ" @update:model-value="feedback = ''" />
            </B24FormField>
            <div class="flex flex-wrap gap-2">
              <B24Button label="Сохранить черновик" @click="saveDraft(message)" />
              <B24Button type="submit" label="Отправить ответ" color="air-primary" :disabled="!reply.trim()" />
            </div>
            <p v-if="feedback" role="status">{{ feedback }}</p>
          </form>
        </div>
      </template>
    </B24Slideover>

    <B24Modal v-model:open="composing" title="Новое письмо" description="Письмо сохранится только в этом демо.">
      <template #body>
        <form class="grid gap-3" @submit.prevent="composeMail">
          <B24FormField label="Получатель"><B24Input v-model="recipient" type="email" required /></B24FormField>
          <B24FormField label="Тема"><B24Input v-model="subject" required /></B24FormField>
          <B24FormField label="Текст письма"><B24Textarea v-model="body" class="w-full" required /></B24FormField>
          <B24Button type="submit" label="Сохранить письмо" color="air-primary" class="justify-self-start" />
        </form>
      </template>
    </B24Modal>
  </section>
</template>
