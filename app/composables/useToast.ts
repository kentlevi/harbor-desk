import { ref } from 'vue'

const activeToast = ref<string | null>(null)

export function useToast() {
  const showToast = (msg: string) => {
    activeToast.value = msg
    setTimeout(() => { activeToast.value = null }, 5000)
  }
  return { activeToast, showToast }
}
