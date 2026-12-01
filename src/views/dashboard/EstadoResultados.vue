<template>
  <div class="estado-resultados-container">
    <div class="header-section">
      <h2>Estado de Resultados</h2>
      <p class="description">Consulta el consolidado de tus movimientos financieros.</p>
    </div>

    <!-- Pestañas Superiores -->
    <div class="tabs-modernas">
      <button 
        class="tab-btn" 
        :class="{ active: store.tabActiva === 'gastos' }"
        @click="store.setTab('gastos')"
      >
        Gastos
      </button>
      <button 
        class="tab-btn" 
        :class="{ active: store.tabActiva === 'ingresos' }"
        @click="store.setTab('ingresos')"
      >
        Ingresos
      </button>
    </div>

    <!-- Filtros Glassmorphism -->
    <div class="filtros-glass">
      <div class="filtros-grid">
        <div class="form-group">
          <label for="fecha_desde">Fecha Desde (AAAA/MM/DD)</label>
          <div class="custom-date-container">
            <input 
              type="text" 
              id="fecha_desde" 
              v-model="fechaDesdeDisplay" 
              placeholder="AAAA/MM/DD"
              maxlength="10"
              class="date-display-input"
              @blur="syncFechaDesde"
              @keyup.enter="store.consolidar"
            />
            <span class="calendar-icon-btn" title="Seleccionar fecha">📅</span>
            <input 
              type="date" 
              class="hidden-native-date"
              :value="store.filtros.fecha_desde.replace(/\//g, '-')"
              @input="onNativeDateInput('desde', $event)"
            />
          </div>
        </div>
        <div class="form-group">
          <label for="fecha_hasta">Fecha Hasta (AAAA/MM/DD)</label>
          <div class="custom-date-container">
            <input 
              type="text" 
              id="fecha_hasta" 
              v-model="fechaHastaDisplay" 
              placeholder="AAAA/MM/DD"
              maxlength="10"
              class="date-display-input"
              @blur="syncFechaHasta"
              @keyup.enter="store.consolidar"
            />
            <span class="calendar-icon-btn" title="Seleccionar fecha">📅</span>
            <input 
              type="date" 
              class="hidden-native-date"
              :value="store.filtros.fecha_hasta.replace(/\//g, '-')"
              @input="onNativeDateInput('hasta', $event)"
            />
          </div>
        </div>
        <div class="form-group">
          <label for="cod_titular">Cód. Titular (0 = todos)</label>
          <input type="text" id="cod_titular" v-model="store.filtros.cod_titular" placeholder="Ej: 1, 2">
        </div>
        <div class="form-group">
          <label for="cod_concepto">{{ store.tabActiva === 'gastos' ? 'Cód. Gasto' : 'Cód. Ingreso' }} (0 = todos)</label>
          <input type="text" id="cod_concepto" v-model="store.filtros.cod_gasto" placeholder="Ej: 10, 20">
        </div>
        <div class="form-group">
          <label for="codigo_moneda">Moneda</label>
          <select id="codigo_moneda" v-model="store.filtros.codigo_moneda">
            <option value="ARS">ARS</option>
            <option value="USD">USD</option>
          </select>
        </div>
      </div>

      <div class="actions">
        <button @click="store.consolidar" :disabled="store.loading" class="btn-modern">
          <div v-if="store.loading" class="loader-spinner"></div>
          <span v-else>Consolidar {{ store.tabActiva === 'gastos' ? 'Gastos' : 'Ingresos' }}</span>
        </button>
      </div>
    </div>

    <!-- Mensajes de Error -->
    <div v-if="store.error" class="error-card">
      <p>{{ store.error }}</p>
    </div>

    <!-- Resultados -->
    <div v-if="store.resultados && store.resultados.length > 0" class="resultados-section">
      <div class="table-container">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Titular</th>
              <th>{{ store.tabActiva === 'gastos' ? 'Gasto' : 'Ingreso' }}</th>
              <th>Moneda</th>
              <th style="text-align: right;">Monto</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in store.resultados" :key="index">
              <td>{{ formatDate(item.fecha) }}</td>
              <td>{{ item.titular || item.cod_titular || 'Sin datos' }}</td>
              <td>{{ item.nombre_gasto || item.nombre_ingreso || item.cod_gasto || item.cod_ingreso || 'Sin datos' }}</td>
              <td>{{ item.codigo_moneda }}</td>
              <td class="monto" :class="store.tabActiva === 'gastos' ? 'monto-negativo' : 'monto-positivo'" style="text-align: right;">
                {{ formatCurrency(item.monto, item.codigo_moneda) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else-if="store.resultados && store.resultados.length === 0" class="no-results-card">
      <p>No se encontraron resultados para los filtros seleccionados.</p>
    </div>
  </div>
</template>

<script setup>
import '@/assets/estadoResultados.css'
import { ref, watch } from 'vue'
import { useEstadoResultadosStore } from '@/store/useEstadoResultadosStore'

const store = useEstadoResultadosStore()

// Helpers para formato de fecha AAAA/MM/DD
const toSlashDate = (val) => {
  if (!val) return ''
  const clean = String(val).split('T')[0].trim()
  return clean.replace(/-/g, '/')
}

const toDashDate = (val) => {
  if (!val) return ''
  const clean = String(val).split('T')[0].trim()
  return clean.replace(/\//g, '-')
}

const fechaDesdeDisplay = ref(toSlashDate(store.filtros.fecha_desde))
const fechaHastaDisplay = ref(toSlashDate(store.filtros.fecha_hasta))

watch(() => store.filtros.fecha_desde, (newVal) => {
  fechaDesdeDisplay.value = toSlashDate(newVal)
})

watch(() => store.filtros.fecha_hasta, (newVal) => {
  fechaHastaDisplay.value = toSlashDate(newVal)
})

const syncFechaDesde = () => {
  if (!fechaDesdeDisplay.value) return
  const dash = toDashDate(fechaDesdeDisplay.value)
  store.filtros.fecha_desde = dash
  fechaDesdeDisplay.value = toSlashDate(dash)
}

const syncFechaHasta = () => {
  if (!fechaHastaDisplay.value) return
  const dash = toDashDate(fechaHastaDisplay.value)
  store.filtros.fecha_hasta = dash
  fechaHastaDisplay.value = toSlashDate(dash)
}

const onNativeDateInput = (tipo, event) => {
  const val = event.target.value
  if (!val) return
  if (tipo === 'desde') {
    store.filtros.fecha_desde = val
    fechaDesdeDisplay.value = toSlashDate(val)
  } else {
    store.filtros.fecha_hasta = val
    fechaHastaDisplay.value = toSlashDate(val)
  }
}

const formatCurrency = (value, currency) => {
  if (typeof value === 'number') {
    return new Intl.NumberFormat('es-AR', { 
      style: 'currency', 
      currency: currency || store.filtros.codigo_moneda 
    }).format(value)
  }
  return value
}

// Formato de tabla: AAAA/MM/DD
const formatDate = (dateString) => {
  if (!dateString) return '-'
  const clean = String(dateString).split('T')[0]
  const [year, month, day] = clean.split('-')
  if (year && month && day) {
    return `${year}/${month}/${day}`
  }
  return clean.replace(/-/g, '/')
}
</script>