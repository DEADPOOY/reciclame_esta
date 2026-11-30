// ahi va asta arriba del todo
// Servidor gRPC de ReciclaTech.
//
// Este proceso es independiente del servidor Express: escucha en su propio
// puerto (50051 por defecto) y atiende llamadas remotas definidas en
// reciclatech.proto. Comparte con la aplicación web la misma capa de acceso a
// datos (servidor/base_datos.js), por lo que ambos ven exactamente la misma
// información de PostgreSQL/Supabase.
const path = require('node:path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const ROOT = path.resolve(__dirname, '..');
require('dotenv').config({ path: path.join(ROOT, '.env') });

const db = require('../servidor/base_datos');

const PROTO_PATH = path.join(__dirname, 'reciclatech.proto');
const PAQUETE = 'reciclatech';
const VERSION = '1.0.0';
const HOST = process.env.GRPC_HOST || '0.0.0.0';
const PUERTO = Number(process.env.GRPC_PORT || 50051);

// Carga el contrato .proto. keepCase conserva los nombres snake_case que
// escribimos en el archivo, así el código JavaScript y el .proto se leen igual.
const definicion = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: Number,
    enums: String,
    defaults: true,
    oneofs: true
});
const paquete = grpc.loadPackageDefinition(definicion)[PAQUETE];

function ahora() {
    return new Date().toISOString();
}

// Quita acentos y mayúsculas para que "Coyoacán" y "coyoacan" coincidan.
function normalizar(texto) {
    return String(texto || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function listaHorarios(horarios) {
    if (!horarios || typeof horarios !== 'object') return [];
    return Object.entries(horarios).map(([dia, valor]) => ({
        dia,
        abre: valor && valor.abre ? String(valor.abre) : '',
        cierra: valor && valor.cierra ? String(valor.cierra) : '',
        cerrado: Boolean(valor && valor.cerrado)
    }));
}

// La base histórica guarda los residuos de dos formas: a veces como ids
// numéricos y a veces como nombres. Este catálogo permite normalizar ambos
// formatos a ids antes de responder por gRPC.
let cacheResiduos = { fecha: 0, porNombre: new Map() };

async function catalogoResiduos() {
    if (Date.now() - cacheResiduos.fecha < 60000) return cacheResiduos.porNombre;
    const [filas] = await db.pool.query('SELECT id, nombre FROM residuos ORDER BY id');
    const porNombre = new Map();
    filas.forEach((fila) => porNombre.set(normalizar(fila.nombre), Number(fila.id)));
    cacheResiduos = { fecha: Date.now(), porNombre };
    return porNombre;
}

function normalizarResiduos(residuos, catalogo) {
    if (!Array.isArray(residuos)) return [];
    const ids = new Set();
    residuos.forEach((valor) => {
        if (typeof valor === 'number' || /^\d+$/.test(String(valor))) {
            const id = Number(valor);
            if (Number.isSafeInteger(id) && id > 0) ids.add(id);
            return;
        }
        const id = catalogo.get(normalizar(valor));
        if (id) ids.add(id);
    });
    return [...ids].sort((a, b) => a - b);
}

// Convierte una fila de PostgreSQL al mensaje Punto del contrato.
function aMensajePunto(punto, catalogo) {
    const ficha = punto.ficha && typeof punto.ficha === 'object' ? punto.ficha : {};
    const residuos = normalizarResiduos(punto.residuos, catalogo);
    const tieneUbicacion = punto.lat != null && punto.lng != null;
    return {
        id: Number(punto.id),
        nombre: String(punto.nombre || ''),
        calle: String(punto.calle || ''),
        colonia: String(punto.colonia || ''),
        alcaldia: String(punto.alcaldia || ''),
        cp: String(punto.cp || ''),
        lat: punto.lat == null ? 0 : Number(punto.lat),
        lng: punto.lng == null ? 0 : Number(punto.lng),
        tiene_ubicacion: tieneUbicacion,
        residuos,
        horarios: listaHorarios(punto.horarios),
        ficha_numero: String(ficha.numero || ''),
        ficha_estado: String(ficha.estado || 'pendiente')
    };
}

// Envuelve cada método para que cualquier error se traduzca a un estado gRPC
// correcto en lugar de tumbar el proceso.
function manejar(nombre, handler) {
    return async (call, callback) => {
        const inicio = Date.now();
        try {
            const respuesta = await handler(call.request || {});
            console.log('[gRPC] ' + nombre + ' OK (' + (Date.now() - inicio) + ' ms)');
            callback(null, respuesta);
        } catch (error) {
            const estado = error && error.grpcCode ? error.grpcCode : grpc.status.INTERNAL;
            console.error('[gRPC] ' + nombre + ' ERROR:', error.message);
            callback({
                code: estado,
                message: error && error.message ? error.message : 'Error interno del servicio gRPC.'
            });
        }
    };
}

function errorGrpc(code, message) {
    const error = new Error(message);
    error.grpcCode = code;
    return error;
}

const servicio = {
    Salud: manejar('Salud', async () => {
        try {
            await db.pool.query('SELECT 1');
            return {
                ok: true,
                mensaje: 'Servicio gRPC y base de datos disponibles.',
                servicio: 'ReciclaTech',
                version: VERSION,
                generado_en: ahora()
            };
        } catch (error) {
            return {
                ok: false,
                mensaje: 'El servicio responde, pero la base de datos falló: ' + error.message,
                servicio: 'ReciclaTech',
                version: VERSION,
                generado_en: ahora()
            };
        }
    }),

    ListarResiduos: manejar('ListarResiduos', async () => {
        const [filas] = await db.pool.query('SELECT id, nombre FROM residuos ORDER BY id');
        const residuos = filas.map((fila) => ({ id: Number(fila.id), nombre: String(fila.nombre) }));
        return { residuos, total: residuos.length };
    }),

    ListarPuntos: manejar('ListarPuntos', async (peticion) => {
        const alcaldia = normalizar(peticion.alcaldia);
        const texto = normalizar(peticion.texto);
        const residuoId = Number(peticion.residuo_id || 0);
        if (!Number.isSafeInteger(residuoId) || residuoId < 0) {
            throw errorGrpc(grpc.status.INVALID_ARGUMENT, 'residuo_id debe ser un número positivo.');
        }

        const [filas] = await db.pool.query('SELECT * FROM puntos ORDER BY id');
        const catalogo = await catalogoResiduos();
        const puntos = filas
            .map((fila) => aMensajePunto(fila, catalogo))
            .filter((punto) => {
                if (!peticion.incluir_pendientes && punto.ficha_estado !== 'verificada') return false;
                if (alcaldia && normalizar(punto.alcaldia) !== alcaldia) return false;
                if (residuoId && !punto.residuos.includes(residuoId)) return false;
                if (texto) {
                    const pajar = normalizar([punto.nombre, punto.calle, punto.colonia].join(' '));
                    if (!pajar.includes(texto)) return false;
                }
                return true;
            });

        return { puntos, total: puntos.length };
    }),

    ObtenerPunto: manejar('ObtenerPunto', async (peticion) => {
        const id = Number(peticion.id);
        if (!Number.isSafeInteger(id) || id < 1) {
            throw errorGrpc(grpc.status.INVALID_ARGUMENT, 'El id del punto debe ser un entero positivo.');
        }
        const punto = await db.obtenerPunto(id);
        if (!punto) {
            throw errorGrpc(grpc.status.NOT_FOUND, 'No existe un centro de acopio con id ' + id + '.');
        }
        const catalogo = await catalogoResiduos();
        return aMensajePunto(punto, catalogo);
    }),

    Estadisticas: manejar('Estadisticas', async () => {
        const [[totales], [porAlcaldia]] = await Promise.all([
            db.pool.query(`SELECT
                COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE ficha->>'estado' = 'verificada')::int AS verificados,
                (SELECT COUNT(*)::int FROM residuos) AS residuos,
                (SELECT COUNT(*)::int FROM reportes) AS reportes
                FROM puntos`),
            db.pool.query(`SELECT alcaldia, COUNT(*)::int AS puntos
                FROM puntos GROUP BY alcaldia ORDER BY alcaldia`)
        ]);
        return {
            total_puntos: totales[0] ? Number(totales[0].total) : 0,
            puntos_verificados: totales[0] ? Number(totales[0].verificados) : 0,
            total_residuos: totales[0] ? Number(totales[0].residuos) : 0,
            total_reportes: totales[0] ? Number(totales[0].reportes) : 0,
            por_alcaldia: porAlcaldia.map((fila) => ({
                alcaldia: String(fila.alcaldia || 'Sin alcaldía'),
                puntos: Number(fila.puntos)
            })),
            generado_en: ahora()
        };
    })
};

async function iniciarServidorGrpc(opciones = {}) {
    // La base de datos se prepara al arrancar, pero un fallo temporal (red,
    // Supabase dormido, etc.) no debe impedir que el servicio gRPC escuche.
    // Si la base falla, el método Salud lo reporta con ok=false y los demás
    // métodos devuelven un error claro en lugar de dejar el puerto cerrado.
    try {
        await db.inicializar();
    } catch (error) {
        console.warn('[gRPC] No se pudo preparar la base de datos: ' + error.message);
        console.warn('[gRPC] El servidor arrancará igualmente; Salud reportará el problema.');
    }

    const servidor = new grpc.Server();
    servidor.addService(paquete.ReciclaTech.service, servicio);

    const direccion = HOST + ':' + (opciones.puerto || PUERTO);
    await new Promise((resolve, reject) => {
        servidor.bindAsync(direccion, grpc.ServerCredentials.createInsecure(), (error, puerto) => {
            if (error) return reject(error);
            resolve(puerto);
        });
    });

    console.log('ReciclaTech gRPC escuchando en ' + direccion);
    return { servidor, direccion };
}

async function detenerServidorGrpc(servidor) {
    if (!servidor) return;
    // tryShutdown espera a que terminen las llamadas en curso. Si alguna se
    // queda atorada, forzamos el cierre para no dejar el proceso colgado.
    await new Promise((resolve) => {
        const limite = setTimeout(() => {
            servidor.forceShutdown();
            resolve();
        }, 5000);
        servidor.tryShutdown(() => {
            clearTimeout(limite);
            resolve();
        });
    });
    if (typeof db.cerrar === 'function') await db.cerrar();
}

if (require.main === module) {
    let activo = null;
    iniciarServidorGrpc()
        .then((resultado) => { activo = resultado.servidor; })
        .catch((error) => {
            console.error('No se pudo iniciar el servidor gRPC:', error.message);
            // Salimos de forma explícita: si el puerto está ocupado o la
            // configuración es inválida, el proceso no debe quedarse vivo.
            process.exit(1);
        });

    const cerrar = async (senal) => {
        console.log('\nCerrando servidor gRPC por ' + senal + '...');
        await detenerServidorGrpc(activo);
        process.exit(0);
    };
    process.on('SIGINT', () => cerrar('SIGINT'));
    process.on('SIGTERM', () => cerrar('SIGTERM'));
}

module.exports = { iniciarServidorGrpc, detenerServidorGrpc, PROTO_PATH };
