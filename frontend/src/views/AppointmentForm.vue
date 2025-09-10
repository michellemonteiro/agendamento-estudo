<template>
  <div class="max-w-4xl mx-auto py-6 px-4">
    <!-- Header -->
    <div class="mb-6">
      <div class="flex items-center gap-4 mb-2">
        <router-link to="/appointments" class="text-primary-600 hover:text-primary-700">
          ← Voltar aos agendamentos
        </router-link>
      </div>
      <h1 class="text-3xl font-bold text-gray-900">
        {{ isEditing ? 'Editar' : 'Novo' }} Agendamento
      </h1>
      <p class="text-gray-600 mt-1">
        {{ isEditing ? 'Atualize os dados do seu agendamento' : 'Agende uma consulta para seu pet' }}
      </p>
    </div>

    <!-- Formulário -->
    <div class="card">
      <div class="card-body">
        <form @submit.prevent="handleSubmit" class="space-y-6">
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
            <p class="text-sm text-danger-600">{{ error }}</p>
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
          <h3 class="font-semibold text-blue-900 mb-2">📋 Informações Importantes</h3>
          <ul class="text-sm text-blue-800 space-y-1">
            <li>• Chegue 10 minutos antes do horário agendado</li>
            <li>• Traga documentos do pet se disponível</li>
            <li>• Em caso de emergência, entre em contato</li>
            <li>• Cancelamentos com até 24h de antecedência</li>
          </ul>
        </div>
      </div>
      
      <div class="card bg-green-50 border-green-200">
        <div class="card-body">
          <h3 class="font-semibold text-green-900 mb-2">🏥 Nossa Clínica</h3>
          <ul class="text-sm text-green-800 space-y-1">
            <li>• Segunda a Sexta: 8h às 18h</li>
            <li>• Sábado: 8h às 12h</li>
            <li>• Domingo: Fechado</li>
            <li>• Tel: (11) 99999-9999</li>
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
    const response = await appointmentApi.getAppointment(id)
    const appointment = response.data
    
    // Preencher formulário
    Object.assign(form, {
      pet_name: appointment.pet_name,
      pet_type: appointment.pet_type,
      pet_breed: appointment.pet_breed || '',
      appointment_date: appointment.appointment_date,
      appointment_time: appointment.appointment_time,
      reason: appointment.reason,
      notes: appointment.notes || ''
    })
    
    // Carregar horários disponíveis
    await loadAvailableTimes()
  } catch (err) {
    error.value = 'Erro ao carregar agendamento. Tente novamente.'
    console.error('Erro ao carregar agendamento:', err)
  } finally {
    loading.value = false
  }
}

// Enviar formulário
const handleSubmit = async () => {
  try {
    loading.value = true
    error.value = ''
    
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
