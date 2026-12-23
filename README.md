# Cerca - Backend

API de **Cerca**, una aplicación para acompañar a personas mayores junto a su
familia y sus cuidadores. Cada persona mayor decide quién puede ver su información.

La aplicación web está en [Null-Pointer-Frontends-2](https://github.com/Andruu18/Null-Pointer-Frontends-2).

## Tecnologías

- Node.js, Express y TypeScript
- MongoDB con Mongoose
- JWT y bcryptjs para la sesión y las contraseñas
- express-validator y Zod para validar datos
- Gemini para analizar mensajes sospechosos

## Instalación

Se necesita Node.js 22.22 o superior, pnpm y una base de datos en MongoDB Atlas.

1. Clonar el repositorio e instalar las dependencias:

   ```bash
   git clone https://github.com/Andruu18/Null-Pointer-Backend-2.git
   cd Null-Pointer-Backend-2
   pnpm install
   ```

2. Crear el archivo `.env` a partir del ejemplo y completar los valores:

   ```bash
   cp .env.example .env
   ```

   Para generar un `JWT_KEY` seguro:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

3. En MongoDB Atlas, permitir la IP de la computadora en **Network Access**.

4. Levantar el servidor en modo desarrollo:

   ```bash
   pnpm dev
   ```

5. Comprobar que funciona en `http://localhost:3001/health`. Responde `{"status":"ok"}`.

## Variables de entorno

| Variable | Obligatoria | Para qué sirve |
| --- | --- | --- |
| `MONGO_URL` | Sí | Conexión a MongoDB Atlas |
| `JWT_KEY` | Sí | Firma de los tokens de sesión |
| `GEMINI_API_KEY` | Para el análisis de estafas | Clave de Google AI Studio |
| `GEMINI_MODEL` | No | Modelo de Gemini. Se recomienda `gemini-3.5-flash-lite` |
| `FRONTEND_URL` | En producción | URL del frontend permitida por CORS |
| `PORT` | No | Puerto del servidor (3001 si no se indica) |
| `SCAM_DAILY_LIMIT` | No | Análisis de estafas por persona cada 24 horas (10 si no se indica) |

## Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Levanta el servidor y lo reinicia con cada cambio |
| `pnpm build` | Compila TypeScript en la carpeta `dist` |
| `pnpm start` | Ejecuta la versión compilada |

## Publicación en Vercel

`src/server.ts` exporta la aplicación para que Vercel la ejecute.

1. Importar el repositorio en Vercel.
2. Cargar las variables de entorno, con `FRONTEND_URL` apuntando al frontend publicado.
3. En MongoDB Atlas, permitir las conexiones desde Vercel en **Network Access**.
4. Comprobar que `/health` responda `{"status":"ok"}` en la URL publicada.

## Organización del código

Cada pedido recorre las capas en este orden:

`Routes` → `Middleware` → `Controllers` → `UseCases` → `Services` → `Models`

- **Routes:** definen la URL y qué controles se aplican.
- **Middleware:** revisan el token, los permisos y los datos recibidos.
- **Controllers:** reciben el pedido y arman la respuesta HTTP.
- **UseCases:** contienen las reglas de negocio.
- **Services:** hablan con la base de datos o con Gemini.
- **Models:** definen cómo se guardan los datos en MongoDB.

## Roles y permisos

| Rol | Valor | Qué puede hacer |
| --- | --- | --- |
| Persona mayor | `OLDER-ADULT` | Ver y cargar su información, elegir quién la ve y analizar mensajes |
| Cuidador/a | `CAREGIVER` | Crear grupos y, con autorización, ver y cargar la medicación |
| Familiar | `FAMILY` | Crear grupos y, con autorización, ver la medicación |

La persona mayor autoriza a cada integrante por categoría: `AGENDA`, `MEDICATION`,
`TRACKING`, `ALERTS` y `LOCATION`. Sin autorización, el servidor responde 403.

## Seguridad y privacidad

- De las contraseñas se guarda solo un hash de bcrypt, y la sesión vence en una hora.
- El inicio de sesión se bloquea 15 minutos después de 5 intentos fallidos.
- Antes de enviar un mensaje a Gemini se ocultan correos, teléfonos, DNI, CBU y tarjetas.
- El mensaje analizado no se guarda: solo el nivel de riesgo, las señales y las
  recomendaciones.

## Endpoints

Todos necesitan el encabezado `Authorization: Bearer <token>`, salvo `/health`,
`/register` y `/login`.

### Usuarios

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/register` | Crear una cuenta |
| POST | `/login` | Iniciar sesión y recibir el token |
| GET | `/me` | Ver el perfil propio |

### Grupos e invitaciones

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/groups` | Crear un grupo (cuidador/a o familiar) |
| GET | `/groups` | Listar los grupos propios |
| PATCH | `/groups/:groupId` | Cambiar el nombre (administrador/a) |
| DELETE | `/groups/:groupId` | Eliminar el grupo (quien lo creó) |
| GET | `/groups/:groupId/history` | Ver el historial (administrador/a) |
| GET | `/groups/:groupId/members` | Listar los integrantes |
| PATCH | `/groups/:groupId/members/:userId` | Dar o quitar la administración (administrador/a) |
| DELETE | `/groups/:groupId/members/:userId` | Quitar a un integrante (administrador/a) |
| GET | `/groups/:groupId/people` | Listar las personas mayores del grupo |
| POST | `/groups/:groupId/invitations` | Crear una invitación (administrador/a) |
| GET | `/groups/:groupId/invitations` | Listar las invitaciones (administrador/a) |
| GET | `/invitations/:code` | Ver una invitación |
| POST | `/invitations/:code/accept` | Aceptar una invitación |
| POST | `/invitations/:code/reject` | Rechazar una invitación |

### Permisos

Las rutas empiezan con `/groups/:groupId/people/:personId`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/access/:category` | Comprobar si se tiene acceso a una categoría |
| GET | `/consents` | Ver las autorizaciones (cada integrante ve solo las suyas) |
| PUT | `/consents` | Dar o quitar una autorización (la propia persona mayor) |
| GET | `/consents/history` | Ver los cambios (la propia persona mayor) |

### Agenda

Cada persona ve y modifica solo su propia agenda.

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/agenda` | Crear una actividad, única o repetida |
| GET | `/agenda/day` | Ver las actividades de hoy |
| GET | `/agenda/upcoming` | Ver las actividades de los próximos 7 días |
| PUT | `/agenda/occurrence/:id` | Modificar o cancelar un solo día de una actividad |
| PATCH | `/agenda/:id/complete` | Marcar como hecha una actividad de hoy |

### Medicación

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/groups/:groupId/people/:personId/treatments` | Listar los tratamientos |
| POST | `/groups/:groupId/people/:personId/treatments` | Cargar un tratamiento |
| PATCH | `/groups/:groupId/people/:personId/treatments/:treatmentId` | Modificar un tratamiento |
| DELETE | `/groups/:groupId/people/:personId/treatments/:treatmentId` | Eliminar un tratamiento |
| GET | `/intakes/today` | Ver las tomas propias de hoy |
| PATCH | `/intakes/:id/confirm` | Confirmar una toma propia |

### Análisis de estafas

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/scams/analyze` | Analizar un mensaje sospechoso (persona mayor) |

El mensaje debe tener entre 10 y 1000 caracteres.

## Respuestas de error

| Código | Significado |
| --- | --- |
| 400 | Los datos enviados no son válidos |
| 401 | Falta el token, venció o los datos de ingreso son incorrectos |
| 403 | No se tiene permiso |
| 404 | No se encontró lo pedido |
| 409 | El pedido choca con el estado actual |
| 410 | La invitación ya se usó o venció |
| 429 | Se hicieron demasiados intentos |
| 502, 504 | El análisis de estafas falló o tardó demasiado |
| 503 | La base de datos o el análisis no están disponibles |
