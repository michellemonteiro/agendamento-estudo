<template>
  <div class="max-w-6xl mx-auto py-6 px-4">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Meus Agendamentos</h1>
        <p class="text-gray-600 mt-1">Gerencie suas consultas veterinárias</p>
      </div>
      <router-link 
        to="/appointments/new" 
        class="btn-primary"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
        </svg>
        Novo Agendamento
      </router-link>
    </div>

    <!-- Filtros -->
    <div class="card mb-6">
      <div class="card-body">
        <div class="grid md:grid-cols-6 gap-4">
          <div>
            <label class="form-label">Status</label>
            <select v-model="filters.status" class="input" @change="loadAppointments">
              <option value="">Todos</option>
              <option value="scheduled">Agendado</option>
              <option value="confirmed">Confirmado</option>
              <option value="completed">Concluído</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>
          
          <div>
            <label class="form-label">Tipo de Pet</label>
            <select v-model="filters.petType" class="input" @change="loadAppointments">
              <option value="">Todos</option>
              <option value="Cachorro">Cachorro</option>
              <option value="Gato">Gato</option>
              <option value="Ave">Ave</option>
              <option value="Réptil">Réptil</option>
              <option value="Outros">Outros</option>
            </select>
          </div>
          
          <div>
            <label class="form-label">Data Inicial</label>
            <input 
              type="date" 
              v-model="filters.startDate" 
              class="input"
              @change="loadAppointments"
            />
          </div>
          
          <div>
            <label class="form-label">Data Final</label>
            <input 
              type="date" 
              v-model="filters.endDate" 
              class="input"
              @change="loadAppointments"
            />
          </div>
          
          <div>
            <label class="form-label">Motivo</label>
            <select v-model="filters.reason" class="input" @change="loadAppointments">
              <option value="">Todos</option>
              <option value="Consulta de Rotina">Consulta de Rotina</option>
              <option value="Vacinação">Vacinação</option>
              <option value="Exame">Exame</option>
              <option value="Cirurgia">Cirurgia</option>
              <option value="Emergência">Emergência</option>
            </select>
          </div>
          
          <div class="flex flex-col">
            <label class="form-label opacity-0">Ação</label>
            <button 
              @click="clearFilters" 
              class="btn-outline w-full"
            >
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
              Limpar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      <p class="mt-2 text-gray-600">Carregando agendamentos...</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="card border-danger-200 bg-danger-50">
      <div class="card-body">
        <p class="text-danger-600">{{ error }}</p>
        <button @click="loadAppointments" class="btn-outline mt-2">
          Tentar novamente
        </button>
      </div>
    </div>

    <!-- Lista de Agendamentos -->
    <div v-else-if="appointments.length > 0" class="space-y-4">
      <div 
        v-for="appointment in appointments" 
        :key="appointment.id"
        class="card hover:shadow-md transition-shadow"
      >
        <div class="card-body">
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-2">
                <h3 class="text-lg font-semibold text-gray-900">
                  {{ appointment.pet_name }}
                </h3>
                <span 
                  :class="getStatusClass(appointment.status)"
                  class="px-2 py-1 rounded-full text-xs font-medium"
                >
                  {{ getStatusText(appointment.status) }}
                </span>
              </div>
              
              <div class="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <span class="font-medium">Pet:</span> 
                  {{ appointment.pet_name }} ({{ appointment.pet_type }})
                  <span v-if="appointment.pet_breed">- {{ appointment.pet_breed }}</span>
                </div>
                
                <div>
                  <span class="font-medium">Data:</span> 
                  {{ formatDate(appointment.appointment_date) }}
                </div>
                
                <div>
                  <span class="font-medium">Horário:</span> 
                  {{ appointment.appointment_time }}
                </div>
                
                <div>
                  <span class="font-medium">Motivo:</span> 
                  {{ appointment.reason }}
                </div>
              </div>
              
              <div v-if="appointment.notes" class="mt-2">
                <span class="font-medium text-sm">Observações:</span>
                <p class="text-sm text-gray-600 mt-1">{{ appointment.notes }}</p>
              </div>
            </div>
            
            <div class="flex gap-2 ml-4">
              <button 
                @click="editAppointment(appointment)"
                class="btn-outline btn-sm text-primary-500 hover:bg-primary-50"
                title="Editar"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                </svg>
              </button>
              <button 
                @click="cancelAppointment(appointment)"
                v-if="appointment.status === 'scheduled' || appointment.status === 'confirmed'"
                class="btn-outline btn-sm text-warning-600 hover:bg-warning-50"
                title="Cancelar"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
              <button 
                @click="deleteAppointment(appointment)"
                class="btn-outline btn-sm text-danger-600 hover:bg-danger-50"
                title="Excluir"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-12">
      <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
      </div>
      <h3 class="text-xl font-semibold text-gray-900 mb-2">
        {{ getEmptyStateTitle() }}
      </h3>
      <p class="text-gray-600 mb-6">
        {{ getEmptyStateMessage() }}
      </p>
      <div class="space-x-4">
        <button 
          v-if="hasActiveFilters()"
          @click="clearFilters" 
          class="btn-outline"
        >
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
          Limpar Filtros
        </button>
        <router-link to="/appointments/new" class="btn-primary">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
          Agendar Consulta
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { appointmentApi } from '@/services/api'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

const router = useRouter()

const loading = ref(false)
const error = ref('')
const appointments = ref([])

const filters = reactive({
  status: '',
  startDate: '',
  endDate: '',
  petType: '',
  reason: ''
})

// Carregar agendamentos
const loadAppointments = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const params = {}
    if (filters.status) params.status = filters.status
    if (filters.startDate) params.startDate = filters.startDate
    if (filters.endDate) params.endDate = filters.endDate
    if (filters.petType) params.petType = filters.petType
    if (filters.reason) params.reason = filters.reason
    
    console.log('Carregando agendamentos com params:', params)
    const response = await appointmentApi.getUserAppointments(params)
    console.log('Resposta da API:', response)
    appointments.value = response.data.appointments || []
    console.log('Agendamentos carregados:', appointments.value)
  } catch (err) {
    error.value = 'Erro ao carregar agendamentos. Tente novamente.'
    console.error('Erro ao carregar agendamentos:', err)
  } finally {
    loading.value = false
  }
}

// Formatar data
const formatDate = (dateString) => {
  try {
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: ptBR })
  } catch {
    return dateString
  }
}

// Classes de status
const getStatusClass = (status) => {
  const classes = {
    scheduled: 'bg-blue-100 text-blue-800',
    confirmed: 'bg-green-100 text-green-800',
    completed: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

// Texto de status
const getStatusText = (status) => {
  const texts = {
    scheduled: 'Agendado',
    confirmed: 'Confirmado',
    completed: 'Concluído',
    cancelled: 'Cancelado'
  }
  return texts[status] || status
}

// Editar agendamento
const editAppointment = (appointment) => {
  router.push(`/appointments/${appointment.id}/edit`)
}

// Cancelar agendamento
const cancelAppointment = async (appointment) => {
  if (!confirm('Tem certeza que deseja cancelar este agendamento?')) {
    return
  }
  
  try {
    await appointmentApi.cancelAppointment(appointment.id)
    await loadAppointments() // Recarregar lista
  } catch (err) {
    alert('Erro ao cancelar agendamento. Tente novamente.')
  }
}

// Excluir agendamento
const deleteAppointment = async (appointment) => {
  if (!confirm('Tem certeza que deseja excluir este agendamento? Esta ação não pode ser desfeita.')) {
    return
  }
  
  try {
    await appointmentApi.deleteAppointment(appointment.id)
    await loadAppointments() // Recarregar lista
  } catch (err) {
    alert('Erro ao excluir agendamento. Tente novamente.')
  }
}

// Limpar filtros
const clearFilters = () => {
  filters.status = ''
  filters.startDate = ''
  filters.endDate = ''
  filters.petType = ''
  filters.reason = ''
  loadAppointments()
}

// Verificar se há filtros ativos
const hasActiveFilters = () => {
  return filters.status || filters.startDate || filters.endDate || filters.petType || filters.reason
}

// Gerar título do estado vazio baseado nos filtros
const getEmptyStateTitle = () => {
  if (!hasActiveFilters()) {
    return 'Nenhum agendamento encontrado'
  }
  
  if (filters.status) {
    const statusTexts = {
      scheduled: 'Agendados',
      confirmed: 'Confirmados', 
      completed: 'Concluídos',
      cancelled: 'Cancelados'
    }
    return `Nenhum agendamento ${statusTexts[filters.status] || filters.status} encontrado`
  }
  
  if (filters.petType) {
    return `Nenhum agendamento para ${filters.petType} encontrado`
  }
  
  if (filters.reason) {
    return `Nenhum agendamento de ${filters.reason} encontrado`
  }
  
  if (filters.startDate || filters.endDate) {
    return 'Nenhum agendamento no período selecionado'
  }
  
  return 'Nenhum agendamento encontrado'
}

// Gerar mensagem do estado vazio baseado nos filtros
const getEmptyStateMessage = () => {
  if (!hasActiveFilters()) {
    return 'Você ainda não tem agendamentos. Que tal agendar a primeira consulta?'
  }
  
  if (filters.status === 'cancelled') {
    return 'Você não possui agendamentos cancelados. Que bom!'
  }
  
  if (filters.status === 'completed') {
    return 'Você não possui agendamentos concluídos ainda.'
  }
  
  if (filters.petType) {
    return `Você não possui agendamentos para ${filters.petType}. Que tal agendar uma consulta?`
  }
  
  if (filters.reason) {
    return `Você não possui agendamentos de ${filters.reason}. Que tal agendar uma consulta?`
  }
  
  if (filters.startDate || filters.endDate) {
    return 'Não há agendamentos no período selecionado. Tente outro período ou limpe os filtros.'
  }
  
  return 'Tente ajustar os filtros ou limpe-os para ver todos os agendamentos.'
}

// Carregar dados iniciais
onMounted(() => {
  loadAppointments()
})
</script>
