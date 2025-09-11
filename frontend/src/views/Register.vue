<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <div class="mx-auto h-12 w-12 bg-primary-600 rounded-lg flex items-center justify-center">
          <span class="text-white font-bold text-lg">🏥</span>
        </div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Criar conta
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Ou
          <router-link to="/login" class="font-medium text-primary-600 hover:text-primary-500">
            faça login se já tem uma conta
          </router-link>
        </p>
      </div>
      
      <form class="mt-8 space-y-6" @submit.prevent="handleRegister">
        <div class="space-y-4">
          <div>
            <label for="name" class="form-label">Nome completo</label>
            <input
              id="name"
              name="name"
              type="text"
              required
              v-model="form.name"
              class="input"
              placeholder="Seu nome completo"
            />
          </div>
          
          <div>
            <label for="email" class="form-label">E-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              v-model="form.email"
              class="input"
              placeholder="seu@email.com"
            />
          </div>
          
          <div>
            <label for="phone" class="form-label">Telefone</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              v-model="form.phone"
              class="input"
              placeholder="(11) 99999-9999"
            />
          </div>
          
          <div>
            <label for="password" class="form-label">Senha</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              v-model="form.password"
              class="input"
              placeholder="Mínimo 6 caracteres"
            />
          </div>
          
          <div>
            <label for="confirmPassword" class="form-label">Confirmar senha</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              v-model="form.confirmPassword"
              class="input"
              placeholder="Confirme sua senha"
            />
          </div>
        </div>

        <div v-if="error" class="bg-danger-50 border border-danger-200 rounded-md p-4">
          <p class="text-sm text-danger-600">{{ error }}</p>
        </div>

        <div>
          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-gray-800 text-white hover:bg-gray-700 focus:ring-primary-500 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200"
            style="background-color: #1f2937 !important; color: white !important;"
          >
            <span v-if="loading">Criando conta...</span>
            <span v-else>Criar conta</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const error = ref('')

const form = reactive({
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
})

const handleRegister = async () => {
  try {
    loading.value = true
    error.value = ''
    
    // Validações básicas
    if (form.password !== form.confirmPassword) {
      error.value = 'As senhas não coincidem'
      return
    }
    
    if (form.password.length < 6) {
      error.value = 'A senha deve ter pelo menos 6 caracteres'
      return
    }
    
    const result = await authStore.register({
      name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password
    })
    
    if (result.success) {
      router.push('/')
    } else {
      error.value = result.message
    }
  } catch (err) {
    error.value = 'Erro ao criar conta. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>
