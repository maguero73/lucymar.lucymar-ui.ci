import { defineStore } from 'pinia';
import reportesApi from '@/controllers/reportes';
import gastosApi from '@/controllers/gastos';

export interface MovimientoBalanceItem {
    id?: number;
    fecha: string;
    tipo: 'INGRESO' | 'GASTO';
    titular: string;
    cod_titular: number;
    concepto: string;
    cod_concepto: number;
    detalle?: string | null;
    codigo_moneda: string;
    monto: number;
}

export interface BalanceData {
    fecha_desde: string;
    fecha_hasta: string;
    codigo_moneda: string;
    total_ingresos: number;
    total_gastos: number;
    balance_neto: number;
    estado: 'SUPERAVIT' | 'DEFICIT' | 'EQUILIBRADO';
    porcentaje_gastos_vs_ingresos: number;
    cantidad_ingresos: number;
    cantidad_gastos: number;
    movimientos: MovimientoBalanceItem[];
}

export const useBalanceStore = defineStore('balance', {
    state: () => {
        const hoy = new Date();
        const yyyy = hoy.getFullYear();
        const mm = String(hoy.getMonth() + 1).padStart(2, '0');
        const dd = String(hoy.getDate()).padStart(2, '0');
        const hoyStr = `${yyyy}-${mm}-${dd}`;
        const primerDiaMesStr = `${yyyy}-${mm}-01`;

        return {
            titulares: [] as Array<{ codigo: number; nombre: string }>,
            filtros: {
                fecha_desde: primerDiaMesStr,
                fecha_hasta: hoyStr,
                cod_titular: '0',
                codigo_moneda: 'ARS'
            },
            balance: null as BalanceData | null,
            loading: false,
            error: null as string | null,
            hasCalculated: false
        };
    },

    actions: {
        async fetchTitulares() {
            if (this.titulares.length > 0) return;
            try {
                const res = await gastosApi.getTitulares();
                this.titulares = res.data || [];
            } catch (err) {
                console.warn('No se pudieron precargar los titulares:', err);
            }
        },

        setRangoRapido(tipo: 'hoy' | 'mes' | 'ultimos30' | 'anio') {
            const hoy = new Date();
            const yyyy = hoy.getFullYear();
            const mm = String(hoy.getMonth() + 1).padStart(2, '0');
            const dd = String(hoy.getDate()).padStart(2, '0');
            const hoyStr = `${yyyy}-${mm}-${dd}`;

            this.filtros.fecha_hasta = hoyStr;

            if (tipo === 'hoy') {
                this.filtros.fecha_desde = hoyStr;
            } else if (tipo === 'mes') {
                this.filtros.fecha_desde = `${yyyy}-${mm}-01`;
            } else if (tipo === 'ultimos30') {
                const d = new Date();
                d.setDate(d.getDate() - 30);
                const dY = d.getFullYear();
                const dM = String(d.getMonth() + 1).padStart(2, '0');
                const dD = String(d.getDate()).padStart(2, '0');
                this.filtros.fecha_desde = `${dY}-${dM}-${dD}`;
            } else if (tipo === 'anio') {
                this.filtros.fecha_desde = `${yyyy}-01-01`;
            }

            // Ejecuta el cálculo automáticamente al cambiar de rango
            this.calcularBalance();
        },

        async calcularBalance() {
            this.loading = true;
            this.error = null;

            const titularesArr = this.filtros.cod_titular
                .split(',')
                .map((n: string) => parseInt(n.trim()) || 0)
                .filter((n: number) => n > 0);

            const payload: any = {
                fecha_desde: String(this.filtros.fecha_desde).replace(/\//g, '-'),
                fecha_hasta: String(this.filtros.fecha_hasta).replace(/\//g, '-'),
                cod_titular: titularesArr.length > 0 ? titularesArr : [0],
                codigo_moneda: this.filtros.codigo_moneda
            };

            try {
                // Intento 1: Llamar al endpoint unificado de balance
                const response = await reportesApi.consolidarBalance(payload);
                this.balance = response.data;
                this.hasCalculated = true;
            } catch (err: any) {
                console.warn('Fallo endpoint /consolidado_balance, intentando cálculo combinado fallback:', err);
                // Intento 2 (Fallback resiliente): consolidar ingresos y gastos por separado
                try {
                    const payloadGastos = {
                        ...payload,
                        cod_gasto: [0]
                    };
                    const payloadIngresos = {
                        ...payload,
                        cod_ingreso: [0]
                    };

                    const [resGastos, resIngresos] = await Promise.all([
                        reportesApi.consolidarGastos(payloadGastos),
                        reportesApi.consolidarIngresos(payloadIngresos)
                    ]);

                    const gastosList = Array.isArray(resGastos.data) ? resGastos.data : [];
                    const ingresosList = Array.isArray(resIngresos.data) ? resIngresos.data : [];

                    let totalGastos = 0;
                    const movs: MovimientoBalanceItem[] = [];

                    for (const g of gastosList) {
                        const m = parseFloat(g.monto) || 0;
                        totalGastos += m;
                        movs.push({
                            id: g.id,
                            fecha: g.fecha,
                            tipo: 'GASTO',
                            titular: g.titular || 'Desconocido',
                            cod_titular: g.cod_titular || 0,
                            concepto: g.nombre_gasto || `Gasto #${g.cod_gasto}`,
                            cod_concepto: g.cod_gasto || 0,
                            detalle: g.detalle || '',
                            codigo_moneda: g.codigo_moneda || this.filtros.codigo_moneda,
                            monto: m
                        });
                    }

                    let totalIngresos = 0;
                    for (const i of ingresosList) {
                        const m = parseFloat(i.monto) || 0;
                        totalIngresos += m;
                        movs.push({
                            id: i.id,
                            fecha: i.fecha,
                            tipo: 'INGRESO',
                            titular: i.titular || 'Desconocido',
                            cod_titular: i.cod_titular || 0,
                            concepto: i.nombre_ingreso || `Ingreso #${i.cod_ingreso}`,
                            cod_concepto: i.cod_ingreso || 0,
                            detalle: i.detalle || '',
                            codigo_moneda: i.codigo_moneda || this.filtros.codigo_moneda,
                            monto: m
                        });
                    }

                    movs.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

                    const balanceNeto = Math.round((totalIngresos - totalGastos) * 100) / 100;
                    totalIngresos = Math.round(totalIngresos * 100) / 100;
                    totalGastos = Math.round(totalGastos * 100) / 100;

                    let estado: 'SUPERAVIT' | 'DEFICIT' | 'EQUILIBRADO' = 'EQUILIBRADO';
                    if (balanceNeto > 0) estado = 'SUPERAVIT';
                    else if (balanceNeto < 0) estado = 'DEFICIT';

                    const pct = totalIngresos > 0 ? Math.round((totalGastos / totalIngresos) * 10000) / 100 : 0;

                    this.balance = {
                        fecha_desde: this.filtros.fecha_desde,
                        fecha_hasta: this.filtros.fecha_hasta,
                        codigo_moneda: this.filtros.codigo_moneda,
                        total_ingresos: totalIngresos,
                        total_gastos: totalGastos,
                        balance_neto: balanceNeto,
                        estado,
                        porcentaje_gastos_vs_ingresos: pct,
                        cantidad_ingresos: ingresosList.length,
                        cantidad_gastos: gastosList.length,
                        movimientos: movs
                    };
                    this.hasCalculated = true;
                } catch (fallbackErr: any) {
                    console.error('Error calculando balance:', fallbackErr);
                    if (fallbackErr.response) {
                        const detail = fallbackErr.response.data?.detail || fallbackErr.response.statusText;
                        this.error = `Error del servidor: ${typeof detail === 'object' ? JSON.stringify(detail) : detail}`;
                    } else if (fallbackErr.request) {
                        this.error = 'No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.';
                    } else {
                        this.error = `Error al calcular: ${fallbackErr.message}`;
                    }
                }
            } finally {
                this.loading = false;
            }
        }
    }
});
