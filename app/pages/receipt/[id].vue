<template>
  <div class="receipt-container">
    <ClientOnly>
      <div v-if="pending" class="loading font-mono text-accent animate-pulse tracking-widest">RETRIEVING RECORD...</div>
      <div v-else-if="error" class="error font-mono text-red-500 tracking-widest">RECORD NOT FOUND</div>
      <div v-else-if="booking" class="receipt-paper">
        <div class="receipt-header">
          <h1>AEGIS SECURE_LINK</h1>
          <p>TRANSACTION RECEIPT</p>
          <div class="divider"></div>
        </div>

        <div class="receipt-body">
          <div class="row">
            <span>RECORD ID:</span>
            <span class="value">{{ booking.id?.split('-')[0].toUpperCase() }}</span>
          </div>
          <div class="row">
            <span>OPERATOR:</span>
            <span class="value">AEGIS_SYS</span>
          </div>
          <div class="row">
            <span>TIMESTAMP:</span>
            <span class="value">{{ new Date().toLocaleString() }}</span>
          </div>
          
          <div class="divider"></div>

          <div class="row">
            <span>CLIENT DESC:</span>
            <span class="value">{{ details.clientName || 'UNKNOWN' }}</span>
          </div>
          <div class="row">
            <span>AUTH MATRIX:</span>
            <span class="value">{{ details.idNumber || 'N/A' }}</span>
          </div>
          <div class="row">
            <span>UNIT ALLOC:</span>
            <span class="value">{{ booking.roomNumber }}</span>
          </div>
          <div class="row">
            <span>ENTRY SYNC:</span>
            <span class="value">{{ new Date(booking.startTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) }}</span>
          </div>
          <div class="row">
            <span>EXIT SYNC:</span>
            <span class="value">{{ new Date(booking.endTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) }}</span>
          </div>

          <div class="divider"></div>

          <div class="row total-row">
            <span>BASE TARIFF:</span>
            <span class="value">₱{{ formatCurrency(details.pricing?.baseRate || 0) }}</span>
          </div>
          <div class="row total-row" v-if="details.pricing?.cleaningFee">
            <span>MAINTENANCE:</span>
            <span class="value">₱{{ formatCurrency(details.pricing.cleaningFee) }}</span>
          </div>
          <div class="row total-row" v-if="details.pricing?.discount">
            <span>ADJUSTMENT:</span>
            <span class="value">-₱{{ formatCurrency(details.pricing.discount) }}</span>
          </div>
          <div class="row final-total">
            <span>FINAL REMITTANCE:</span>
            <span>₱{{ formatCurrency(details.pricing?.total || 0) }}</span>
          </div>

        </div>

        <div class="receipt-footer">
          <div class="divider"></div>
          <div class="barcode"></div>
          <p>SECURE HASH VERIFICATION</p>
          <p class="tiny">{{ booking.id }}</p>
        </div>
      </div>
    </ClientOnly>
    
    <!-- Print controls only visible on screen -->
    <div class="no-print print-controls" v-if="booking">
      <button @click="printReceipt" class="print-btn">INITIALIZE PRINT SEQUENCE</button>
      <button @click="$router.push('/dashboard')" class="back-btn">RETURN TO COMMAND</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed } from 'vue'

definePageMeta({ layout: false })

const route = useRoute()
const bookingId = route.params.id as string

const { data: booking, pending, error } = useFetch(`/api/bookings/${bookingId}`)

const details = computed(() => {
  if (!booking.value?.details) return {}
  try {
    return JSON.parse(booking.value.details)
  } catch(e) {
    return {}
  }
})

const formatCurrency = (val: number) => {
  return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2 })
}

const printReceipt = () => {
  window.print()
}
</script>

<style scoped>
.receipt-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background-color: #040f1a;
  background-image: linear-gradient(#67E2D1 1px, transparent 1px), linear-gradient(90deg, #67E2D1 1px, transparent 1px);
  background-size: 40px 40px;
  background-blend-mode: overlay;
  font-family: 'Courier New', Courier, monospace;
  padding: 2rem;
}

.receipt-paper {
  background-color: white;
  color: black;
  width: 100%;
  max-width: 380px;
  padding: 2.5rem 2rem;
  box-shadow: 0 0 40px rgba(103,226,209,0.3);
  position: relative;
  z-index: 10;
}

.receipt-header, .receipt-footer {
  text-align: center;
}

.receipt-header h1 {
  font-size: 1.2rem;
  font-weight: 900;
  margin-bottom: 0.25rem;
  letter-spacing: 0.1em;
}

.receipt-header p, .receipt-footer p {
  font-size: 0.8rem;
  font-weight: bold;
  margin: 0;
}

.divider {
  border-bottom: 2px dashed #000;
  margin: 1.25rem 0;
}

.row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.6rem;
  font-size: 0.85rem;
}

.row .value {
  font-weight: 900;
}

.total-row {
  font-size: 0.9rem;
  font-weight: bold;
}

.final-total {
  font-size: 1.1rem;
  font-weight: 900;
  margin-top: 1.2rem;
}

.barcode {
  width: 100%;
  height: 40px;
  background: repeating-linear-gradient(90deg, #000, #000 2px, transparent 2px, transparent 5px, #000 5px, #000 6px, transparent 6px, transparent 10px, #000 10px, #000 14px, transparent 14px, transparent 16px);
  margin: 1rem 0;
}

.tiny {
  font-size: 0.55rem !important;
  color: #666;
  margin-top: 0.5rem !important;
}

.print-controls {
  margin-top: 2rem;
  display: flex;
  gap: 1rem;
  position: relative;
  z-index: 10;
}

.print-btn, .back-btn {
  padding: 1rem 1.5rem;
  font-family: inherit;
  font-weight: bold;
  font-size: 0.8rem;
  cursor: pointer;
  border: 1px solid #3d4947;
  color: #67E2D1;
  background: #111C28;
  transition: all 0.2s;
  letter-spacing: 0.1em;
}

.print-btn:hover {
  background: #67E2D1;
  color: #040f1a;
  box-shadow: 0 0 20px rgba(103,226,209,0.4);
}

.back-btn {
  color: #bcc9c6;
}
.back-btn:hover {
  background: #202b37;
  color: white;
}

/* 
  PRINT STYLES
  These rules apply instantly when window.print() is called.
*/
@media print {
  @page {
    margin: 0; 
    size: 80mm auto; /* Target standard thermal receipt dimensions */
  }

  body * {
    visibility: hidden; 
  }
  
  .receipt-paper, .receipt-paper * {
    visibility: visible;
  }
  
  .receipt-paper {
    position: absolute;
    left: 0;
    top: 0;
    width: 80mm;
    max-width: 80mm;
    box-shadow: none;
    padding: 5mm;
    margin: 0;
  }

  .no-print {
    display: none !important;
  }
}
</style>
