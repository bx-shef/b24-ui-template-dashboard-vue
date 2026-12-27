<script setup lang="ts">
import * as z from 'zod'
import { useToast } from '@bxshefby/b24ui-nuxt/composables/useToast'
import { reactive, ref } from 'vue'
import type { FormError } from '@bxshefby/b24ui-nuxt/runtime/types/form.js'

defineOptions({ name: 'DashboardPagesSettingsSecurity' })

const passwordSchema = z.object({
  current: z.string().min(8, 'Введите не менее 8 символов'),
  new: z.string().min(8, 'Введите не менее 8 символов'),
})

type PasswordSchema = z.output<typeof passwordSchema>

const password = reactive<Partial<PasswordSchema>>({
  current: '',
  new: '',
})

const toast = useToast()
const confirming = ref(false)
function resetDemo() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('dashboard-vue:')) localStorage.removeItem(key)
  }
  window.location.assign('/')
}
function validatePassword() {
  password.current = ''
  password.new = ''
  toast.add({
    title: 'Проверка пройдена',
    description:
      'Демонстрационный пароль принят. Введённые данные удалены из формы.',
  })
}
const validate = (state: Partial<PasswordSchema>): FormError[] => {
  const errors: FormError[] = []
  if (state.current && state.new && state.current === state.new) {
    errors.push({ name: 'new', message: 'Пароли должны различаться' })
  }
  return errors
}
</script>

<template>
  <B24PageCard
    title="Пароль"
    description="Проверьте смену пароля на тестовых данных. Введённый пароль используется только для проверки формы."
    variant="outline-no-accent"
    class="dashboard-frame dashboard-password"
  >
    <B24Form
      :schema="passwordSchema"
      :state="password"
      :validate="validate"
      class="flex flex-col gap-4 max-w-xs"
      @submit="validatePassword"
    >
      <B24FormField name="current" label="Текущий пароль">
        <B24Input
          v-model="password.current"
          type="password"
          autocomplete="off"
          class="w-full"
        />
      </B24FormField>

      <B24FormField name="new" label="Новый пароль">
        <B24Input
          v-model="password.new"
          type="password"
          autocomplete="new-password"
          class="w-full"
        />
      </B24FormField>

      <B24Button label="Обновить" class="w-fit dashboard-frame dashboard-label" type="submit" />
    </B24Form>
  </B24PageCard>

  <B24PageCard
    title="Данные мастерской"
    description="Восстановите исходные записи демонстрации на этом устройстве."
    class="dashboard-frame bg-linear-to-tl from-error/10 from-5% to-default"
  >
    <template #footer>
      <B24Button
        label="Сбросить демоданные"
        class="dashboard-change"
        color="air-primary-alert"
        @click="confirming = true"
      />
      <B24Modal
        v-model:open="confirming"
        title="Удалить ваши изменения?"
        description="Письма, клиенты и настройки вернутся к исходному состоянию."
        ><template #body
          ><div class="flex gap-2">
            <B24Button label="Отмена" @click="confirming = false" /><B24Button
              label="Сбросить"
              class="dashboard-change"
              color="air-primary-alert"
              @click="resetDemo"
            /></div></template
      ></B24Modal>
    </template>
  </B24PageCard>
</template>
