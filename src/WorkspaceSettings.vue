<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { roles, useWorkspace } from './utils/workspace'
import type { Workspace } from './utils/workspace'

defineProps<{ path: string }>()
const workspace = useWorkspace()
const emit = defineEmits<{ reset: [] }>()
const tabs = [
  { label: 'Профиль', to: '/settings' },
  { label: 'Сотрудники', to: '/settings/members' },
  { label: 'Уведомления', to: '/settings/notifications' },
  { label: 'Безопасность', to: '/settings/security' }
]
const profile = reactive({ ...workspace.profile })
const profileStatus = ref('')
const avatarError = ref('')
watch(() => workspace.profile, (value) => Object.assign(profile, value))

function saveProfile() {
  if (profile.name.trim().length < 2 || profile.username.trim().length < 2) return
  Object.assign(workspace.profile, { ...profile, name: profile.name.trim(), username: profile.username.trim() })
  profileStatus.value = 'Профиль сохранён в этом браузере.'
}

function updateAvatar(event: Event) {
  avatarError.value = ''
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type) || file.size > 1_048_576) {
    avatarError.value = 'Выберите изображение JPG, PNG или GIF размером до 1 МБ.'
    input.value = ''
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') profile.avatar = reader.result
    profileStatus.value = ''
  }
  reader.onerror = () => { avatarError.value = 'Не удалось открыть изображение.' }
  reader.readAsDataURL(file)
}

const memberQuery = ref('')
const filteredMembers = computed(() => {
  const search = memberQuery.value.trim().toLowerCase()
  return workspace.members.filter((item) =>
    [item.name, item.email].some((value) => value.toLowerCase().includes(search))
  )
})
const memberEditor = ref(false)
const memberForm = reactive({ id: 0, name: '', email: '', role: roles[0]! })
const memberStatus = ref('')
const memberError = ref('')
function editMember(item?: Workspace['members'][number]) {
  Object.assign(memberForm, item ?? { id: 0, name: '', email: '', role: roles[0]! })
  memberError.value = ''
  memberEditor.value = true
}

function saveMember() {
  const name = memberForm.name.trim()
  const email = memberForm.email.trim().toLowerCase()
  if (name.length < 2 || !email) return
  if (workspace.members.some((item) => item.id !== memberForm.id && item.email === email)) {
    memberError.value = 'Сотрудник с таким адресом уже есть.'
    return
  }
  const edited = workspace.members.find((item) => item.id === memberForm.id)
  if (edited) Object.assign(edited, { ...memberForm, name, email })
  else workspace.members.push({ ...memberForm, id: Date.now(), name, email })
  memberEditor.value = false
  memberQuery.value = ''
  memberStatus.value = edited ? 'Данные сотрудника сохранены.' : 'Приглашение добавлено в демо-команду.'
}
const removing = ref<Workspace['members'][number]>()
const confirmMember = computed({
  get: () => Boolean(removing.value),
  set: (open) => { if (!open) removing.value = undefined }
})
function removeMember() {
  if (!removing.value) return
  workspace.members = workspace.members.filter((item) => item.id !== removing.value!.id)
  removing.value = undefined
  memberStatus.value = 'Сотрудник удалён из демо-команды.'
}
function memberActions(item: Workspace['members'][number]) {
  return [
    { label: 'Редактировать', onSelect: () => editMember(item) },
    { label: 'Удалить', onSelect: () => { removing.value = item } }
  ]
}

const currentPassword = ref('')
const newPassword = ref('')
const passwordMessage = ref('')
const passwordError = ref(false)
function checkPassword() {
  passwordError.value = true
  if (currentPassword.value.length < 8 || newPassword.value.length < 8) {
    passwordMessage.value = 'Оба тестовых пароля должны содержать не менее восьми символов.'
  } else if (currentPassword.value === newPassword.value) {
    passwordMessage.value = 'Тестовые пароли должны различаться.'
  } else {
    passwordMessage.value = 'Проверка пройдена. Тестовые пароли очищены.'
    passwordError.value = false
    currentPassword.value = ''
    newPassword.value = ''
  }
}

const resetOpen = ref(false)
const resetStatus = ref('')
function resetDemo() {
  emit('reset')
  resetOpen.value = false
  passwordMessage.value = ''
  currentPassword.value = ''
  newPassword.value = ''
  resetStatus.value = 'Восстановлены исходные данные демо.'
}
</script>

<template>
  <section aria-label="Настройки рабочего места" class="grid min-w-0 gap-5">
    <nav aria-label="Разделы настроек" class="flex flex-wrap gap-2">
      <B24Button v-for="tab in tabs" :key="tab.to" v-bind="tab" :aria-current="path === tab.to ? 'page' : undefined" :color="path === tab.to ? 'air-selection' : 'air-tertiary-no-accent'" />
    </nav>
    <div class="mx-auto grid w-full min-w-0 max-w-3xl gap-4">
      <B24PageCard v-if="path === '/settings/notifications'" title="Уведомления" description="Выберите каналы и события, за которыми следите в кабинете.">
        <fieldset v-for="(group, index) in [workspace.channels.slice(0, 2), workspace.channels.slice(2)]" :key="index" class="grid min-w-0 gap-2">
          <legend class="font-semibold">{{ index === 0 ? 'Каналы' : 'События' }}</legend>
          <div v-for="channel in group" :key="channel.label" class="border-t py-2">
            <B24Switch v-model="channel.enabled" :label="channel.label" :description="channel.description" />
          </div>
        </fieldset>
      </B24PageCard>

      <B24PageCard v-else-if="path === '/settings/members'" title="Сотрудники" :description="workspace.team">
        <div class="flex flex-wrap gap-2">
          <B24Input v-model="memberQuery" aria-label="Найти сотрудника" placeholder="Имя или электронная почта" />
          <B24Button label="Пригласить сотрудника" color="air-primary" @click="editMember()" />
        </div>
        <p v-if="memberStatus" role="status">{{ memberStatus }}</p>
        <ul>
          <li v-for="member in filteredMembers" :key="member.id" class="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t py-3">
            <B24User :name="member.name" :description="member.email" />
            <div class="flex flex-wrap items-center gap-2">
              <B24Select v-model="member.role" :items="roles" :aria-label="'Роль: ' + member.name" @update:model-value="memberStatus = 'Роль обновлена.'" />
              <B24DropdownMenu :items="memberActions(member)">
                <B24Button :aria-label="'Действия: ' + member.name" label="Действия" use-dropdown />
              </B24DropdownMenu>
            </div>
          </li>
        </ul>
        <p v-if="!filteredMembers.length" role="status">Сотрудник не найден.</p>
        <B24Modal v-model:open="memberEditor" :title="memberForm.id ? 'Редактировать сотрудника' : 'Пригласить сотрудника'" description="Письмо на адрес не отправляется.">
          <template #body>
            <form class="grid gap-3" @submit.prevent="saveMember">
              <B24FormField label="Имя сотрудника"><B24Input v-model="memberForm.name" required minlength="2" /></B24FormField>
              <B24FormField label="Электронная почта сотрудника"><B24Input v-model="memberForm.email" type="email" required /></B24FormField>
              <B24FormField label="Роль сотрудника"><B24Select v-model="memberForm.role" :items="roles" /></B24FormField>
              <p v-if="memberError" role="alert">{{ memberError }}</p>
              <B24Button type="submit" color="air-primary" label="Сохранить сотрудника" class="justify-self-start" />
            </form>
          </template>
        </B24Modal>
        <B24Modal v-model:open="confirmMember" title="Удалить сотрудника?" :description="removing?.name">
          <template #footer>
            <B24Button label="Отмена" @click="confirmMember = false" />
            <B24Button label="Подтвердить удаление" color="air-secondary-alert" @click="removeMember" />
          </template>
        </B24Modal>
      </B24PageCard>

      <template v-else-if="path === '/settings/security'">
        <B24PageCard title="Пароль" description="Проверьте форму на вымышленных паролях.">
          <form class="grid gap-3" novalidate @submit.prevent="checkPassword">
            <B24FormField label="Текущий тестовый пароль"><B24Input v-model="currentPassword" type="password" autocomplete="off" /></B24FormField>
            <B24FormField label="Новый тестовый пароль"><B24Input v-model="newPassword" type="password" autocomplete="new-password" /></B24FormField>
            <B24Button type="submit" label="Проверить пароль" color="air-primary" class="justify-self-start" />
            <p v-if="passwordMessage" :role="passwordError ? 'alert' : 'status'">{{ passwordMessage }}</p>
          </form>
        </B24PageCard>
        <B24PageCard title="Активные сеансы" description="Демонстрационные устройства, с которых открыт кабинет.">
          <div v-for="session in workspace.sessions" :key="session.name" class="flex flex-wrap items-center justify-between gap-2 border-t py-3">
            <strong>{{ session.name }}</strong>
            <B24Badge v-if="session.current" label="Текущий сеанс" />
            <B24Button v-else label="Завершить сеанс" color="air-secondary-alert" @click="workspace.sessions = workspace.sessions.filter((item) => item !== session)" />
          </div>
        </B24PageCard>
        <B24PageCard title="Демо-аккаунт" description="Удалите свои изменения из этого браузера и восстановите исходный пример.">
          <B24Button label="Сбросить демо-аккаунт" color="air-secondary-alert" @click="resetOpen = true" />
          <p v-if="resetStatus" role="status">{{ resetStatus }}</p>
          <B24Modal v-model:open="resetOpen" title="Восстановить исходное демо?" description="Изменения профиля, команды, клиентов и переписки будут удалены из этого браузера.">
            <template #footer>
              <B24Button label="Отмена" @click="resetOpen = false" />
              <B24Button label="Сбросить локальные данные" color="air-secondary-alert" @click="resetDemo" />
            </template>
          </B24Modal>
        </B24PageCard>
      </template>

      <B24PageCard v-else title="Профиль менеджера" description="Сведения используются в этом кабинете.">
        <form class="grid gap-4" @input="profileStatus = ''" @submit.prevent="saveProfile">
          <B24FormField label="Имя"><B24Input v-model="profile.name" required minlength="2" /></B24FormField>
          <B24FormField label="Электронная почта"><B24Input v-model="profile.email" type="email" required /></B24FormField>
          <B24FormField label="Имя пользователя"><B24Input v-model="profile.username" required minlength="2" /></B24FormField>
          <B24FormField label="Должность"><B24Input v-model="profile.position" /></B24FormField>
          <div class="flex flex-wrap items-center gap-3">
            <B24Avatar :src="profile.avatar || undefined" :alt="profile.name" />
            <label class="grid gap-1">Фото профиля
              <input class="max-w-full" type="file" accept="image/jpeg,image/png,image/gif" @change="updateAvatar">
            </label>
          </div>
          <p v-if="avatarError" role="alert">{{ avatarError }}</p>
          <B24FormField label="Подпись в письмах"><B24Textarea v-model="profile.signature" class="w-full" /></B24FormField>
          <B24Button label="Сохранить профиль" class="justify-self-start" type="submit" color="air-primary" />
          <p v-if="profileStatus" role="status">{{ profileStatus }}</p>
        </form>
      </B24PageCard>
    </div>
  </section>
</template>
