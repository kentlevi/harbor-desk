export default defineNuxtRouteMiddleware((to) => {
  const authCookie = useCookie('auth_token')

  // Public routes that bypass authentication
  if (to.path === '/login') {
    if (authCookie.value) {
      return navigateTo('/dashboard')
    }
    return
  }

  // Protect all other routes
  if (!authCookie.value) {
    return navigateTo('/login')
  }
})
