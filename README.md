# Cerca · Backend

API REST de **Cerca**, una plataforma web que ayuda a adultos mayores, familiares y cuidadores a organizar los cuidados cotidianos. La persona mayor decide qué información comparte y con quién.

> Juntos, siempre.

Frontend: https://github.com/Andruu18/Null-Pointer-Frontends-2

## Tecnologías

- Node.js, Express 5 y TypeScript
- MongoDB con Mongoose
- JWT y bcryptjs para la autenticación
- express-validator y Zod para las validaciones
- express-rate-limit para limitar intentos
- API de Gemini para el análisis de estafas

## Instalación

Necesitás Node.js 22, pnpm y una base de datos MongoDB (local o en Atlas).

```bash
git clone https://github.com/Andruu18/Null-Pointer-Backend-2.git
cd Null-Pointer-Backend-2
pnpm install
```

Creá un archivo `.env` en la raíz:

```env
PORT=3001
MONGO_URL=mongodb://127.0.0.1:27017/cerca
JWT_KEY=una_clave_larga_y_secreta
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=tu_clave_de_gemini
```

| Variable | Obligatoria | Descripción |
|---|---|---|
| `MONGO_URL` | Sí | Conexión a MongoDB |
| `JWT_KEY` | Sí | Clave para firmar los tokens |
| `PORT` | No | Puerto del servidor (por defecto, 3001) |
| `FRONTEND_URL` | En producción | Dirección del frontend permitida por CORS. `http://localhost:5173` siempre está permitida |
| `GEMINI_API_KEY` | Para estafas | Sin esta clave, el análisis de estafas responde 503 |
| `GEMINI_MODEL` | No | Modelo de Gemini a usar |
| `SCAM_DAILY_LIMIT` | No | Análisis por usuario cada 24 horas (por defecto, 10) |

El archivo `.env` no se sube al repositorio.

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Inicia el servidor en modo desarrollo |
| `pnpm build` | Compila TypeScript en `dist/` |
| `pnpm start` | Inicia la versión compilada |

Para comprobar que funciona, abrí `http://localhost:3001/health`. Tiene que responder `{"status":"ok"}`.

## Arquitectura

```text
src/
├── Config/        Conexión a la base de datos
├── Routes/        Rutas de la API
├── Middleware/    Autenticación, permisos y validaciones
├── Controllers/   Reciben la petición y arman la respuesta
├── UseCases/      Reglas de negocio
├── Services/      Acceso a la base de datos
├── Models/        Esquemas de Mongoose
├── app.ts         Configuración de Express
└── main.ts        Inicio del servidor
```

Recorrido de una petición: `Route → Middleware → Controller → UseCase → Service → Model`

## Roles y permisos

| Rol | Valor |
|---|---|
| Adulto mayor | `OLDER-ADULT` |
| Familiar | `FAMILY` |
| Cuidador/a | `CAREGIVER` |

- Cada persona entra a los grupos con el rol de su cuenta. Ser administrador es un permiso aparte, propio de cada grupo.
- Quien crea el grupo queda como administrador. Otro administrador no puede quitarlo ni sacarle ese permiso.
- El grupo siempre conserva al menos un administrador.
- Pertenecer a un grupo no da acceso a los datos de salud. La persona mayor autoriza a cada integrante por categoría y puede revocarlo cuando quiera.
- Categorías: `AGENDA`, `MEDICATION`, `TRACKING`, `ALERTS` y `LOCATION`.

## Endpoints

Salvo `/health`, `/register` y `/login`, todos requieren el encabezado `Authorization: Bearer <token>`. El token dura 1 hora.

### Usuarios

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/register` | Crear una cuenta |
| POST | `/login` | Iniciar sesión |
| GET | `/me` | Ver el perfil propio |

### Grupos e integrantes

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/groups` | Crear un grupo | Familiar o cuidador |
| GET | `/groups` | Ver mis grupos | Usuario con sesión |
| PATCH | `/groups/:groupId` | Cambiar el nombre | Administrador |
| DELETE | `/groups/:groupId` | Eliminar el grupo | Creador |
| GET | `/groups/:groupId/history` | Ver el historial de acciones | Administrador |
| GET | `/groups/:groupId/members` | Ver integrantes | Integrante |
| PATCH | `/groups/:groupId/members/:userId` | Dar o quitar el permiso de administrador | Administrador |
| DELETE | `/groups/:groupId/members/:userId` | Quitar del grupo | Administrador |
| GET | `/groups/:groupId/people` | Ver adultos mayores del grupo | Integrante |

El historial devuelve 30 acciones por página. Para pedir la siguiente se envía `?before=` con el valor de `nextBefore`.

### Invitaciones

Los códigos son de un solo uso y vencen a las 48 horas.

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/groups/:groupId/invitations` | Generar un código | Administrador |
| GET | `/groups/:groupId/invitations` | Ver invitaciones | Administrador |
| GET | `/invitations/:code` | Consultar una invitación | Usuario con sesión |
| POST | `/invitations/:code/accept` | Aceptar | Usuario con sesión |
| POST | `/invitations/:code/reject` | Rechazar | Usuario con sesión |

### Consentimientos

Ruta base: `/groups/:groupId/people/:personId`

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/consents` | Ver permisos | La persona ve todos; los demás, solo los propios |
| PUT | `/consents` | Dar o quitar un permiso | La propia persona |
| GET | `/consents/history` | Ver cambios de permisos | La propia persona |
| GET | `/access/:category` | Comprobar si hay acceso | Integrante autorizado |

### Tratamientos

Ruta base: `/groups/:groupId/people/:personId/treatments`

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/` | Ver tratamientos | La propia persona o un integrante autorizado |
| POST | `/` | Crear | La propia persona o un cuidador autorizado |
| PATCH | `/:treatmentId` | Editar | La propia persona o un cuidador autorizado |
| DELETE | `/:treatmentId` | Eliminar | La propia persona o un cuidador autorizado |

### Agenda

Cada usuario gestiona su propia agenda.

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/agenda` | Crear una actividad única, diaria o semanal |
| GET | `/agenda/day` | Ver las actividades de hoy |
| GET | `/agenda/upcoming` | Ver los próximos 7 días |
| PUT | `/agenda/occurrence/:id` | Modificar o cancelar una repetición |

### Detección de estafas

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/scams/analyze` | Analizar un mensaje de 10 a 1000 caracteres | Adulto mayor |

## Seguridad y privacidad

- Las contraseñas se guardan cifradas con bcrypt.
- El inicio de sesión permite 5 intentos fallidos cada 15 minutos por IP.
- Los permisos se verifican en el servidor en cada petición.
- Antes de consultar a la IA se ocultan los correos, teléfonos, tarjetas, CBU y DNI que se detectan.
- Del análisis de estafas se guarda solo el resultado, nunca el mensaje original.

## Estado del proyecto

- [x] Registro, inicio de sesión y consulta del perfil
- [x] Grupos, invitaciones, permisos e historial
- [x] Tratamientos
- [x] Detección de estafas
- [x] Edición del perfil
- [x] Agenda compartida con cuidadores
- [x] Horarios y confirmación de tomas
- [x] Seguimiento y observaciones
- [x] Alertas y SOS
- [x] Notificaciones Web Push

## Equipo Null Pointer

- Andruu ([@Andruu18](https://github.com/Andruu18))
- Clarisa Ledesma
- Jeronimo Geria
- Joaquin
