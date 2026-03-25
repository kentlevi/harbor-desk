import { ref } from 'vue'

export interface User {
  id: number
  username: string
  role: 'ADMIN' | 'OPERATOR' | 'VIEWER'
}

const currentUser = ref<User | null>(null)
const isHydrated = ref(false)

export const useAuth = () => {
  const fetchUser = async () => {
    if (isHydrated.value) return currentUser.value
    try {
      const { user } = await $fetch<{ user: User }>('/api/auth/me')
      currentUser.value = user
    } catch {
      currentUser.value = null
    } finally {
      isHydrated.value = true
    }
    return currentUser.value
  }

  const logoutLocal = () => {
    currentUser.value = null
    isHydrated.value = false
  }

  return {
    currentUser,
    isHydrated,
    fetchUser,
    logoutLocal
  }
}
