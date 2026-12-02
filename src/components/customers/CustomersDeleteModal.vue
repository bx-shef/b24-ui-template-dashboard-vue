<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    count?: number
  }>(),
  {
    count: 0,
  },
)

const emit = defineEmits<{ confirm: [] }>()
const open = ref(false)

async function onSubmit() {
  emit('confirm')
  open.value = false
}
</script>

<template>
  <B24Modal
    v-model:open="open"
    :title="`Удалить клиентов (${count})`"
    :description="`Удалить выбранные записи из списка?`"
  >
    <slot />

    <template #body>
      <div class="flex justify-end gap-2">
        <B24Button
          label="Отмена"
          color="air-tertiary-no-accent"
          variant="subtle"
          @click="open = false"
        />
        <B24Button
          label="Удалить"
          color="air-primary-alert"
          variant="solid"
          loading-auto
          @click="onSubmit"
        />
      </div>
    </template>
  </B24Modal>
</template>
