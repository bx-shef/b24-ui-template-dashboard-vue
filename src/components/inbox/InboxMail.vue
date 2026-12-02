<script setup lang="ts">
import AlertIcon from '@bitrix24/b24icons-vue/button/AlertIcon'
import AttachIcon from '@bitrix24/b24icons-vue/solid/AttachIcon'
import BookmarkIcon from '@bitrix24/b24icons-vue/solid/BookmarkIcon'
import CircleCheckIcon from '@bitrix24/b24icons-vue/solid/CircleCheckIcon'
import CrossMIcon from '@bitrix24/b24icons-vue/outline/CrossMIcon'
import MailIcon from '@bitrix24/b24icons-vue/button/MailIcon'
import MoreVerticalMIcon from '@bitrix24/b24icons-vue/outline/MoreVerticalMIcon'
import PauseMIcon from '@bitrix24/b24icons-vue/outline/PauseMIcon'
import ReplyIcon from '@bitrix24/b24icons-vue/actions/ReplyIcon'
import SendIcon from '@bitrix24/b24icons-vue/outline/SendIcon'
import { useToast } from '@bxshefby/b24ui-nuxt/composables/useToast'

import { replies, drafts, mails } from '../../composables/useWorkspace'
import { useStorage } from '@vueuse/core'
import { ref, watch } from 'vue'
import { format } from 'date-fns'
import type { Mail } from '../../types'

const props = defineProps<{
  mail: Mail
}>()

const emits = defineEmits(['close'])

const dropdownItems = [
  [
    {
      label: 'Отметить непрочитанным',
      icon: CircleCheckIcon,
      onSelect: () => {
        const mail = mails.value.find((item) => item.id === props.mail.id)
        if (mail) mail.unread = true
      },
    },
    {
      label: 'Отметить важным',
      icon: AlertIcon,
      onSelect: () => mark('Важное'),
    },
  ],
  [
    {
      label: 'В избранное',
      icon: BookmarkIcon,
      onSelect: () => mark('В избранном'),
    },
    {
      label: 'Отключить уведомления',
      icon: PauseMIcon,
      onSelect: () => mark('Без уведомлений'),
    },
  ],
]

const toast = useToast()

const replyInput = ref<{ textareaRef: HTMLTextAreaElement }>()
const reply = ref('')
const flags = useStorage<Record<number, string[]>>(
  'dashboard-vue:mail-flags',
  {},
)
function mark(flag: string) {
  const selected = flags.value[props.mail.id] || []
  flags.value[props.mail.id] = selected.includes(flag)
    ? selected.filter((item) => item !== flag)
    : [...selected, flag]
}
function archive() {
  mails.value = mails.value.filter((mail) => mail.id !== props.mail.id)
  emits('close')
}
function saveDraft() {
  drafts.value[props.mail.id] = reply.value
  toast.add({ title: 'Черновик сохранён' })
}
const attachment = ref<HTMLInputElement>()
function attach() {
  const file = attachment.value?.files?.[0]
  if (file) reply.value += '\nПриложение: ' + file.name
}
watch(
  () => props.mail.id,
  (id) => {
    reply.value = drafts.value[id] || ''
  },
  { immediate: true },
)
const loading = ref(false)

function onSubmit() {
  const text = reply.value.trim()
  if (!text) return
  replies.value[props.mail.id] = [...(replies.value[props.mail.id] || []), text]
  drafts.value[props.mail.id] = ''
  loading.value = true

  setTimeout(() => {
    reply.value = ''

    toast.add({
      title: 'Ответ сохранён',
      description: 'Ответ добавлен в демопереписку.',
      icon: CircleCheckIcon,
      color: 'air-primary-success',
    })

    loading.value = false
  }, 1000)
}
</script>

<template>
  <B24DashboardPanel id="inbox-2">
    <B24DashboardNavbar :title="mail.subject" :toggle="false">
      <template #leading>
        <B24Button
          :icon="CrossMIcon"
          color="air-tertiary-no-accent"
          variant="ghost"
          class="-ms-1.5"
          @click="emits('close')"
        />
      </template>

      <template #right>
        <B24Tooltip text="Архивировать">
          <B24Button
            :icon="MailIcon"
            aria-label="Архивировать"
            color="air-tertiary-no-accent"
            variant="ghost"
            @click="archive"
          />
        </B24Tooltip>

        <B24Tooltip text="Ответить">
          <B24Button
            :icon="ReplyIcon"
            aria-label="Ответить"
            color="air-tertiary-no-accent"
            variant="ghost"
            @click="replyInput?.textareaRef?.focus()"
          />
        </B24Tooltip>

        <B24DropdownMenu :items="dropdownItems">
          <B24Button
            :icon="MoreVerticalMIcon"
            color="air-tertiary-no-accent"
            variant="ghost"
          />
        </B24DropdownMenu>
      </template>
    </B24DashboardNavbar>

    <div
      class="flex flex-col sm:flex-row justify-between gap-1 p-4 sm:px-6 border-b border-default"
    >
      <div class="flex items-start gap-4 sm:my-1.5">
        <B24Avatar v-bind="mail.from.avatar" :alt="mail.from.name" size="3xl" />

        <div class="min-w-0">
          <p class="font-semibold text-highlighted">
            {{ mail.from.name }}
          </p>
          <p class="text-muted">
            {{ mail.from.email }}
          </p>
        </div>
      </div>

      <p class="max-sm:pl-16 text-muted text-sm sm:mt-2">
        {{ format(new Date(mail.date), 'dd MMM HH:mm') }}
      </p>
    </div>

    <div class="flex-1 p-4 sm:p-6 overflow-y-auto">
      <p class="whitespace-pre-wrap">
        {{ mail.body }}
      </p>
    </div>

    <ul class="px-4 sm:px-6">
      <li v-for="flag in flags[mail.id]" :key="flag">{{ flag }}</li>
      <li
        v-for="(message, index) in replies[mail.id]"
        :key="index"
        class="bg-elevated rounded p-2 mb-2 whitespace-pre-wrap"
      >
        {{ message }}
      </li>
    </ul>
    <div class="pb-4 px-4 sm:px-6 shrink-0">
      <B24Card
        variant="subtle"
        class="mt-auto"
        :b24ui="{ header: 'flex items-center gap-1.5 text-dimmed' }"
      >
        <template #header>
          <ReplyIcon class="size-5" />

          <span class="text-sm truncate">
            Ответ для {{ mail.from.name }} ({{ mail.from.email }})
          </span>
        </template>

        <input ref="attachment" hidden type="file" @change="attach" >
        <form @submit.prevent="onSubmit">
          <B24Textarea
            ref="replyInput"
            v-model="reply"
            color="air-tertiary-no-accent"
            variant="none"
            required
            autoresize
            placeholder="Напишите ответ…"
            :rows="4"
            :disabled="loading"
            class="w-full"
            :b24ui="{ base: 'p-0 resize-none' }"
          />

          <div class="flex items-center justify-between">
            <B24Tooltip text="Прикрепить файл">
              <B24Button
                color="air-tertiary-no-accent"
                variant="ghost"
                :icon="AttachIcon"
                aria-label="Прикрепить имя файла"
                @click="attachment?.click()"
              />
            </B24Tooltip>

            <div class="flex items-center justify-end gap-2">
              <B24Button
                color="air-tertiary-no-accent"
                variant="ghost"
                label="Сохранить черновик"
                @click="saveDraft"
              />
              <B24Button
                type="submit"
                color="air-tertiary-no-accent"
                :loading="loading"
                label="Отправить"
                :icon="SendIcon"
              />
            </div>
          </div>
        </form>
      </B24Card>
    </div>
  </B24DashboardPanel>
</template>
