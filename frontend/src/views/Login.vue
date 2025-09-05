<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <div class="mx-auto h-12 w-12 bg-primary-600 rounded-lg flex items-center justify-center">
          <span class="text-white font-bold text-lg">🏥</span>
        </div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Entrar na sua conta
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Ou
          <router-link to="/register" class="font-medium text-primary-600 hover:text-primary-500">
            cadastre-se gratuitamente
          </router-link>
        </p>
      </div>
      
      <form class="mt-8 space-y-6" @submit.prevent="handleLogin">
        <div class="space-y-4">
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
            <label for="password" class="form-label">Senha</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              v-model="form.password"
              class="input"
              placeholder="Sua senha"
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
            class="btn-primary w-full"
          >
            <span v-if="loading">Entrando...</span>
            <span v-else>Entrar</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const loading = ref(false)
const error = ref('')

const form = reactive({
  email: '',
  password: ''
})

const handleLogin = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const result = await authStore.login(form)
    
    if (result.success) {
      // Redirecionar para a página que o usuário tentou acessar ou home
      const redirectTo = route.query.redirect || '/'
      router.push(redirectTo)
    } else {
      error.value = result.message
    }
  } catch (err) {
    error.value = 'Erro ao fazer login. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>
