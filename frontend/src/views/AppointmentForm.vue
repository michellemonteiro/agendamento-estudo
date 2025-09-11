<template>
  <div class="max-w-4xl mx-auto py-6 px-4">
    <!-- Header -->
    <div class="mb-6">
      <div class="flex items-center gap-4 mb-2">
        <router-link to="/appointments" class="text-primary-600 hover:text-primary-700">
          ← Voltar aos agendamentos
        </router-link>
      </div>
      <div class="flex items-center gap-3">
        <h1 class="text-3xl font-bold text-gray-900">
          {{ isEditing ? 'Editar' : 'Novo' }} Agendamento
        </h1>
        <span 
          v-if="appointmentStatus && isEditing"
          :class="getStatusClass(appointmentStatus)"
          class="px-3 py-1 rounded-full text-sm font-medium"
        >
          {{ getStatusText(appointmentStatus) }}
        </span>
      </div>
      <p class="text-gray-600 mt-1">
        {{ isEditing ? 'Atualize os dados do seu agendamento' : 'Agende uma consulta para seu pet' }}
      </p>
    </div>

    <!-- Formulário -->
    <div class="card">
      <div class="card-body">
        <form @submit.prevent="handleSubmit" class="space-y-6" :class="{ 'opacity-50 pointer-events-none': appointmentStatus === 'cancelled' || appointmentStatus === 'completed' }">
          <!-- Dados do Pet -->
          <div class="grid md:grid-cols-2 gap-6">
            <div>
              <label for="pet_name" class="form-label">Nome do Pet *</label>
              <input
                id="pet_name"
                v-model="form.pet_name"
                type="text"
                required
                class="input"
                placeholder="Ex: Rex, Luna, Thor"
              />
            </div>
            
            <div>
              <label for="pet_type" class="form-label">Tipo de Pet *</label>
              <select
                id="pet_type"
                v-model="form.pet_type"
                required
                class="input"
              >
                <option value="">Selecione...</option>
                <option value="Cachorro">Cachorro</option>
                <option value="Gato">Gato</option>
                <option value="Ave">Ave</option>
                <option value="Peixe">Peixe</option>
                <option value="Réptil">Réptil</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
            
            <div>
              <label for="pet_breed" class="form-label">Raça</label>
              <input
                id="pet_breed"
                v-model="form.pet_breed"
                type="text"
                class="input"
                placeholder="Ex: Golden Retriever, Persa"
              />
            </div>
            
            <div>
              <label for="reason" class="form-label">Motivo da Consulta *</label>
              <select
                id="reason"
                v-model="form.reason"
                required
                class="input"
              >
                <option value="">Selecione...</option>
                <option value="Consulta de Rotina">Consulta de Rotina</option>
                <option value="Vacinação">Vacinação</option>
                <option value="Exame">Exame</option>
                <option value="Cirurgia">Cirurgia</option>
                <option value="Emergência">Emergência</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
          </div>

          <!-- Data e Horário -->
          <div class="grid md:grid-cols-2 gap-6">
            <div>
              <label for="appointment_date" class="form-label">Data da Consulta *</label>
              <input
                id="appointment_date"
                v-model="form.appointment_date"
                type="date"
                required
                :min="minDate"
                class="input"
                @change="loadAvailableTimes"
                @input="loadAvailableTimes"
              />
            </div>
            
            <div>
              <label for="appointment_time" class="form-label">Horário *</label>
              <select
                id="appointment_time"
                v-model="form.appointment_time"
                required
                class="input"
                :disabled="!form.appointment_date || loadingTimes"
              >
                <option value="">
                  {{ loadingTimes ? 'Carregando horários...' : 'Selecione uma data primeiro' }}
                </option>
                <option 
                  v-for="time in availableTimes" 
                  :key="time"
                  :value="time"
                >
                  {{ time }}
                </option>
              </select>
            </div>
          </div>

          <!-- Observações -->
          <div>
            <label for="notes" class="form-label">Observações</label>
            <textarea
              id="notes"
              v-model="form.notes"
              rows="4"
              class="input"
              placeholder="Informações adicionais sobre o pet ou sintomas..."
            ></textarea>
          </div>

          <!-- Erro -->
        <div v-if="error" class="bg-danger-50 border border-danger-200 rounded-md p-4">
          <div class="flex items-center">
            <svg class="w-5 h-5 text-danger-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
            <p class="text-sm text-danger-600">{{ error }}</p>
          </div>
        </div>

          <!-- Botões -->
          <div class="flex gap-4 pt-4">
            <button
              type="submit"
              :disabled="loading"
              class="btn-primary flex-1"
            >
              <span v-if="loading">
                <span class="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                {{ isEditing ? 'Salvando...' : 'Agendando...' }}
              </span>
              <span v-else>
                {{ isEditing ? 'Salvar Alterações' : 'Agendar Consulta' }}
              </span>
            </button>
            
            <router-link 
              v-if="!isEditing || (appointmentStatus !== 'cancelled' && appointmentStatus !== 'completed')"
              to="/appointments" 
              class="btn-outline"
            >
              Cancelar
            </router-link>
          </div>
        </form>
      </div>
    </div>

    <!-- Informações -->
    <div class="mt-6 grid md:grid-cols-2 gap-6">
      <div class="card bg-blue-50 border-blue-200">
        <div class="card-body">
          <div class="flex items-center gap-2 mb-3">
            <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <h3 class="font-semibold text-blue-900">Informações Importantes</h3>
          </div>
          <ul class="text-sm text-blue-800 space-y-2">
            <li class="flex items-start gap-2">
              <svg class="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Chegue 10 minutos antes do horário agendado
            </li>
            <li class="flex items-start gap-2">
              <svg class="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              Traga documentos do pet se disponível
            </li>
            <li class="flex items-start gap-2">
              <svg class="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
              Em caso de emergência, entre em contato
            </li>
            <li class="flex items-start gap-2">
              <svg class="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
              Cancelamentos com até 24h de antecedência
            </li>
          </ul>
        </div>
      </div>
      
      <div class="card bg-green-50 border-green-200">
        <div class="card-body">
          <div class="flex items-center gap-2 mb-3">
            <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
            </svg>
            <h3 class="font-semibold text-green-900">Nossa Clínica</h3>
          </div>
          <ul class="text-sm text-green-800 space-y-2">
            <li class="flex items-start gap-2">
              <svg class="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Segunda a Sexta: 8h às 18h
            </li>
            <li class="flex items-start gap-2">
              <svg class="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Sábado: 8h às 12h
            </li>
            <li class="flex items-start gap-2">
              <svg class="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728"></path>
              </svg>
              Domingo: Fechado
            </li>
            <li class="flex items-start gap-2">
              <svg class="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
              </svg>
              Tel: (11) 99999-9999
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { appointmentApi } from '@/services/api'
import { format, addDays } from 'date-fns'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const loadingTimes = ref(false)
const error = ref('')
const availableTimes = ref([])
const appointmentStatus = ref('')

const form = reactive({
  pet_name: '',
  pet_type: '',
  pet_breed: '',
  appointment_date: '',
  appointment_time: '',
  reason: '',
  notes: ''
})

// Verificar se está editando
const isEditing = computed(() => route.params.id)

// Data mínima (hoje)
const minDate = computed(() => {
  return format(new Date(), 'yyyy-MM-dd')
})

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

// Carregar horários disponíveis
const loadAvailableTimes = async () => {
  if (!form.appointment_date) {
    availableTimes.value = []
    return
  }
  
  try {
    loadingTimes.value = true
    console.log('Carregando horários para:', form.appointment_date)
    
    // Adicionando um pequeno atraso para garantir que a API tenha tempo de responder
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const response = await appointmentApi.getAvailableTimes(form.appointment_date)
    console.log('Resposta da API:', response)
    
    // Garantir que os horários sejam carregados corretamente
    if (response.data && response.data.times && response.data.times.length > 0) {
      availableTimes.value = response.data.times
      console.log('Horários disponíveis:', availableTimes.value)
    } else {
      console.warn('Nenhum horário disponível retornado pela API')
      availableTimes.value = []
    }
  } catch (err) {
    console.error('Erro ao carregar horários:', err)
    availableTimes.value = []
  } finally {
    // Pequeno atraso antes de desativar o estado de carregamento
    setTimeout(() => {
      loadingTimes.value = false
    }, 300)
  }
}

// Watcher para carregar horários quando a data mudar
watch(() => form.appointment_date, (newDate) => {
  if (newDate) {
    loadAvailableTimes()
  }
})

// Carregar dados para edição
const loadAppointment = async (id) => {
  try {
    loading.value = true
    error.value = ''
    const response = await appointmentApi.getAppointment(id)
    
    // O interceptor retorna response.data, então response já é o objeto data
    // A estrutura é: { success: true, data: { appointment: {...} } }
    const appointment = response.data?.appointment
    
    // Verificar se o agendamento foi encontrado
    if (!appointment || !appointment.id) {
      error.value = 'Agendamento não encontrado.'
      console.error('Agendamento não encontrado na resposta:', appointment)
      return
    }
    
    // Salvar status do agendamento
    appointmentStatus.value = appointment.status
    
    // Verificar se o agendamento pode ser editado
    if (appointment.status === 'cancelled') {
      error.value = 'Agendamentos cancelados não podem ser editados.'
      // Não retorna aqui para permitir ver os dados
    }
    
    if (appointment.status === 'completed') {
      error.value = 'Agendamentos concluídos não podem ser editados.'
      // Não retorna aqui para permitir ver os dados
    }
    
    // Formatar data para input
    const formattedDate = appointment.appointment_date.split('T')[0]
    
    // Formatar horário para input (remover segundos se existirem)
    const formattedTime = appointment.appointment_time && appointment.appointment_time.includes(':') 
      ? appointment.appointment_time.substring(0, 5) // Remove segundos (08:00:00 -> 08:00)
      : appointment.appointment_time
    
    // Preencher formulário
    Object.assign(form, {
      pet_name: appointment.pet_name,
      pet_type: appointment.pet_type,
      pet_breed: appointment.pet_breed || '',
      appointment_date: formattedDate,
      appointment_time: formattedTime,
      reason: appointment.reason,
      notes: appointment.notes || ''
    })
    
    
    // Carregar horários disponíveis
    try {
      await loadAvailableTimes()
    } catch (err) {
      console.warn('Erro ao carregar horários disponíveis:', err)
      // Não falha o carregamento por causa dos horários
    }
  } catch (err) {
    error.value = 'Erro ao carregar agendamento. Tente novamente.'
    console.error('Erro ao carregar agendamento:', err)
    console.error('Detalhes do erro:', err.response?.data)
  } finally {
    loading.value = false
  }
}

// Enviar formulário
const handleSubmit = async () => {
  try {
    loading.value = true
    error.value = ''
    
    console.log('Dados sendo enviados:', form)
    
    if (isEditing.value) {
      await appointmentApi.updateAppointment(route.params.id, form)
    } else {
      await appointmentApi.createAppointment(form)
    }
    
    router.push('/appointments')
  } catch (err) {
    error.value = err.response?.data?.message || 'Erro ao salvar agendamento. Tente novamente.'
    console.error('Erro ao salvar agendamento:', err)
  } finally {
    loading.value = false
  }
}

// Carregar dados iniciais
onMounted(() => {
  if (isEditing.value) {
    loadAppointment(route.params.id)
  }
})
</script>
