import { ref, computed } from 'vue'

export interface Property {
  id: string
  name: string
  code: string
  city: string
}

const activePropertyId = ref<string | null>(null)
const properties = ref<Property[]>([])

export const useProperty = () => {
  const fetchProperties = async () => {
    const data = await $fetch<Property[]>('/api/properties')
    properties.value = data
    if (!activePropertyId.value && data.length > 0) {
      activePropertyId.value = data[0].id // Default to first (Sector 7G)
    }
  }

  const activeProperty = computed(() => 
    properties.value.find(p => p.id === activePropertyId.value) || null
  )

  const setProperty = (id: string) => {
    activePropertyId.value = id
  }

  return {
    activePropertyId,
    activeProperty,
    properties,
    fetchProperties,
    setProperty
  }
}
