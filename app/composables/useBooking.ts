import { ref, computed, watch } from 'vue'
import { useToast } from '~/composables/useToast'
import { useProperty } from '~/composables/useProperty'

export type RoomStatus = 'Clean' | 'Dirty' | 'Cleaning' | 'Maintenance' | 'Out of Order'

export interface InventoryRoom {
  id: number
  name: string
  type: string
  baseRate: number
  status: RoomStatus
}

export interface Incident {
  id: string
  roomName: string
  description: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'
  reportedAt: string
}

export const inventory = ref<InventoryRoom[]>([])
export const incidents = ref<Incident[]>([])
const isInitialized = ref(false)

export interface Booking {
  id: string
  roomNumber: string
  roomType?: string
  startTime: Date
  endTime: Date
  details?: {
    name: string
    nationality?: string
    idType?: string
    idNumber?: string
    discountType?: string
    isDpaCompliant?: boolean
    pricing?: {
      baseRate: number
      duration: number
      discount: number
      vat: number
      serviceCharge: number
      total: number
    }
  }
  status?: 'CONFIRMED' | 'PENDING' | 'FLAGGED'
}

export type ViewMode = 'day' | 'week' | 'month'

const currentViewMode = ref<ViewMode>('month')
const currentDate = ref(new Date())

const changeViewMode = (mode: ViewMode) => {
  currentViewMode.value = mode
  currentDate.value = new Date()
}

const nextPeriod = () => {
  const d = new Date(currentDate.value)
  if (currentViewMode.value === 'day') d.setDate(d.getDate() + 1)
  else if (currentViewMode.value === 'week') d.setDate(d.getDate() + 7)
  else if (currentViewMode.value === 'month') d.setMonth(d.getMonth() + 1)
  currentDate.value = d
}

const prevPeriod = () => {
  const d = new Date(currentDate.value)
  if (currentViewMode.value === 'day') d.setDate(d.getDate() - 1)
  else if (currentViewMode.value === 'week') d.setDate(d.getDate() - 7)
  else if (currentViewMode.value === 'month') d.setMonth(d.getMonth() - 1)
  currentDate.value = d
}

const bookings = ref<Booking[]>([])

export function useBooking() {
  const { activePropertyId } = useProperty()
  const { showToast } = useToast()

  const fetchData = async () => {
    if (!activePropertyId.value) return
    
    try {
      const [invData, bData, incData] = await Promise.all([
        $fetch<InventoryRoom[]>(`/api/inventory?propertyId=${activePropertyId.value}`),
        $fetch<any[]>(`/api/bookings?propertyId=${activePropertyId.value}`),
        $fetch<Incident[]>(`/api/incidents?propertyId=${activePropertyId.value}`)
      ])

      inventory.value = invData || []
      incidents.value = incData || []
      bookings.value = (bData || []).map(b => ({
        ...b,
        startTime: new Date(b.startTime),
        endTime: new Date(b.endTime)
      }))
    } catch (error) {
      console.error('Data sync error:', error)
    }
  }

  // Reactive Observer: Re-fetch when sector changes
  watch(activePropertyId, () => {
    fetchData()
  }, { immediate: true })

  if (!isInitialized.value) {
    isInitialized.value = true
  }

  const refreshIncidents = async () => {
    try {
      incidents.value = await $fetch<Incident[]>('/api/incidents')
    } catch (error) {
      console.error('Failed to refresh incidents', error)
    }
  }

  const addIncident = async (roomName: string, description: string, severity: Incident['severity']) => {
    try {
      const res = await $fetch('/api/incidents', {
        method: 'POST',
        body: { roomName, description, severity }
      })
      await refreshIncidents()
      
      // Automatic Maintenance Drift: If Critical, flip room status
      if (severity === 'CRITICAL') {
        await updateRoomStatus(roomName, 'Maintenance')
      }
      
      showToast(`INCIDENT_LOGGED: ${roomName}`)
      return res
    } catch {
      showToast('INCIDENT_RECON_FAILURE')
    }
  }

  const isOverlapping = (newBooking: Omit<Booking, 'id'>) => {
    const BUFFER_MS = 15 * 60 * 1000 // 15 minute turnover buffer
    
    return bookings.value.some(booking => {
      if (!booking || !booking.startTime || !booking.endTime) return false
      // Resource Isolation: Only same room can conflict
      if (newBooking.roomNumber !== booking.roomNumber) return false

      // Calculate buffered windows
      const newStart = newBooking.startTime.getTime()
      const newEnd = newBooking.endTime.getTime()
      const existingStart = booking.startTime.getTime()
      const existingEnd = booking.endTime.getTime()

      // Check for overlap with buffer:
      // A collision occurs if:
      // (New Start < Existing End + Buffer) AND (New End + Buffer > Existing Start)
      return newStart < (existingEnd + BUFFER_MS) && (newEnd + BUFFER_MS) > existingStart
    })
  }

  const addBooking = async (newBooking: Omit<Booking, 'id'>) => {
    // Temporal Validation: Prevent historical bookings
    if (newBooking.startTime.getTime() < Date.now()) {
      showToast('Cannot book past dates.')
      throw new Error('Cannot book past dates.')
    }

    if (isOverlapping(newBooking)) {
      showToast('COLLISION_DETECTED: TURNOVER_BUFFER_VIOLATED')
      throw new Error('COLLISION_DETECTED')
    }

    // Optimistic update
    const tempId = `temp_${Date.now()}`
    const optimisticBooking = { ...newBooking, id: tempId, status: newBooking.status || 'CONFIRMED' } as Booking
    bookings.value.push(optimisticBooking)

    try {
      const response = await $fetch('/api/bookings', {
        method: 'POST',
        body: newBooking
      })
      
      // Update the real ID from the server response
      const index = bookings.value.findIndex(b => b.id === tempId)
      if (index !== -1 && bookings.value[index] && response && (response as any).id) {
        bookings.value[index].id = (response as any).id
      }
      return response
    } catch (error) {
      // Optimistic Hardening: Revert skipped to retain data locally
      showToast('SYNC_FAILURE: DATA_RETAINED_LOCALLY')
      console.warn('Network sync failed. Retaining locally.', error)
      return { id: tempId, status: 'offline-retained' }
    }
  }

  const totalRooms = computed(() => inventory.value.length)
  
  const activeBookings = computed(() => {
    const now = new Date()
    return bookings.value.filter(b => b.startTime <= now && b.endTime >= now).length
  })

  const occupancyRate = computed(() => {
    if (totalRooms.value === 0) return 0
    return Math.round((activeBookings.value / totalRooms.value) * 100)
  })

  const totalRevenue = computed(() => {
    return bookings.value.reduce((sum, b) => sum + (b.details?.pricing?.total || 0), 0)
  })

  const updateRoomStatus = async (roomName: string, newStatus: RoomStatus) => {
    const roomIndex = inventory.value.findIndex(r => r.name === roomName)
    if (roomIndex === -1) return

    const oldStatus = inventory.value[roomIndex].status
    // Optimistic Update
    inventory.value[roomIndex].status = newStatus

    try {
      await $fetch('/api/inventory/update_status', {
        method: 'POST',
        body: { name: roomName, status: newStatus }
      })
      showToast(`ROOM ${roomName} UPDATED TO ${newStatus}`)
    } catch {
      inventory.value[roomIndex].status = oldStatus
      showToast('STATUS_SYNC_FAILURE')
    }
  }

  return {
    bookings,
    isOverlapping,
    addBooking,
    updateRoomStatus,
    incidents,
    refreshIncidents,
    addIncident,
    currentViewMode,
    currentDate,
    changeViewMode,
    nextPeriod,
    prevPeriod,
    totalRooms,
    activeBookings,
    occupancyRate,
    totalRevenue
  }
}
