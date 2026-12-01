<template>
  <div class="balance-general-container">
    <div class="header-section">
      <h2>Balance General</h2>
      <p class="description">
        Calcula y evalúa automáticamente el flujo neto (<strong>Ingresos - Gastos</strong>) en tiempo real.
      </p>
    </div>

    <!-- Atajos Rápidos de Período -->
    <div class="periodo-shortcuts">
      <button 
        type="button" 
        class="shortcut-btn" 
        @click="store.setRangoRapido('hoy')"
      >
        📅 Hoy
      </button>
      <button 
        type="button" 
        class="shortcut-btn active-shortcut" 
        @click="store.setRangoRapido('mes')"
      >
        📆 Este Mes
      </button>
      <button 
        type="button" 
        class="shortcut-btn" 
        @click="store.setRangoRapido('ultimos30')"
      >
        📊 Últimos 30 días
      </button>
      <button 
        type="button" 
        class="shortcut-btn" 
        @click="store.setRangoRapido('anio')"
      >
        🗓️ Este Año
      </button>
    </div>

    <!-- Filtros Glassmorphism -->
    <div class="filtros-glass">
      <div class="filtros-grid">
        <div class="form-group">
          <label for="fecha_desde_bal">Fecha Desde (AAAA/MM/DD)</label>
          <div class="custom-date-container">
            <input 
              type="text" 
              id="fecha_desde_bal" 
              v-model="fechaDesdeDisplay" 
              placeholder="AAAA/MM/DD"
              maxlength="10"
              class="date-display-input"
              @blur="syncFechaDesde"
              @keyup.enter="ejecutarCalculo"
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
          <label for="fecha_hasta_bal">Fecha Hasta (AAAA/MM/DD)</label>
          <div class="custom-date-container">
            <input 
              type="text" 
              id="fecha_hasta_bal" 
              v-model="fechaHastaDisplay" 
              placeholder="AAAA/MM/DD"
              maxlength="10"
              class="date-display-input"
              @blur="syncFechaHasta"
              @keyup.enter="ejecutarCalculo"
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
          <label for="cod_titular_bal">Titular</label>
          <select 
            id="cod_titular_bal" 
            v-model="store.filtros.cod_titular"
          >
            <option value="0">Todos los titulares</option>
            <option 
              v-for="titular in store.titulares" 
              :key="titular.codigo" 
              :value="String(titular.codigo)"
            >
              {{ titular.nombre }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="codigo_moneda_bal">Moneda</label>
          <select 
            id="codigo_moneda_bal" 
            v-model="store.filtros.codigo_moneda"
          >
            <option value="ARS">Pesos (ARS)</option>
            <option value="USD">Dólares (USD)</option>
          </select>
        </div>
      </div>

      <!-- Acción Principal: Calcular Balance -->
      <div class="actions">
        <button 
          @click="ejecutarCalculo" 
          :disabled="store.loading" 
          class="btn-modern btn-calcular"
        >
          <div v-if="store.loading" class="loader-spinner"></div>
          <span v-else>⚡ Calcular Balance General</span>
        </button>
      </div>
    </div>

    <!-- Mensajes de Error -->
    <div v-if="store.error" class="error-card">
      <p>{{ store.error }}</p>
    </div>

    <!-- Resultados del Balance -->
    <transition name="fade">
      <div v-if="store.balance" class="balance-results-section">
        
        <!-- Tarjetas de Resumen KPI (Diseño Compacto y Proporcionado) -->
        <div class="kpi-grid">
          <!-- Total Ingresos -->
          <div class="kpi-card kpi-ingresos">
            <div class="kpi-top">
              <span class="kpi-label">Total Ingresos</span>
              <span class="kpi-icon-small">💰</span>
            </div>
            <div class="kpi-body">
              <h3 
                class="kpi-value valor-positivo" 
                :class="getValueClass(formatCurrency(store.balance.total_ingresos, store.balance.codigo_moneda))"
                :title="formatCurrency(store.balance.total_ingresos, store.balance.codigo_moneda)"
              >
                + {{ formatCurrency(store.balance.total_ingresos, store.balance.codigo_moneda) }}
              </h3>
              <span class="kpi-subtext">
                {{ store.balance.cantidad_ingresos }} movimiento(s)
              </span>
            </div>
          </div>

          <!-- Total Gastos -->
          <div class="kpi-card kpi-gastos">
            <div class="kpi-top">
              <span class="kpi-label">Total Gastos</span>
              <span class="kpi-icon-small">💸</span>
            </div>
            <div class="kpi-body">
              <h3 
                class="kpi-value valor-negativo" 
                :class="getValueClass(formatCurrency(store.balance.total_gastos, store.balance.codigo_moneda))"
                :title="formatCurrency(store.balance.total_gastos, store.balance.codigo_moneda)"
              >
                - {{ formatCurrency(store.balance.total_gastos, store.balance.codigo_moneda) }}
              </h3>
              <span class="kpi-subtext">
                {{ store.balance.cantidad_gastos }} movimiento(s)
              </span>
            </div>
          </div>

          <!-- Balance Neto (Ingresos - Gastos) -->
          <div class="kpi-card kpi-balance" :class="balanceEstadoClass">
            <div class="kpi-top">
              <span class="kpi-label">Balance Neto (Ingresos - Gastos)</span>
              <span class="kpi-icon-small">⚖️</span>
            </div>
            <div class="kpi-body">
              <h3 
                class="kpi-value" 
                :class="[
                  store.balance.balance_neto > 0 ? 'valor-positivo' : store.balance.balance_neto < 0 ? 'valor-negativo' : '',
                  getValueClass(formatCurrency(store.balance.balance_neto, store.balance.codigo_moneda))
                ]"
                :title="formatCurrency(store.balance.balance_neto, store.balance.codigo_moneda)"
              >
                {{ formatCurrency(store.balance.balance_neto, store.balance.codigo_moneda) }}
              </h3>
              <div class="kpi-badge">
                <span v-if="store.balance.balance_neto > 0" class="badge-superavit">
                  ✓ Superávit
                </span>
                <span v-else-if="store.balance.balance_neto < 0" class="badge-deficit">
                  ⚠️ Déficit
                </span>
                <span v-else class="badge-neutro">
                  = Equilibrado
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Barra Comparativa Visual Proporcional -->
        <div class="visual-comparison-card" v-if="store.balance.total_ingresos > 0 || store.balance.total_gastos > 0">
          <div class="bar-header">
            <span>Proporción Ingresos vs Gastos</span>
            <span class="ratio-text" v-if="store.balance.total_ingresos > 0">
              Gastos representan el <strong>{{ store.balance.porcentaje_gastos_vs_ingresos }}%</strong> de los ingresos
            </span>
          </div>
          <div class="comparison-bar-track">
            <div 
              class="bar-segment bar-ingresos" 
              :style="{ width: ratioIngresos + '%' }"
              title="Ingresos"
            >
              <span v-if="ratioIngresos > 15">Ingresos ({{ ratioIngresos }}%)</span>
            </div>
            <div 
              class="bar-segment bar-gastos" 
              :style="{ width: ratioGastos + '%' }"
              title="Gastos"
            >
              <span v-if="ratioGastos > 15">Gastos ({{ ratioGastos }}%)</span>
            </div>
          </div>
        </div>

        <!-- Tabla Detallada de Movimientos Consolidados -->
        <div class="movimientos-section" v-if="movimientosFiltrados.length > 0">
          <div class="table-header-bar">
            <h4>Detalle de Movimientos del Período</h4>
            
            <!-- Selector de filtro en tabla -->
            <div class="filtro-tipo-movimiento">
              <button 
                type="button" 
                class="btn-subfiltro" 
                :class="{ active: filtroTipo === 'TODOS' }"
                @click="filtroTipo = 'TODOS'"
              >
                Todos ({{ store.balance.movimientos.length }})
              </button>
              <button 
                type="button" 
                class="btn-subfiltro" 
                :class="{ active: filtroTipo === 'INGRESO' }"
                @click="filtroTipo = 'INGRESO'"
              >
                Ingresos ({{ store.balance.cantidad_ingresos }})
              </button>
              <button 
                type="button" 
                class="btn-subfiltro" 
                :class="{ active: filtroTipo === 'GASTO' }"
                @click="filtroTipo = 'GASTO'"
              >
                Gastos ({{ store.balance.cantidad_gastos }})
              </button>
            </div>
          </div>

          <div class="table-container">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Tipo</th>
                  <th>Titular</th>
                  <th>Concepto</th>
                  <th>Detalle</th>
                  <th>Moneda</th>
                  <th style="text-align: right;">Monto</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="(item, index) in movimientosFiltrados" 
                  :key="index"
                  :class="item.tipo === 'INGRESO' ? 'row-ingreso' : 'row-gasto'"
                >
                  <td>{{ formatDate(item.fecha) }}</td>
                  <td>
                    <span 
                      class="badge-movimiento" 
                      :class="item.tipo === 'INGRESO' ? 'badge-tipo-ingreso' : 'badge-tipo-gasto'"
                    >
                      {{ item.tipo === 'INGRESO' ? '↑ Ingreso' : '↓ Gasto' }}
                    </span>
                  </td>
                  <td>{{ item.titular || 'Sin datos' }}</td>
                  <td><strong>{{ item.concepto }}</strong></td>
                  <td>{{ item.detalle || '-' }}</td>
                  <td>{{ item.codigo_moneda }}</td>
                  <td 
                    class="monto" 
                    :class="item.tipo === 'INGRESO' ? 'monto-positivo' : 'monto-negativo'" 
                    style="text-align: right;"
                  >
                    {{ item.tipo === 'INGRESO' ? '+' : '-' }}
                    {{ formatCurrency(item.monto, item.codigo_moneda) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-else-if="store.hasCalculated && movimientosFiltrados.length === 0" class="no-results-card">
          <p>No se encontraron movimientos registrados para los filtros y fechas seleccionados.</p>
        </div>

      </div>
    </transition>
  </div>
</template>

<script setup>
import '@/assets/estadoResultados.css'
import { ref, computed, onMounted, watch } from 'vue'
import { useBalanceStore } from '@/store/useBalanceStore'

const store = useBalanceStore()
const filtroTipo = ref('TODOS')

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

// Sincronizar si cambian desde el store (ej. atajos rápidos)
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
  const val = event.target.value // Formato nativo YYYY-MM-DD
  if (!val) return
  if (tipo === 'desde') {
    store.filtros.fecha_desde = val
    fechaDesdeDisplay.value = toSlashDate(val)
  } else {
    store.filtros.fecha_hasta = val
    fechaHastaDisplay.value = toSlashDate(val)
  }
}

onMounted(async () => {
  await store.fetchTitulares()
  // Si aún no se calculó, calculamos automáticamente para el mes actual
  if (!store.hasCalculated) {
    await store.calcularBalance()
  }
})

const ejecutarCalculo = async () => {
  await store.calcularBalance()
}

const movimientosFiltrados = computed(() => {
  if (!store.balance?.movimientos) return []
  if (filtroTipo.value === 'TODOS') return store.balance.movimientos
  return store.balance.movimientos.filter(m => m.tipo === filtroTipo.value)
})

const totalSumaAmbos = computed(() => {
  if (!store.balance) return 0
  return (store.balance.total_ingresos || 0) + (store.balance.total_gastos || 0)
})

const ratioIngresos = computed(() => {
  if (!totalSumaAmbos.value) return 50
  return Math.round(((store.balance?.total_ingresos || 0) / totalSumaAmbos.value) * 100)
})

const ratioGastos = computed(() => {
  if (!totalSumaAmbos.value) return 50
  return 100 - ratioIngresos.value
})

const getValueClass = (numStr) => {
  if (!numStr) return ''
  if (numStr.length > 17) return 'font-super-compact'
  if (numStr.length > 13) return 'font-compact'
  return ''
}

const balanceEstadoClass = computed(() => {
  if (!store.balance) return 'estado-neutro'
  if (store.balance.balance_neto > 0) return 'estado-superavit'
  if (store.balance.balance_neto < 0) return 'estado-deficit'
  return 'estado-neutro'
})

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

<style scoped>
.balance-general-container {
  width: 100%;
  animation: slideUp 0.4s ease-out;
}

/* Shortcuts de Período */
.periodo-shortcuts {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.shortcut-btn {
  padding: 0.5rem 1.2rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  color: var(--texto-principal);
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.shortcut-btn:hover {
  background: rgba(var(--accent-color-rgb, 100, 181, 246), 0.2);
  border-color: var(--accent-color);
  transform: translateY(-2px);
}

.btn-calcular {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  font-size: 1.1rem;
  font-weight: 700;
  box-shadow: 0 4px 15px rgba(16, 185, 129, 0.35);
  transition: all 0.3s ease;
}

.btn-calcular:hover:not(:disabled) {
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 8px 25px rgba(16, 185, 129, 0.5);
}

/* KPI Cards Grid (Compacto y Proporcionado) */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
  margin-top: 1.25rem;
  margin-bottom: 1.25rem;
}

.kpi-card {
  background: var(--card-bg, rgba(255, 255, 255, 0.05));
  border: 1px solid var(--borde-color, rgba(255, 255, 255, 0.1));
  border-radius: 14px;
  padding: 0.9rem 1.15rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  backdrop-filter: blur(12px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06);
  transition: all 0.25s ease;
  min-width: 0;
  overflow: hidden;
}

@media (hover: hover) {
  .kpi-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
  }
}

.kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.35rem;
  gap: 0.5rem;
}

.kpi-label {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  opacity: 0.75;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kpi-icon-small {
  font-size: 1.15rem;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  flex-shrink: 0;
}

.kpi-body {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.kpi-value {
  font-size: 1.35rem;
  font-weight: 800;
  margin: 0.15rem 0;
  font-family: 'Roboto Mono', monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.kpi-value.font-compact {
  font-size: 1.15rem;
}

.kpi-value.font-super-compact {
  font-size: 1rem;
}

.kpi-subtext {
  font-size: 0.75rem;
  opacity: 0.6;
}

.valor-positivo {
  color: #10b981 !important;
}

.valor-negativo {
  color: #ef4444 !important;
}

/* Estados de Balance */
.estado-superavit {
  border-color: rgba(16, 185, 129, 0.35);
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(255, 255, 255, 0.03) 100%);
}

.estado-deficit {
  border-color: rgba(239, 68, 68, 0.35);
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(255, 255, 255, 0.03) 100%);
}

.estado-neutro {
  border-color: rgba(255, 255, 255, 0.15);
}

.kpi-badge {
  margin-top: 0.25rem;
}

.badge-superavit {
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.72rem;
  font-weight: 600;
  display: inline-block;
}

.badge-deficit {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.72rem;
  font-weight: 600;
  display: inline-block;
}

.badge-neutro {
  background: rgba(255, 255, 255, 0.1);
  color: #e5e7eb;
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.72rem;
  font-weight: 600;
  display: inline-block;
}

/* Barra Visual Comparativa */
.visual-comparison-card {
  background: var(--card-bg, rgba(255, 255, 255, 0.05));
  border: 1px solid var(--borde-color, rgba(255, 255, 255, 0.1));
  border-radius: 14px;
  padding: 0.9rem 1.25rem;
  margin-bottom: 1.5rem;
  backdrop-filter: blur(10px);
}

.bar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.95rem;
  margin-bottom: 0.75rem;
  font-weight: 600;
}

.ratio-text {
  font-size: 0.85rem;
  color: var(--accent-color, #60a5fa);
}

.comparison-bar-track {
  height: 24px;
  width: 100%;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.2);
}

.bar-segment {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: white;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
}

.bar-ingresos {
  background: linear-gradient(90deg, #10b981, #059669);
}

.bar-gastos {
  background: linear-gradient(90deg, #ef4444, #dc2626);
}

/* Tabla de Movimientos */
.movimientos-section {
  margin-top: 2rem;
}

.table-header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.table-header-bar h4 {
  font-size: 1.2rem;
  font-weight: 700;
  margin: 0;
}

.filtro-tipo-movimiento {
  display: flex;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.25rem;
  border-radius: 10px;
}

.btn-subfiltro {
  padding: 0.4rem 0.85rem;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--texto-principal);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-subfiltro.active {
  background: var(--accent-color, #3b82f6);
  color: white;
}

.badge-movimiento {
  padding: 0.25rem 0.6rem;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  display: inline-block;
}

.badge-tipo-ingreso {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.badge-tipo-gasto {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.row-ingreso:hover td {
  background: rgba(16, 185, 129, 0.04);
}

.row-gasto:hover td {
  background: rgba(239, 68, 68, 0.04);
}

@media (max-width: 768px) {
  .periodo-shortcuts {
    gap: 0.5rem;
  }

  .shortcut-btn {
    flex: 1 1 calc(50% - 0.5rem);
    min-height: 44px;
    padding: 0.55rem 0.75rem;
    font-size: 0.85rem;
    text-align: center;
  }

  .kpi-grid {
    grid-template-columns: 1fr;
  }

  .bar-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
  }

  .ratio-text {
    font-size: 0.82rem;
  }

  .bar-segment {
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 0 4px;
    font-size: 0.7rem;
    box-sizing: border-box;
  }

  .table-header-bar {
    flex-direction: column;
    align-items: flex-start;
  }

  .filtro-tipo-movimiento {
    width: 100%;
    flex-wrap: wrap;
    box-sizing: border-box;
  }

  .btn-subfiltro {
    flex: 1 1 auto;
    min-height: 44px;
    padding: 0.5rem 0.75rem;
    text-align: center;
  }
}
</style>
