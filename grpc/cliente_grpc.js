// ahi va asta arriba del todo
// Cliente de línea de comandos para probar el servicio gRPC de ReciclaTech.
//
// Uso:
//   npm run grpc:cliente -- salud
//   npm run grpc:cliente -- residuos
//   npm run grpc:cliente -- puntos
//   npm run grpc:cliente -- puntos --alcaldia "Coyoacán"
//   npm run grpc:cliente -- puntos --residuo 2 --texto "centro"
//   npm run grpc:cliente -- puntos --todos
//   npm run grpc:cliente -- punto 1
//   npm run grpc:cliente -- estadisticas
const path = require('node:path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const PROTO_PATH = path.join(__dirname, 'reciclatech.proto');
const HOST = process.env.GRPC_CLIENT_HOST || 'localhost';
const PUERTO = Number(process.env.GRPC_PORT || 50051);
const DESTINO = HOST + ':' + PUERTO;

const definicion = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: Number,
    enums: String,
    defaults: true,
    oneofs: true
});
const paquete = grpc.loadPackageDefinition(definicion).reciclatech;
const cliente = new paquete.ReciclaTech(DESTINO, grpc.credentials.createInsecure());

// Convierte los métodos basados en callback a promesas para poder usar await.
function llamar(metodo, peticion) {
    return new Promise((resolve, reject) => {
        const limite = new Date(Date.now() + 15000);
        cliente[metodo](peticion, { deadline: limite }, (error, respuesta) => {
            if (error) return reject(error);
            resolve(respuesta);
        });
    });
}

function leerOpcion(nombre) {
    const indice = process.argv.indexOf('--' + nombre);
    if (indice === -1) return undefined;
    const valor = process.argv[indice + 1];
    return valor && !valor.startsWith('--') ? valor : '';
}

function ayuda() {
    console.log([
        'Cliente gRPC de ReciclaTech',
        '',
        'Comandos:',
        '  salud                                   Comprueba servicio + base de datos',
        '  residuos                                Lista los tipos de residuo',
        '  puntos [opciones]                       Lista centros de acopio verificados',
        '  punto <id>                              Consulta un centro por id',
        '  estadisticas                            Conteos generales',
        '',
        'Opciones de "puntos":',
        '  --alcaldia "Coyoacán"                   Filtra por alcaldía',
        '  --residuo 2                             Filtra por id de residuo',
        '  --texto "centro"                        Busca en nombre, calle o colonia',
        '  --todos                                 Incluye fichas pendientes',
        '',
        'Variables de entorno:',
        '  GRPC_CLIENT_HOST (default: localhost)',
        '  GRPC_PORT        (default: 50051)',
        '',
        'Ejemplo: npm run grpc:cliente -- puntos --alcaldia "Coyoacán"'
    ].join('\n'));
}

async function main() {
    const comando = (process.argv[2] || 'ayuda').toLowerCase();

    if (comando === 'ayuda' || comando === 'help' || comando === '--help' || comando === '-h') {
        ayuda();
        return;
    }

    let respuesta;
    if (comando === 'salud') {
        respuesta = await llamar('Salud', {});
    } else if (comando === 'residuos') {
        respuesta = await llamar('ListarResiduos', {});
    } else if (comando === 'estadisticas' || comando === 'estadísticas') {
        respuesta = await llamar('Estadisticas', {});
    } else if (comando === 'puntos') {
        const residuo = Number(leerOpcion('residuo') || 0);
        respuesta = await llamar('ListarPuntos', {
            alcaldia: leerOpcion('alcaldia') || '',
            residuo_id: Number.isSafeInteger(residuo) ? residuo : 0,
            texto: leerOpcion('texto') || '',
            incluir_pendientes: process.argv.includes('--todos')
        });
    } else if (comando === 'punto') {
        const id = Number(process.argv[3]);
        if (!Number.isSafeInteger(id) || id < 1) {
            throw new Error('Indica un id válido: npm run grpc:cliente -- punto 1');
        }
        respuesta = await llamar('ObtenerPunto', { id });
    } else {
        ayuda();
        process.exitCode = 1;
        return;
    }

    console.log(JSON.stringify(respuesta, null, 2));
}

main()
    .catch((error) => {
        console.error('Error gRPC [' + (error.code || 'SIN_CODIGO') + ']: ' + error.message);
        process.exitCode = 1;
    })
    .finally(() => {
        cliente.close();
    });
