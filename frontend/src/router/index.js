import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Importar componentes
const Home = () => import('@/views/Home.vue')
const Login = () => import('@/views/Login.vue')
const Register = () => import('@/views/Register.vue')
const Profile = () => import('@/views/Profile.vue')
const Appointments = () => import('@/views/Appointments.vue')
const AppointmentForm = () => import('@/views/AppointmentForm.vue')
const Admin = () => import('@/views/Admin.vue')
const NotFound = () => import('@/views/NotFound.vue')

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: 'Início' }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: 'Login', guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { title: 'Cadastro', guest: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { title: 'Meu Perfil', requiresAuth: true }
  },
  {
    path: '/appointments',
    name: 'Appointments',
    component: Appointments,
    meta: { title: 'Meus Agendamentos', requiresAuth: true }
  },
  {
    path: '/appointments/new',
    name: 'NewAppointment',
    component: AppointmentForm,
    meta: { title: 'Novo Agendamento', requiresAuth: true }
  },
  {
    path: '/appointments/:id/edit',
    name: 'EditAppointment',
    component: AppointmentForm,
    meta: { title: 'Editar Agendamento', requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: Admin,
    meta: { title: 'Painel Administrativo', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: { title: 'Página não encontrada' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// Guarda de navegação
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Definir título da página
  document.title = `${to.meta.title} - Clínica Veterinária`
  
  // Se a rota requer autenticação
  if (to.meta.requiresAuth) {
    // Se não está autenticado, redirecionar para login
    if (!authStore.isAuthenticated) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }
    
    // Se a rota requer admin e o usuário não é admin
    if (to.meta.requiresAdmin && !authStore.isAdmin) {
      next({ name: 'Home' })
      return
    }
  }
  
  // Se a rota é para convidados (login/register) e está autenticado
  if (to.meta.guest && authStore.isAuthenticated) {
    next({ name: 'Home' })
    return
  }
  
  next()
})

export default router
