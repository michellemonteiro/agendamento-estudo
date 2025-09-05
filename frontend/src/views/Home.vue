<template>
  <div class="home">
    <!-- Hero Section -->
    <div class="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center">
          <h1 class="text-4xl font-bold mb-4">
            🏥 Clínica Veterinária
          </h1>
          <p class="text-xl mb-8">
            Agende consultas para seus pets de forma rápida e segura
          </p>
          <div class="space-x-4">
            <router-link 
              v-if="!isAuthenticated"
              to="/register" 
              class="btn bg-white text-primary-600 hover:bg-gray-100"
            >
              Cadastre-se
            </router-link>
            <router-link 
              v-if="!isAuthenticated"
              to="/login" 
              class="btn-outline border-white text-white hover:bg-white hover:text-primary-600"
            >
              Entrar
            </router-link>
            <router-link 
              v-if="isAuthenticated"
              to="/appointments/new" 
              class="btn bg-white text-primary-600 hover:bg-gray-100"
            >
              Agendar Consulta
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Features Section -->
    <div class="py-16 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-900 mb-4">
            Por que escolher nossa clínica?
          </h2>
        </div>
        
        <div class="grid md:grid-cols-3 gap-8">
          <div class="text-center">
            <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-2xl">📅</span>
            </div>
            <h3 class="text-xl font-semibold mb-2">Agendamento Online</h3>
            <p class="text-gray-600">
              Agende consultas 24h por dia, de qualquer lugar
            </p>
          </div>
          
          <div class="text-center">
            <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-2xl">👨‍⚕️</span>
            </div>
            <h3 class="text-xl font-semibold mb-2">Profissionais Qualificados</h3>
            <p class="text-gray-600">
              Veterinários experientes e dedicados
            </p>
          </div>
          
          <div class="text-center">
            <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-2xl">💝</span>
            </div>
            <h3 class="text-xl font-semibold mb-2">Cuidado Especial</h3>
            <p class="text-gray-600">
              Tratamento personalizado para cada pet
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Services Section -->
    <div class="py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-900 mb-4">
            Nossos Serviços
          </h2>
        </div>
        
        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="card">
            <div class="card-body text-center">
              <span class="text-3xl mb-4 block">🩺</span>
              <h3 class="text-lg font-semibold mb-2">Consultas</h3>
              <p class="text-gray-600">Exames de rotina e check-ups</p>
            </div>
          </div>
          
          <div class="card">
            <div class="card-body text-center">
              <span class="text-3xl mb-4 block">💉</span>
              <h3 class="text-lg font-semibold mb-2">Vacinação</h3>
              <p class="text-gray-600">Vacinas essenciais para seu pet</p>
            </div>
          </div>
          
          <div class="card">
            <div class="card-body text-center">
              <span class="text-3xl mb-4 block">🔬</span>
              <h3 class="text-lg font-semibold mb-2">Exames</h3>
              <p class="text-gray-600">Exames laboratoriais e de imagem</p>
            </div>
          </div>
          
          <div class="card">
            <div class="card-body text-center">
              <span class="text-3xl mb-4 block">🦷</span>
              <h3 class="text-lg font-semibold mb-2">Odontologia</h3>
              <p class="text-gray-600">Cuidados com a saúde bucal</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Contact Section -->
    <div class="py-16 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-900 mb-4">
            Entre em Contato
          </h2>
        </div>
        
        <div class="grid md:grid-cols-3 gap-8 text-center">
          <div>
            <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-xl">📍</span>
            </div>
            <h3 class="font-semibold mb-2">Endereço</h3>
            <p class="text-gray-600">
              Rua das Flores, 123<br>
              Centro - São Paulo, SP
            </p>
          </div>
          
          <div>
            <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-xl">📞</span>
            </div>
            <h3 class="font-semibold mb-2">Telefone</h3>
            <p class="text-gray-600">
              (11) 99999-9999<br>
              (11) 88888-8888
            </p>
          </div>
          
          <div>
            <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span class="text-xl">🕒</span>
            </div>
            <h3 class="font-semibold mb-2">Horário</h3>
            <p class="text-gray-600">
              Segunda a Sexta: 8h às 18h<br>
              Sábado: 8h às 12h
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const isAuthenticated = computed(() => authStore.isAuthenticated)
</script>
