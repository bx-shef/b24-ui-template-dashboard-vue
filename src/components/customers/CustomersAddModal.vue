<script setup lang="ts">
import PlusMIcon from '@bitrix24/b24icons-vue/outline/PlusMIcon'
import { useToast } from '@bxshefby/b24ui-nuxt/composables/useToast'

import { ref, reactive } from 'vue'
import * as z from 'zod'
import type { FormSubmitEvent } from '@bxshefby/b24ui-nuxt/runtime/types/form.js'

import { customers } from '../../composables/useWorkspace'

const schema = z.object({
  name: z.string().min(2, 'Введите минимум два символа'),
  email: z.email('Введите корректную почту'),
})
const open = ref(false)

type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  name: '',
  email: '',
})
const toast = useToast()
async function onSubmit(event: FormSubmitEvent<Schema>) {
  const { name, email } = event.data
  customers.value.unshift({
    id: Date.now(),
    name,
    email,
    avatar: { alt: name },
    location: '—',
    status: 'subscribed',
  })
  state.name = ''
  state.email = ''
  toast.add({
    title: 'Готово',
    description: `Добавлен клиент ${event.data.name}`,
    color: 'air-primary-success',
  })
  open.value = false
}
</script>

<template>
  <B24Modal
    v-model:open="open"
    title="Новый клиент"
    description="Введите имя и электронную почту клиента."
  >
    <B24Button label="Новый клиент" color="air-primary" :icon="PlusMIcon" />

    <template #body>
      <B24Form
        :schema="schema"
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <B24FormField label="Имя" name="name">
          <B24Input
            v-model="state.name"
            placeholder="Иван Петров"
            class="w-full"
          />
        </B24FormField>
        <B24FormField label="Эл. почта" name="email">
          <B24Input
            v-model="state.email"
            placeholder="john.doe@example.com"
            class="w-full"
          />
        </B24FormField>
        <div class="flex justify-end gap-2">
          <B24Button
            label="Отмена"
            color="air-tertiary-no-accent"
            variant="subtle"
            @click="open = false"
          />
          <B24Button
            label="Создать"
            color="air-primary"
            variant="solid"
            type="submit"
          />
        </div>
      </B24Form>
    </template>
  </B24Modal>
</template>
