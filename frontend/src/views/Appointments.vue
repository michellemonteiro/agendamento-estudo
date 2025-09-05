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
        <span class="mr-2">➕</span>
        Novo Agendamento
      </router-link>
    </div>

    <!-- Filtros -->
    <div class="card mb-6">
      <div class="card-body">
        <div class="grid md:grid-cols-4 gap-4">
          <div>
            <label class="form-label">Status</label>
            <select v-model="filters.status" class="input">
              <option value="">Todos</option>
              <option value="scheduled">Agendado</option>
              <option value="confirmed">Confirmado</option>
              <option value="completed">Concluído</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>
          
          <div>
            <label class="form-label">Data Inicial</label>
            <input 
              type="date" 
              v-model="filters.startDate" 
              class="input"
            />
          </div>
          
          <div>
            <label class="form-label">Data Final</label>
            <input 
              type="date" 
              v-model="filters.endDate" 
              class="input"
            />
          </div>
          
          <div class="flex items-end">
            <button 
              @click="loadAppointments" 
              class="btn-secondary w-full"
              :disabled="loading"
            >
              <span v-if="loading">🔄</span>
              <span v-else>🔍</span>
              Filtrar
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
                class="btn-outline btn-sm"
                title="Editar"
              >
                ✏️
              </button>
              <button 
                @click="cancelAppointment(appointment)"
                v-if="appointment.status === 'scheduled' || appointment.status === 'confirmed'"
                class="btn-outline btn-sm text-danger-600 hover:bg-danger-50"
                title="Cancelar"
              >
                ❌
              </button>
              <button 
                @click="deleteAppointment(appointment)"
                class="btn-outline btn-sm text-danger-600 hover:bg-danger-50"
                title="Excluir"
              >
                🗑️
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-12">
      <div class="text-6xl mb-4">📅</div>
      <h3 class="text-xl font-semibold text-gray-900 mb-2">
        Nenhum agendamento encontrado
      </h3>
      <p class="text-gray-600 mb-6">
        Você ainda não tem agendamentos. Que tal agendar a primeira consulta?
      </p>
      <router-link to="/appointments/new" class="btn-primary">
        Agendar Consulta
      </router-link>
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
  endDate: ''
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

// Carregar dados iniciais
onMounted(() => {
  loadAppointments()
})
</script>
