<script setup lang="ts">
import { ru } from '@bxshefby/b24ui-nuxt/locale'
</script>
<template>
  <B24App :locale="ru" :toaster="{ position: 'bottom-right' }">
    <RouterView />
  </B24App>
</template>
