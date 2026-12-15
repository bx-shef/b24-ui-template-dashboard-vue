<template>
  <B24Error
    id="dashboard-content"
    :error="{ statusCode: 404, statusMessage: 'Страница не найдена', message: 'Проверьте адрес или вернитесь на главную.' }"
    :as="{ root: 'main' }"
    :clear="{ label: 'На главную', to: '/' }"
  />
</template>
