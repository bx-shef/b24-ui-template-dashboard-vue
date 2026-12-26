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

function onSubmit() {
  emit('confirm')
  open.value = false
}
</script>

<template>
  <B24Modal
    v-model:open="open"
    :title="`Удалить клиентов из списка (${count})?`"
    description="Выбранные записи исчезнут из списка в этом браузере. Отменить удаление нельзя."
    :confirm="{
      warning: true,
      actions: [
        { key: 'cancel', label: 'Отмена' },
        { key: 'confirm', label: 'Удалить' }
      ]
    }"
    @confirm="onSubmit"
  >
    <slot />
  </B24Modal>
</template>
