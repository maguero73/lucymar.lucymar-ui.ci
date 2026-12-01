<template>
  <div class="layout-container">
    <!-- Backdrop / Overlay para móvil -->
    <transition name="fade-overlay">
      <div 
        v-if="isMobileOpen" 
        class="sidebar-overlay" 
        @click="closeMobileMenu"
        aria-hidden="true"
      ></div>
    </transition>

    <!-- Sidebar Moderna -->
    <aside class="sidebar" :class="{ collapsed: isCollapsed, 'mobile-open': isMobileOpen }">
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-icon">⚓</span>
          <span v-if="!isCollapsed || isMobile" class="logo-text">Lucymar App</span>
        </div>
        <!-- Botón toggle desktop -->
        <button @click="isCollapsed = !isCollapsed" class="btn-toggle" title="Colapsar menú">
          {{ isCollapsed ? '→' : '←' }}
        </button>
        <!-- Botón cerrar móvil -->
        <button @click="closeMobileMenu" class="btn-close-mobile" aria-label="Cerrar menú">
          ✕
        </button>
      </div>

      <nav class="sidebar-nav">
        <router-link to="/home" class="nav-item" title="Inicio" @click="closeMobileMenu">
          <span class="nav-icon">🏠</span>
          <span v-if="!isCollapsed || isMobile" class="nav-text">Inicio</span>
        </router-link>
        <router-link to="/finanzas" class="nav-item" title="Gestión de Finanzas" @click="closeMobileMenu">
          <span class="nav-icon">💰</span>
          <span v-if="!isCollapsed || isMobile" class="nav-text">Finanzas</span>
        </router-link>
        <router-link to="/estudio" class="nav-item" title="Control de Estudio" @click="closeMobileMenu">
          <span class="nav-icon">📚</span>
          <span v-if="!isCollapsed || isMobile" class="nav-text">Estudio</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <button @click="handleLogout" class="nav-item logout" title="Cerrar Sesión">
          <span class="nav-icon">🚪</span>
          <span v-if="!isCollapsed || isMobile" class="nav-text">Salir</span>
        </button>
      </div>
    </aside>

    <!-- Contenido Principal -->
    <main class="main-content">
      <header class="top-bar">
        <div class="top-bar-left">
          <!-- Botón Hamburguesa Móvil -->
          <button 
            @click="openMobileMenu" 
            class="btn-hamburger" 
            aria-label="Abrir menú de navegación"
            title="Abrir menú"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
          <h2 class="page-title">{{ currentPageTitle }}</h2>
        </div>
        
        <div class="top-bar-actions">
          <!-- Configuración (Popover Profesional) -->
          <div class="contenedor-configuracion" ref="configContainerRef">
            <button
              @click="toggleSettingsMenu"
              class="btn-configuracion"
              :class="{ active: menuAbierto }"
              aria-label="Configuración"
              :aria-expanded="menuAbierto"
              aria-haspopup="true"
              title="Configuración y apariencia"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" class="icon-gear">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
            </button>

            <transition name="slide-fade">
              <div v-if="menuAbierto" class="menu-desplegable" role="dialog" aria-label="Menú de configuración">
                <div class="popover-header">
                  <div class="popover-title-group">
                    <h3 class="popover-title">Configuración</h3>
                    <span class="popover-subtitle">Preferencias de la app</span>
                  </div>
                  <button @click="menuAbierto = false" class="popover-close" type="button" aria-label="Cerrar configuración">
                    ✕
                  </button>
                </div>

                <div class="seccion-menu">
                  <span class="seccion-label">Apariencia</span>
                  <div class="opciones-tema">
                    <button
                      v-for="theme in themeOptions"
                      :key="theme.id"
                      @click="setTheme(theme.id)"
                      :class="{ activo: currentTheme === theme.id }"
                      class="btn-tema-card"
                      type="button"
                    >
                      <span class="theme-swatch" :class="theme.id"></span>
                      <span class="theme-name">{{ theme.label }}</span>
                      <span v-if="currentTheme === theme.id" class="theme-check">✓</span>
                    </button>
                  </div>
                </div>

                <div v-if="!isMobile" class="seccion-menu seccion-compact">
                  <button @click="isCollapsed = !isCollapsed" class="popover-action-btn" type="button">
                    <span class="action-icon">{{ isCollapsed ? '⇥' : '⇤' }}</span>
                    <span>{{ isCollapsed ? 'Expandir barra lateral' : 'Contraer barra lateral' }}</span>
                  </button>
                </div>

                <div class="popover-footer">
                  <button @click="handleSettingsLogout" class="popover-logout-btn" type="button">
                    <span class="action-icon">🚪</span>
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              </div>
            </transition>
          </div>
        </div>
      </header>

      <div class="content-wrapper">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const isCollapsed = ref(false)
const isMobileOpen = ref(false)
const isMobile = ref(false)
const menuAbierto = ref(false)
const currentTheme = ref('light')
const configContainerRef = ref(null)

const themeOptions = [
  { id: 'light', label: 'Claro' },
  { id: 'dark', label: 'Oscuro' },
  { id: 'ocean', label: 'Océano' },
  { id: 'forest', label: 'Bosque' }
]

const checkIsMobile = () => {
  if (typeof window !== 'undefined') {
    isMobile.value = window.innerWidth <= 768
    if (!isMobile.value) {
      isMobileOpen.value = false
    }
  }
}

const openMobileMenu = () => {
  menuAbierto.value = false
  isMobileOpen.value = true
}

const closeMobileMenu = () => {
  isMobileOpen.value = false
}

const toggleSettingsMenu = () => {
  menuAbierto.value = !menuAbierto.value
  if (menuAbierto.value) {
    closeMobileMenu()
  }
}

const handleLogout = () => {
  closeMobileMenu()
  logout()
}

const handleSettingsLogout = () => {
  menuAbierto.value = false
  logout()
}

const currentPageTitle = computed(() => {
  switch (route.path) {
    case '/home': return 'Panel de Control'
    case '/finanzas': return 'Gestión Financiera'
    case '/estudio': return 'Control de Estudio'
    default: return 'Lucymar App'
  }
})

const setTheme = (theme) => {
  currentTheme.value = theme
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('theme', theme)
}

const logout = () => {
  localStorage.removeItem('token')
  router.push('/login')
}

// Cerrar menú móvil y popover al navegar a otra ruta
watch(() => route.path, () => {
  closeMobileMenu()
  menuAbierto.value = false
})

// Cerrar popover al hacer clic o tocar fuera
const handleClickOutside = (e) => {
  if (
    menuAbierto.value &&
    configContainerRef.value &&
    !configContainerRef.value.contains(e.target)
  ) {
    menuAbierto.value = false
  }
}

// Cerrar al pulsar Escape
const handleKeyDown = (e) => {
  if (e.key === 'Escape') {
    if (isMobileOpen.value) closeMobileMenu()
    if (menuAbierto.value) menuAbierto.value = false
  }
}

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme) setTheme(savedTheme)

  checkIsMobile()
  window.addEventListener('resize', checkIsMobile)
  window.addEventListener('keydown', handleKeyDown)
  document.addEventListener('pointerdown', handleClickOutside)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkIsMobile)
  window.removeEventListener('keydown', handleKeyDown)
  document.removeEventListener('pointerdown', handleClickOutside)
})
</script>

<style scoped>
.layout-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background-color: var(--bg-principal);
  color: var(--texto-principal);
  transition: all 0.4s ease;
}

/* Sidebar */
.sidebar {
  width: 260px;
  background: var(--card-bg);
  border-right: 1px solid var(--borde-color);
  display: flex;
  flex-direction: column;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 100;
}

.sidebar.collapsed {
  width: 80px;
}

.sidebar-header {
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--borde-color);
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 700;
  font-size: 1.2rem;
  white-space: nowrap;
  min-width: 0;
}

.logo-icon {
  font-size: 1.5rem;
}

.btn-toggle {
  background: none;
  border: none;
  color: var(--texto-principal);
  cursor: pointer;
  font-size: 1.2rem;
  opacity: 0.6;
  min-width: 36px;
  min-height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: opacity 0.2s, background-color 0.2s;
}

.btn-toggle:hover {
  opacity: 1;
  background: rgba(var(--accent-color-rgb, 59, 130, 246), 0.1);
}

.btn-close-mobile {
  display: none;
  background: none;
  border: none;
  color: var(--texto-principal);
  cursor: pointer;
  font-size: 1.3rem;
  opacity: 0.7;
  min-width: 44px;
  min-height: 44px;
  border-radius: 8px;
  transition: opacity 0.2s;
}

.btn-close-mobile:hover {
  opacity: 1;
}

.sidebar-nav {
  flex: 1;
  padding: 20px 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px 15px;
  border-radius: 10px;
  text-decoration: none;
  color: var(--texto-principal);
  opacity: 0.7;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.nav-item:hover, .nav-item.router-link-active {
  opacity: 1;
  background: rgba(var(--accent-color-rgb, 0, 123, 255), 0.1);
  color: var(--accent-color);
}

.nav-icon {
  font-size: 1.2rem;
  min-width: 24px;
  text-align: center;
}

.sidebar-footer {
  padding: 20px 10px;
  border-top: 1px solid var(--borde-color);
}

.logout:hover {
  background: rgba(220, 53, 69, 0.1);
  color: #dc3545;
}

/* Main Content */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-bar {
  height: 70px;
  padding: 0 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(var(--bg-principal-rgb, 255, 255, 255), 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--borde-color);
  z-index: 90;
}

.top-bar-left {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
}

.btn-hamburger {
  display: none;
  background: var(--card-bg);
  border: 1px solid var(--borde-color);
  border-radius: 8px;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  color: var(--texto-principal);
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.btn-hamburger:hover {
  border-color: var(--accent-color);
  color: var(--accent-color);
}

.sidebar-overlay {
  display: none;
}

.page-title {
  font-size: 1.4rem;
  font-weight: 600;
  margin: 0;
}

.content-wrapper {
  flex: 1;
  padding: 30px;
  overflow-y: auto;
  background: var(--bg-principal);
}

/* Configuración Popover Profesional */
.contenedor-configuracion {
  position: relative;
}

.btn-configuracion {
  background: var(--card-bg);
  border: 1px solid var(--borde-color);
  border-radius: 10px;
  width: 40px;
  height: 40px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.25s ease;
  color: var(--texto-principal);
}

.btn-configuracion .icon-gear {
  transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-configuracion:hover,
.btn-configuracion.active {
  border-color: var(--accent-color);
  color: var(--accent-color);
  background: rgba(var(--accent-color-rgb, 59, 130, 246), 0.08);
}

.btn-configuracion:hover .icon-gear,
.btn-configuracion.active .icon-gear {
  transform: rotate(45deg);
}

.menu-desplegable {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  background: var(--card-bg);
  border: 1px solid var(--borde-color);
  border-radius: 14px;
  width: 272px;
  max-width: calc(100vw - 24px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22), 0 2px 6px rgba(0, 0, 0, 0.08);
  z-index: 200;
  overflow: hidden;
  box-sizing: border-box;
}

.popover-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--borde-color);
  background: rgba(var(--bg-principal-rgb, 248, 250, 252), 0.5);
}

.popover-title-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.popover-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--texto-principal);
}

.popover-subtitle {
  font-size: 0.75rem;
  opacity: 0.65;
  color: var(--texto-principal);
}

.popover-close {
  background: none;
  border: none;
  color: var(--texto-principal);
  opacity: 0.6;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.popover-close:hover {
  opacity: 1;
  background: rgba(var(--accent-color-rgb, 59, 130, 246), 0.1);
}

.seccion-menu {
  padding: 14px 16px;
}

.seccion-compact {
  padding-top: 0;
}

.seccion-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.6;
  margin-bottom: 10px;
}

.opciones-tema {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.btn-tema-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  min-height: 44px;
  border-radius: 10px;
  border: 1px solid var(--borde-color);
  background: rgba(var(--bg-principal-rgb, 248, 250, 252), 0.45);
  color: var(--texto-principal);
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s ease;
  box-sizing: border-box;
  text-align: left;
}

.btn-tema-card:hover {
  border-color: var(--accent-color);
  background: rgba(var(--accent-color-rgb, 59, 130, 246), 0.08);
}

.btn-tema-card.activo {
  border-color: var(--accent-color);
  background: rgba(var(--accent-color-rgb, 59, 130, 246), 0.14);
  font-weight: 600;
}

.theme-swatch {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid rgba(128, 128, 128, 0.35);
}

.theme-swatch.light { background: linear-gradient(135deg, #f8fafc 50%, #3b82f6 50%); }
.theme-swatch.dark { background: linear-gradient(135deg, #0f172a 50%, #3b82f6 50%); }
.theme-swatch.ocean { background: linear-gradient(135deg, #082f49 50%, #0ea5e9 50%); }
.theme-swatch.forest { background: linear-gradient(135deg, #064e3b 50%, #10b981 50%); }

.theme-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.theme-check {
  color: var(--accent-color);
  font-weight: 700;
  font-size: 0.85rem;
}

.popover-action-btn,
.popover-logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  min-height: 44px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--texto-principal);
  font-size: 0.88rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  box-sizing: border-box;
  text-align: left;
}

.popover-action-btn:hover {
  background: rgba(var(--accent-color-rgb, 59, 130, 246), 0.1);
  color: var(--accent-color);
}

.popover-footer {
  padding: 8px 12px 12px;
  border-top: 1px solid var(--borde-color);
}

.popover-logout-btn {
  color: #ef4444;
  font-weight: 600;
}

.popover-logout-btn:hover {
  background: rgba(239, 68, 68, 0.1);
}

.action-icon {
  font-size: 1rem;
  width: 20px;
  text-align: center;
  flex-shrink: 0;
}

/* Transitions */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.fade-overlay-enter-active, .fade-overlay-leave-active {
  transition: opacity 0.3s ease;
}
.fade-overlay-enter-from, .fade-overlay-leave-to {
  opacity: 0;
}

.slide-fade-enter-active, .slide-fade-leave-active {
  transition: all 0.3s ease;
}
.slide-fade-enter-from, .slide-fade-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}

/* ==========================================================================
   Responsive Breakpoint: Móviles y Tablets pequeñas (<= 768px)
   ========================================================================== */
@media (max-width: 768px) {
  /* Overlay */
  .sidebar-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 999;
  }

  /* Sidebar Drawer Superpuesto */
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    height: 100vh;
    width: 280px !important;
    max-width: 82vw;
    z-index: 1000;
    transform: translateX(-100%);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: none;
  }

  .sidebar.mobile-open {
    transform: translateX(0);
    box-shadow: 10px 0 30px rgba(0, 0, 0, 0.4);
  }

  /* Header del Sidebar Móvil */
  .btn-toggle {
    display: none;
  }

  .btn-close-mobile {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .logo {
    font-size: 1.15rem;
  }

  .logo-text {
    display: inline-block !important;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .nav-text {
    display: inline-block !important;
  }

  /* Botón Hamburguesa y Configuración visibles y táctiles en Móvil */
  .btn-hamburger,
  .btn-configuracion {
    width: 44px;
    height: 44px;
  }

  .btn-hamburger {
    display: flex;
  }

  .popover-close {
    width: 40px;
    height: 40px;
  }

  /* Contenido Principal libera el 100% del viewport */
  .main-content {
    width: 100%;
    min-width: 0;
    flex: 1;
  }

  /* Barra Superior reducida y proporcional */
  .top-bar {
    height: 60px;
    padding: 0 16px;
    gap: 12px;
  }

  .page-title {
    font-size: 1.15rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Contenedor de contenido con márgenes móviles adecuados */
  .content-wrapper {
    padding: 16px 12px;
    width: 100%;
    box-sizing: border-box;
  }
}
</style>
