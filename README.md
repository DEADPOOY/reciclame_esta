<div align="center">

<img src="public/recursos/imagenes/logo.png" alt="ReciclaTech" width="96">

# ReciclaTech

**Encuentra dónde reciclar tu tecnología en la Ciudad de México.**

Directorio geolocalizado de centros de acopio de residuos electrónicos, con búsqueda, mapa, horarios, filtros por tipo de dispositivo y reportes ciudadanos.

[![Sitio en vivo](https://img.shields.io/badge/sitio-reciclameesta.vercel.app-128a52?style=for-the-badge&logo=vercel&logoColor=white)](https://reciclameesta.vercel.app)
[![Landing](https://img.shields.io/badge/landing-GitHub%20Pages-0d7344?style=for-the-badge&logo=githubpages&logoColor=white)](https://deadpooy.github.io/reciclame_esta/)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](package.json)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-3ecf8e?style=for-the-badge&logo=supabase&logoColor=white)](supabase/supabase_schema.sql)

</div>

![Página de inicio de ReciclaTech](docs/capturas/inicio-completo.png)

## Enlaces

| | |
| --- | --- |
| **Aplicación** | <https://reciclameesta.vercel.app> |
| **Landing del proyecto** | <https://deadpooy.github.io/reciclame_esta/> |
| **Repositorio** | <https://github.com/DEADPOOY/reciclame_esta> |
| **Documento gRPC** | [`ReciclaTech_Integracion_gRPC.docx`](ReciclaTech_Integracion_gRPC.docx) |

## Sobre el proyecto

Proyecto escolar sobre el reciclaje de residuos electrónicos. Existen pocos puntos de acopio conocidos y la información está dispersa; ReciclaTech reúne los centros de la CDMX en un solo lugar para que cualquier persona sepa a dónde llevar celulares, laptops, baterías, cables y otros dispositivos cuando ya no sirven.

- **Público general (sin cuenta):** buscar centros por nombre, colonia o alcaldía, filtrar por tipo de residuo, ver el mapa, consultar horarios y la ficha de cada centro, y calcular el punto más cercano con geolocalización.
- **Usuarios registrados:** todo lo anterior más el envío de reportes sobre incidencias en los centros y el seguimiento de las respuestas del administrador.
- **Administradores:** alta y edición de puntos en un asistente de 4 pasos, verificación de fichas oficiales, catálogo de residuos, horarios, ubicación, bandeja de reportes y bitácora de cambios.

> Los centros que aparecen en la aplicación son **datos de ejemplo** para probar el sistema; no corresponden a centros reales.

## Capturas

| | |
| --- | --- |
| ![Buscar por cercanía](docs/capturas/buscar.png) Búsqueda con filtros y orden por cercanía | ![Centros en el mapa](docs/capturas/centros.png) Mapa de centros de acopio |
| ![Ficha del centro](docs/capturas/punto.png) Ficha del centro con residuos y horarios | ![Panel de administración](docs/capturas/panel-admin.png) Panel de administración |
| ![Modo oscuro](docs/capturas/inicio-oscuro.png) Tema oscuro | ![Móvil](docs/capturas/movil-inicio.png) Diseño adaptable a celular |

Todas las capturas están en [`docs/capturas/`](docs/capturas/) y se muestran con más detalle en la [landing publicada en GitHub Pages](https://deadpooy.github.io/reciclame_esta/).

## Tecnologías

| Capa | Tecnología |
| --- | --- |
| Frontend | HTML, CSS y JavaScript sin frameworks (módulos propios) |
| Servidor | Node.js + Express 4, sesiones con cookie y `argon2` para contraseñas |
| Seguridad | `helmet` con Content Security Policy estricta (solo recursos propios), `express-rate-limit` y validación en cliente y servidor |
| Base de datos | PostgreSQL en Supabase (`pg`) |
| Servicio distribuido | gRPC (`@grpc/grpc-js` + `@grpc/proto-loader`) |
| Despliegue web | Vercel (`vercel.json` → `index.js` → `servidor/server.js`) |

## Estructura del repositorio

```text
reciclame_esta/
├── public/                    # Sitio web (HTML, CSS, JS, fuentes, imágenes)
│   ├── publico/               # Inicio, login y registro
│   ├── usuarios/              # Menú, búsqueda, mapa, filtros, ficha, horarios, reportes
│   ├── admin/                 # Panel, puntos, ficha, residuos, horarios, ubicación, reportes
│   └── recursos/
│       ├── css/estilos.css    # Sistema visual (tema claro/oscuro)
│       ├── js/                # app.js, datos.js, validaciones.js y páginas por rol
│       ├── fuentes/           # Inter y Plus Jakarta Sans (locales)
│       └── imagenes/
├── servidor/                  # server.js (API REST), base_datos.js, origenes.js
├── grpc/                      # Contrato .proto, servidor y cliente gRPC
├── supabase/                  # Esquema SQL, datos de ejemplo y certificado
├── local/                     # Scripts de migración MySQL → Supabase
├── docs/                      # Capturas y fuentes para la landing
├── index.html                 # Landing publicada en GitHub Pages
├── ReciclaTech_Integracion_gRPC.docx
└── package.json
```

## Cómo ejecutarlo

Requisitos: Node.js 18 o superior y una base PostgreSQL (Supabase).

```bash
# 1. Clonar e instalar
git clone https://github.com/DEADPOOY/reciclame_esta.git
cd reciclame_esta
npm install

# 2. Configurar variables de entorno
cp .env.example .env    # edita DATABASE_URL y SESSION_SECRET

# 3. Preparar la base de datos (Supabase)
#    aplica supabase/supabase_schema.sql y supabase/puntos_reales.sql

# 4. Levantar el sitio
npm start               # http://localhost:3000
```

La otra forma de usarlo es directamente en producción: <https://reciclameesta.vercel.app>. El servidor local se usa sobre todo para probar cambios antes de subirlos.

## Servicio gRPC

La parte de Sistemas Distribuidos vive en `grpc/` y reutiliza la misma base de datos:

- `grpc/reciclatech.proto` — contrato con los 5 métodos RPC (`salud`, `residuos`, `puntos`, `obtenerPunto` y `estadisticas`).
- `grpc/servidor_grpc.js` — servidor gRPC en el puerto `50051`.
- `grpc/cliente_grpc.js` — cliente de terminal para probarlo.

```bash
npm run grpc                       # terminal 1
npm run grpc:cliente -- salud      # terminal 2
npm run grpc:cliente -- puntos --alcaldia "Coyoacán"
npm run grpc:cliente -- punto 70
npm run grpc:cliente -- estadisticas
```

El documento [`ReciclaTech_Integracion_gRPC.docx`](ReciclaTech_Integracion_gRPC.docx) explica la integración con más detalle.

## Cómo está organizado el frontend

El frontend no usa frameworks: cada HTML declara su pantalla con `data-pagina` en el `<body>` y los módulos de JavaScript conectan formularios, botones y tablas con la API y con las utilidades de `App`.

| Archivo | Responsabilidad |
| --- | --- |
| `public/recursos/js/datos.js` | Datos y catálogos base para las pantallas |
| `public/recursos/js/app.js` | Utilidades compartidas: sesión, iconos SVG, layout, tarjetas, validaciones visuales, mapa y geolocalización |
| `public/recursos/js/validaciones.js` | Reglas de validación de formularios |
| `public/recursos/js/paginas_publicas.js` | Inicio, login, registro |
| `public/recursos/js/paginas_usuarios.js` | Consulta, búsqueda, filtros, ficha, horarios y reportes |
| `public/recursos/js/paginas_pa_admins.js` | Panel y pantallas de administración |

En el servidor, `servidor/server.js` expone los endpoints REST y `servidor/base_datos.js` concentra las consultas a la base de datos.

## Equipo

Proyecto escolar desarrollado por:

- **Martínez Sánchez Geraldine Melody**
- **Monzón Vega Ian Adolfo**
- **Solís Palacios Ian Yahel**
- **Vértiz Ángeles José Elías Caleb**

Hecho en la Ciudad de México.
