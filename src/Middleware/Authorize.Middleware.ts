import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { CONSENT_CATEGORY } from "../Models/Consent.Model";
import { USER_ROLE } from "../Models/User.Model";
import { consentServices } from "../Services/Consent.Service";
import { membershipServices } from "../Services/Membership.Service";

type AuthorizeOptions = {
  roles?: USER_ROLE[]; // roles del grupo habilitados para esta operación
  admin?: boolean; // habilita además a los administradores, sea cual sea su rol
  adminOnly?: boolean; // solo administradores (gestión del grupo)
  person?: boolean; // la ruta lleva :personId (adulto mayor objetivo)
  self?: boolean; // solo la propia persona objetivo puede hacerlo
  permission?: CONSENT_CATEGORY | ((req: Request) => string); // categoría que debe estar consentida
};

const deny = (res: Response, status: number, message: string) =>
  res.status(status).json({ message });

function authorize(options: AuthorizeOptions = {}) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) return deny(res, 401, "Usuario no autenticado");

      // 1. Grupo y membresía activa
      const groupId = req.params.groupId as string;
      if (!isValidObjectId(groupId)) return deny(res, 404, "Grupo no encontrado");

      const membership = await membershipServices.findActive(groupId, userId);
      if (!membership) return deny(res, 403, "No pertenecés a este grupo");

      if (options.adminOnly && !membership.isAdmin) {
        return deny(res, 403, "Solo un administrador puede realizar esta acción");
      }

      // 2. Rol en el grupo
      if (options.roles || options.admin) {
        const byRole = options.roles?.includes(membership.role) ?? false;
        const byAdmin = options.admin === true && membership.isAdmin;
        if (!byRole && !byAdmin) return deny(res, 403, "Tu rol no permite esta acción");
      }

      // 3. Persona objetivo y consentimiento
      if (options.person) {
        const personId = req.params.personId as string;
        if (!isValidObjectId(personId)) {
          return deny(res, 404, "Persona no encontrada en el grupo");
        }
        const person = await membershipServices.findActive(groupId, personId);
        if (!person || person.role !== USER_ROLE.OLDER_ADULT) {
          return deny(res, 404, "Persona no encontrada en el grupo");
        }

        const isSelf = personId === userId;
        if (options.self && !isSelf) {
          return deny(res, 403, "Solo la propia persona puede realizar esta acción");
        }
        // Un adulto mayor solo accede a su propia información
        if (!isSelf && membership.role === USER_ROLE.OLDER_ADULT) {
          return deny(res, 403, "Solo podés acceder a tu propia información");
        }

        if (options.permission !== undefined) {
          const category =
            typeof options.permission === "function"
              ? options.permission(req)
              : options.permission;
          if (!Object.values(CONSENT_CATEGORY).includes(category as CONSENT_CATEGORY)) {
            return deny(res, 400, "Categoría inválida");
          }
          // La información propia no necesita consentimiento
          if (!isSelf) {
            const granted = await consentServices.isGranted(
              groupId,
              personId,
              userId,
              category as CONSENT_CATEGORY,
            );
            if (!granted) return deny(res, 403, "La persona no autorizó este acceso");
          }
        }
        req.personId = personId;
      }

      req.membership = { role: membership.role, isAdmin: membership.isAdmin };
      next();
    } catch (error) {
      console.log(error);
      return deny(res, 500, "No se pudo verificar el acceso");
    }
  };
}

const authorizeMember = authorize(); // cualquier integrante activo
const authorizeAdmin = authorize({ adminOnly: true });

export { authorize, authorizeMember, authorizeAdmin };