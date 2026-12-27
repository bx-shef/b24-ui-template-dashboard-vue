<script setup lang="ts">
import { useStorage } from '@vueuse/core'

defineOptions({ name: 'DashboardPagesSettingsNotifications' })

const state = useStorage<Record<string, boolean>>('dashboard-vue:preferences', {
  email: true,
  desktop: false,
  product_updates: true,
  weekly_digest: false,
  important_updates: true,
})

const sections = [
  {
    title: 'Каналы уведомлений',
    description: 'Где получать уведомления?',
    fields: [
      {
        name: 'email',
        label: 'Эл. почта',
        description: 'Получать ежедневную подборку по почте.',
      },
      {
        name: 'desktop',
        label: 'На компьютере',
        description: 'Показывать уведомления на компьютере.',
      },
    ],
  },
  {
    title: 'Настройки подписок',
    description: 'Выберите интересующие вас рассылки.',
    fields: [
      {
        name: 'weekly_digest',
        label: 'Еженедельная подборка',
        description: 'Получать главные новости раз в неделю.',
      },
      {
        name: 'product_updates',
        label: 'Обновления продукта',
        description: 'Получать обзор новых функций раз в месяц.',
      },
      {
        name: 'important_updates',
        label: 'Важные изменения',
        description:
          'Сообщать об изменениях безопасности и технических работах.',
      },
    ],
  },
]
</script>

<template>
  <div v-for="(section, index) in sections" :key="index">
    <B24PageCard
      :title="section.title"
      :description="section.description"
      variant="naked"
      class="mb-4"
    />

    <B24PageCard
      variant="outline-no-accent"
      class="dashboard-frame"
      :b24ui="{ container: 'divide-y divide-default' }"
    >
      <B24FormField
        v-for="field in section.fields"
        :key="field.name"
        :name="field.name"
        :label="field.label"
        :description="field.description"
        class="flex items-center justify-between not-last:pb-4 gap-2"
      >
        <B24Switch v-model="state[field.name]" />
      </B24FormField>
    </B24PageCard>
  </div>
</template>
