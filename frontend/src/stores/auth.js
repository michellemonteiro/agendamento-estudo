import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || null)
  const loading = ref(false)

  // Getters
  const isAuthenticated = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  // Actions
  const login = async (credentials) => {
    try {
      loading.value = true
      const response = await authApi.login(credentials)
      
      if (response.success) {
        const { user: userData, token: tokenData } = response.data
        user.value = userData
        token.value = tokenData
        localStorage.setItem('token', tokenData)
        
        // Configurar token no axios
        authApi.setAuthToken(tokenData)
        
        return { success: true }
      }
      
      return { success: false, message: response.message }
    } catch (error) {
      console.error('Erro no login:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erro ao fazer login' 
      }
    } finally {
      loading.value = false
    }
  }

  const register = async (userData) => {
    try {
      loading.value = true
      const response = await authApi.register(userData)
      
      if (response.success) {
        const { user: newUser, token: tokenData } = response.data
        user.value = newUser
        token.value = tokenData
        localStorage.setItem('token', tokenData)
        
        // Configurar token no axios
        authApi.setAuthToken(tokenData)
        
        return { success: true }
      }
      
      return { success: false, message: response.message }
    } catch (error) {
      console.error('Erro no registro:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erro ao fazer registro' 
      }
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      // Chamar API de logout se necessário
      if (token.value) {
        await authApi.logout()
      }
    } catch (error) {
      console.error('Erro no logout:', error)
    } finally {
      // Limpar dados locais
      user.value = null
      token.value = null
      localStorage.removeItem('token')
      authApi.removeAuthToken()
    }
  }

  const fetchProfile = async () => {
    try {
      if (!token.value) return false
      
      loading.value = true
      const response = await authApi.getProfile()
      
      if (response.success) {
        user.value = response.data.user
        return true
      }
      
      return false
    } catch (error) {
      console.error('Erro ao buscar perfil:', error)
      // Se o token for inválido, fazer logout
      if (error.response?.status === 401) {
        await logout()
      }
      return false
    } finally {
      loading.value = false
    }
  }

  const updateProfile = async (profileData) => {
    try {
      loading.value = true
      const response = await authApi.updateProfile(profileData)
      
      if (response.success) {
        user.value = response.data.user
        return { success: true }
      }
      
      return { success: false, message: response.message }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erro ao atualizar perfil' 
      }
    } finally {
      loading.value = false
    }
  }

  const changePassword = async (passwordData) => {
    try {
      loading.value = true
      const response = await authApi.changePassword(passwordData)
      
      return { success: response.success, message: response.message }
    } catch (error) {
      console.error('Erro ao alterar senha:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erro ao alterar senha' 
      }
    } finally {
      loading.value = false
    }
  }

  const refreshToken = async () => {
    try {
      if (!token.value) return false
      
      const response = await authApi.refreshToken()
      
      if (response.success) {
        const { token: newToken } = response.data
        token.value = newToken
        localStorage.setItem('token', newToken)
        authApi.setAuthToken(newToken)
        return true
      }
      
      return false
    } catch (error) {
      console.error('Erro ao renovar token:', error)
      await logout()
      return false
    }
  }

  const setUser = (userData) => {
    user.value = userData
  }

  const initializeAuth = async () => {
    // Se há token salvo, tentar buscar o perfil do usuário
    if (token.value) {
      authApi.setAuthToken(token.value)
      await fetchProfile()
    }
  }

  return {
    // State
    user,
    token,
    loading,
    
    // Getters
    isAuthenticated,
    isAdmin,
    
    // Actions
    login,
    register,
    logout,
    fetchProfile,
    updateProfile,
    changePassword,
    refreshToken,
    setUser,
    initializeAuth
  }
})
