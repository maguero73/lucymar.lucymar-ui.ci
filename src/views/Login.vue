<template>
    <div class="login">
        <h2>Iniciar sesión</h2>
        <form @submit.prevent="login">
            <label>Usuario:</label>
            <input v-model="username" type="text" required />

            <label>Contraseña:</label>
            <input v-model="password" type="password" required />

            <button type="submit">Ingresar</button>

            <p v-if="error" class="error">{{ error }}</p>
        </form>
    </div>
</template>
  
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/helpers/api'

const username = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()

const login = async () => {
    error.value = ''
    try {
        const response = await api.post(
            '/login',
            new URLSearchParams({
                username: username.value,
                password: password.value,
            }),
            {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            }
        )
        const token = response.data.access_token;
        if (!token) throw new Error('Token no recibido');
            localStorage.setItem('access_token', token);
            router.push('/inicio') // o donde quieras redirigir
    } catch (err) {
        error.value = 'Usuario o contraseña incorrectos'
        console.error('Error en login:', err)
    }
}
</script>
  
<style scoped>
.login {
    width: calc(100% - 2rem);
    max-width: 400px;
    margin: 3rem auto;
    padding: 2rem;
    border: 1px solid var(--borde-color, #ccc);
    border-radius: 12px;
    background: var(--card-bg, transparent);
    box-sizing: border-box;
}

input {
    display: block;
    width: 100%;
    box-sizing: border-box;
    margin-top: 0.5rem;
    margin-bottom: 1rem;
    padding: 0.65rem 0.85rem;
}

button {
    width: 100%;
    min-height: 44px;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    border: none;
    background-color: var(--accent-color, #3b82f6);
    color: #fff;
    font-weight: 600;
    font-size: 1rem;
    cursor: pointer;
    box-sizing: border-box;
    transition: filter 0.2s ease;
}

button:hover {
    filter: brightness(1.08);
}

.error {
    color: red;
    margin-top: 1rem;
}

@media (max-width: 480px) {
    .login {
        margin: 1.5rem auto;
        padding: 1.5rem 1.25rem;
    }
}
</style>
  