import { Request, Response } from "express";
import { activityUseCases } from "../UseCases/Activity.UseCases";
import { Types } from "mongoose";

const activityControllers = {
  create: async (req: Request, res: Response) => {
    try {
      const { title, date, place, recurrence } = req.body;
      const parsedDate = new Date(date);

      if (!title || Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "Faltan el título o la fecha" });
      }

      const activity = await activityUseCases.create(req.user!.id, {
        title,
        date: parsedDate,
        place,
        recurrence,
      });
      res.status(201).json(activity);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo crear la actividad" });
    }
  },
  updateOccurrence: async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const { originalDate, title, date, place, cancelled } = req.body;
      const parsedOriginal = new Date(originalDate);
      const parsedDate = date ? new Date(date) : undefined;

      if (
        !Types.ObjectId.isValid(id) ||
        Number.isNaN(parsedOriginal.getTime()) ||
        (parsedDate && Number.isNaN(parsedDate.getTime()))
      ) {
        return res.status(400).json({ message: "Datos inválidos" });
      }

      const activity = await activityUseCases.updateOccurrence(req.user!.id, id, {
        originalDate: parsedOriginal,
        title,
        date: parsedDate,
        place,
        cancelled,
      });

      if (!activity) {
        return res.status(404).json({ message: "Actividad no encontrada" });
      }
      res.status(200).json(activity);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudo modificar la actividad" });
    }
  },
  complete: async (req: Request, res: Response) => {
    try {
      const activity = await activityUseCases.complete(
        req.user!.id,
        req.params.id as string,
        new Date(req.body.originalDate),
      );
      res.status(200).json({ message: "Actividad completada", activity });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "ACTIVITY-NOT-FOUND") {
          return res.status(404).json({
            message: "Actividad no encontrada en tu día de hoy",
          });
        }
        if (error.message === "ACTIVITY-ALREADY-COMPLETED") {
          return res.status(409).json({
            message: "Ya marcaste esta actividad como hecha",
          });
        }
      }
      console.log(error);
      res.status(500).json({ message: "No se pudo completar la actividad" });
    }
  },
  getDay: async (req: Request, res: Response) => {
    try {
      const activities = await activityUseCases.getDay(req.user!.id);
      res.status(200).json(activities);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener las actividades de hoy" });
    }
  },

  getUpcoming: async (req: Request, res: Response) => {
    try {
      const activities = await activityUseCases.getUpcoming(req.user!.id);
      res.status(200).json(activities);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "No se pudieron obtener los próximos eventos" });
    }
  },
};

const readBody = (body: Request["body"]) => {
  const { title, date, description, place, notes, reminderMinutes, recurrence } = body;
  return {
    title,
    date: date ? new Date(date) : undefined,
    description,
    place,
    notes,
    reminderMinutes,
    recurrence,
  };
};

const fail = (res: Response, error: unknown, message: string) => {
  console.log(error);
  return res.status(500).json({ message });
};

const notFound = (res: Response) =>
  res.status(404).json({ message: "Actividad no encontrada o ya cancelada" });
const personActivityControllers = {
  list: async (req: Request, res: Response) => {
    try {
      res.status(200).json(await activityUseCases.list(req.personId!));
    } catch (error) {
      fail(res, error, "No se pudo obtener la agenda");
    }
  },
  create: async (req: Request, res: Response) => {
    try {
      const data = readBody(req.body);
      const activity = await activityUseCases.create(
        req.personId!,
        { ...data, date: data.date! },
        req.user!.id,
      );
      res.status(201).json(activity);
    } catch (error) {
      fail(res, error, "No se pudo crear la actividad");
    }
  },
  update: async (req: Request, res: Response) => {
    try {
      const activity = await activityUseCases.update(
        req.personId!,
        String(req.params.activityId),
        req.user!.id,
        readBody(req.body),
      );
      if (!activity) return notFound(res);
      res.status(200).json(activity);
    } catch (error) {
      fail(res, error, "No se pudo modificar la actividad");
    }
  },
  editOccurrence: async (req: Request, res: Response) => {
    try {
      const { originalDate, title, date, place, cancelled } = req.body;
      const activity = await activityUseCases.editOccurrence(
        req.personId!,
        String(req.params.activityId),
        {
          originalDate: new Date(originalDate),
          title,
          date: date ? new Date(date) : undefined,
          place,
          cancelled,
        },
      );
      if (!activity) return notFound(res);
      res.status(200).json(activity);
    } catch (error) {
      if (error instanceof Error && error.message === "OCCURRENCE-NOT-FOUND") {
        return res.status(404).json({ message: "Ese día no pertenece a la actividad" });
      }
      fail(res, error, "No se pudo modificar ese día");
    }
  },
  cancel: async (req: Request, res: Response) => {
    try {
      const activity = await activityUseCases.cancel(
        req.personId!,
        String(req.params.activityId),
        req.user!.id,
      );
      if (!activity) return notFound(res);
      res.status(200).json(activity);
    } catch (error) {
      fail(res, error, "No se pudo cancelar la actividad");
    }
  },
};

export { activityControllers, personActivityControllers };