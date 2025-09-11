<template>
  <div class="max-w-4xl mx-auto py-6 px-4">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Meu Perfil</h1>
      <p class="text-gray-600 mt-2">Gerencie suas informações pessoais e configurações</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>

    <!-- Profile Content -->
    <div v-else class="space-y-6">
      <!-- Profile Overview Card -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div class="flex items-center space-x-4">
          <div class="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center" data-testid="user-avatar">
            <span class="text-2xl font-bold text-white">
              {{ user?.name?.charAt(0)?.toUpperCase() || 'U' }}
            </span>
          </div>
          <div class="flex-1">
            <h2 class="text-2xl font-semibold text-gray-900">{{ user?.name }}</h2>
            <p class="text-gray-600">{{ user?.email }}</p>
            <p class="text-sm text-gray-500">Membro desde {{ formatDate(user?.created_at) }}</p>
          </div>
          <div class="text-right">
            <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
              {{ user?.role === 'admin' ? 'Administrador' : 'Usuário' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Tabs Navigation -->
      <div class="border-b border-gray-200">
        <nav class="-mb-px flex space-x-8">
          <button
            @click="activeTab = 'profile'"
            :class="[
              'py-2 px-1 border-b-2 font-medium text-sm',
              activeTab === 'profile'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            Informações Pessoais
          </button>
          <button
            @click="activeTab = 'security'"
            :class="[
              'py-2 px-1 border-b-2 font-medium text-sm',
              activeTab === 'security'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            Segurança
          </button>
          <button
            @click="activeTab = 'appointments'"
            :class="[
              'py-2 px-1 border-b-2 font-medium text-sm',
              activeTab === 'appointments'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            Meus Agendamentos
          </button>
        </nav>
      </div>

      <!-- Tab Content -->
      <div class="mt-6">
        <!-- Profile Information Tab -->
        <div v-if="activeTab === 'profile'" class="space-y-6">
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Informações Pessoais</h3>
            
            <form @submit.prevent="updateProfile" class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                  <input
                    v-model="profileForm.name"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    :class="{ 'border-red-500': errors.name }"
                    required
                  >
                  <p v-if="errors.name" class="text-red-500 text-sm mt-1">{{ errors.name }}</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                  <input
                    v-model="profileForm.email"
                    type="email"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    :class="{ 'border-red-500': errors.email }"
                    required
                  >
                  <p v-if="errors.email" class="text-red-500 text-sm mt-1">{{ errors.email }}</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <input
                    v-model="profileForm.phone"
                    type="tel"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    :class="{ 'border-red-500': errors.phone }"
                    placeholder="(11) 99999-9999"
                  >
                  <p v-if="errors.phone" class="text-red-500 text-sm mt-1">{{ errors.phone }}</p>
                </div>
              </div>

              <div class="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  @click="resetProfileForm"
                  class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  :disabled="updating"
                  class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span v-if="updating" class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Salvando...
                  </span>
                  <span v-else>Salvar Alterações</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Security Tab -->
        <div v-if="activeTab === 'security'" class="space-y-6">
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Alterar Senha</h3>
            
            <form @submit.prevent="changePassword" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Senha Atual</label>
                <input
                  v-model="passwordForm.currentPassword"
                  type="password"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  :class="{ 'border-red-500': errors.currentPassword }"
                  required
                >
                <p v-if="errors.currentPassword" class="text-red-500 text-sm mt-1">{{ errors.currentPassword }}</p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Nova Senha</label>
                  <input
                    v-model="passwordForm.newPassword"
                    type="password"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    :class="{ 'border-red-500': errors.newPassword }"
                    required
                  >
                  <p v-if="errors.newPassword" class="text-red-500 text-sm mt-1">{{ errors.newPassword }}</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Confirmar Nova Senha</label>
                  <input
                    v-model="passwordForm.confirmPassword"
                    type="password"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    :class="{ 'border-red-500': errors.confirmPassword }"
                    required
                  >
                  <p v-if="errors.confirmPassword" class="text-red-500 text-sm mt-1">{{ errors.confirmPassword }}</p>
                </div>
              </div>

              <div class="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  @click="resetPasswordForm"
                  class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  :disabled="changingPassword"
                  class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span v-if="changingPassword" class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Alterando...
                  </span>
                  <span v-else>Alterar Senha</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Appointments Tab -->
        <div v-if="activeTab === 'appointments'" class="space-y-6">
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div class="flex justify-between items-center mb-4">
              <h3 class="text-lg font-semibold text-gray-900">Meus Agendamentos</h3>
              <router-link
                to="/appointments/new"
                class="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                Novo Agendamento
              </router-link>
            </div>

            <!-- Appointments List -->
            <div v-if="appointments.length === 0" class="text-center py-8">
              <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
              <h3 class="mt-2 text-sm font-medium text-gray-900">Nenhum agendamento</h3>
              <p class="mt-1 text-sm text-gray-500">Você ainda não possui agendamentos.</p>
            </div>

            <div v-else class="space-y-4">
              <div
                v-for="appointment in appointments.slice(0, 5)"
                :key="appointment.id"
                class="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                data-testid="appointment-item"
              >
                <div class="flex justify-between items-start">
                  <div class="flex-1">
                    <div class="flex items-center space-x-3">
                      <h4 class="text-lg font-medium text-gray-900">{{ appointment.pet_name }}</h4>
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                            :class="getStatusClass(appointment.status)">
                        {{ getStatusText(appointment.status) }}
                      </span>
                    </div>
                    <p class="text-sm text-gray-600 mt-1">{{ appointment.pet_type }} - {{ appointment.pet_breed }}</p>
                    <p class="text-sm text-gray-500 mt-1">{{ appointment.reason }}</p>
                    <p class="text-sm text-gray-500">
                      {{ formatDate(appointment.appointment_date) }} às {{ appointment.appointment_time }}
                    </p>
                  </div>
                  <div class="flex space-x-2">
                    <router-link
                      :to="`/appointments/${appointment.id}/edit`"
                      class="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Editar
                    </router-link>
                  </div>
                </div>
              </div>

              <div v-if="appointments.length > 5" class="text-center pt-4">
                <router-link
                  to="/appointments"
                  class="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Ver todos os agendamentos ({{ appointments.length }})
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Success/Error Messages -->
    <div v-if="message" class="fixed top-4 right-4 z-50">
      <div :class="[
        'rounded-md p-4 shadow-lg',
        message.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
      ]">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg v-if="message.type === 'success'" class="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
            <svg v-else class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
            </svg>
          </div>
          <div class="ml-3">
            <p :class="[
              'text-sm font-medium',
              message.type === 'success' ? 'text-green-800' : 'text-red-800'
            ]">
              {{ message.text }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { authApi, appointmentApi } from '../services/api'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Reactive data
const loading = ref(true)
const updating = ref(false)
const changingPassword = ref(false)
const activeTab = ref('profile')
const user = ref(null)
const appointments = ref([])
const message = ref(null)

// Forms
const profileForm = reactive({
  name: '',
  email: '',
  phone: ''
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const errors = reactive({})

// Computed
const hasProfileChanges = computed(() => {
  return profileForm.name !== user.value?.name ||
         profileForm.email !== user.value?.email ||
         profileForm.phone !== user.value?.phone
})

// Methods
const loadUserProfile = async () => {
  try {
    loading.value = true
    const response = await authApi.getProfile()
    user.value = response.data.user
    
    // Populate form with current user data
    profileForm.name = user.value.name
    profileForm.email = user.value.email
    profileForm.phone = user.value.phone || ''
  } catch (error) {
    console.error('Erro ao carregar perfil:', error)
    showMessage('Erro ao carregar perfil do usuário', 'error')
  } finally {
    loading.value = false
  }
}

const loadUserAppointments = async () => {
  try {
    const response = await appointmentApi.getUserAppointments()
    console.log('Resposta da API de agendamentos:', response)
    
    // A resposta pode vir em diferentes formatos
    if (Array.isArray(response)) {
      appointments.value = response
    } else if (response && Array.isArray(response.data)) {
      appointments.value = response.data
    } else if (response && response.appointments && Array.isArray(response.appointments)) {
      appointments.value = response.appointments
    } else {
      appointments.value = []
    }
    
    console.log('Agendamentos carregados:', appointments.value)
  } catch (error) {
    console.error('Erro ao carregar agendamentos:', error)
    appointments.value = []
  }
}

const updateProfile = async () => {
  try {
    updating.value = true
    clearErrors()
    
    const response = await authApi.updateProfile(profileForm)
    user.value = response.data.user
    
    // Update auth store
    authStore.setUser(user.value)
    
    showMessage('Perfil atualizado com sucesso!', 'success')
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error)
    
    if (error.response?.data?.errors) {
      Object.assign(errors, error.response.data.errors)
    } else {
      showMessage(error.response?.data?.message || 'Erro ao atualizar perfil', 'error')
    }
  } finally {
    updating.value = false
  }
}

const changePassword = async () => {
  try {
    changingPassword.value = true
    clearErrors()
    
    // Validate passwords match
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = 'As senhas não coincidem'
      changingPassword.value = false
      return
    }
    
    const response = await authApi.changePassword({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    })
    
    if (response && response.success) {
      showMessage('Senha alterada com sucesso!', 'success')
      resetPasswordForm()
    } else {
      showMessage(response?.message || 'Erro ao alterar senha', 'error')
    }
  } catch (error) {
    console.error('Erro ao alterar senha:', error)
    
    if (error.response?.data?.errors) {
      Object.assign(errors, error.response.data.errors)
    } else {
      showMessage(error.response?.data?.message || 'Erro ao alterar senha', 'error')
    }
  } finally {
    changingPassword.value = false
  }
}

const resetProfileForm = () => {
  if (user.value) {
    profileForm.name = user.value.name || ''
    profileForm.email = user.value.email || ''
    profileForm.phone = user.value.phone || ''
  }
  clearErrors()
}

const resetPasswordForm = () => {
  passwordForm.currentPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  clearErrors()
}

const clearErrors = () => {
  Object.keys(errors).forEach(key => delete errors[key])
}

const showMessage = (text, type) => {
  message.value = { text, type }
  setTimeout(() => {
    message.value = null
  }, 5000)
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('pt-BR')
}

const getStatusClass = (status) => {
  const classes = {
    scheduled: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    no_show: 'bg-yellow-100 text-yellow-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const getStatusText = (status) => {
  const texts = {
    scheduled: 'Agendado',
    completed: 'Concluído',
    cancelled: 'Cancelado',
    no_show: 'Não compareceu'
  }
  return texts[status] || status
}

// Lifecycle
onMounted(async () => {
  await Promise.all([
    loadUserProfile(),
    loadUserAppointments()
  ])
})
</script>
