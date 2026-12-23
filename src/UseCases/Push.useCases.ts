import { PushSubscription } from "../Models/PushSubscription.Model";
import { notificationServices } from "../Services/Notification.Service";
import { pushServices } from "../Services/Push.Service";

type PushPayload = { title: string; body: string; url?: string };


const dynamicImport = new Function("specifier", "return import(specifier)") as (
  specifier: string,
) => Promise<typeof import("web-push")>;

const getVapid = () => {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) throw new Error("PUSH-NOT-CONFIGURED");
  return { publicKey, privateKey, subject };
};

const pushUseCases = {
  getPublicKey: () => getVapid().publicKey,

  subscribe: async (userId: string, data: Pick<PushSubscription, "endpoint" | "keys">) => {
    await pushServices.save(userId, data);
  },

  unsubscribe: async (userId: string, endpoint: string) => {
    await pushServices.removeOwn(userId, endpoint);
  },


  notifyUser: async (userId: string, payload: PushPayload) => {
    try {
      await notificationServices.create(userId, { ...payload, url: payload.url ?? "/" });
    } catch (error) {
      console.log("No se pudo guardar la notificación", error);
    }

    const vapidDetails = getVapid();
    const webPush = await dynamicImport("web-push");
    const subscriptions = await pushServices.listByUser(userId);

    const results = await Promise.all(
      subscriptions.map(async ({ endpoint, keys }) => {
        try {
          await webPush.sendNotification({ endpoint, keys }, JSON.stringify(payload), {
            vapidDetails,
            timeout: 10_000,
          });
          return true;
        } catch (error) {
          const statusCode = (error as { statusCode?: number }).statusCode;
          if (statusCode === 404 || statusCode === 410) {
            await pushServices.removeByEndpoint(endpoint);
          } else {
            console.log("No se pudo enviar la notificación", statusCode ?? error);
          }
          return false;
        }
      }),
    );

    return { devices: results.length, sent: results.filter(Boolean).length };
  },
};

export type { PushPayload };
export { pushUseCases };