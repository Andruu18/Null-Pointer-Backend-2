import { Router } from "express";
import { pushControllers } from "../Controllers/Push.Controller";
import { verifyToken } from "../Middleware/jwt";
import { validateEndpoint, validateSubscription } from "../Middleware/Push.Middleware";
import { validator } from "../Middleware/validator.middleware";

const pushRouter = Router();

pushRouter.use(verifyToken);

pushRouter.get("/public-key", pushControllers.getPublicKey);
pushRouter.post("/subscribe", validateSubscription, validator, pushControllers.subscribe);
pushRouter.post("/unsubscribe", validateEndpoint, validator, pushControllers.unsubscribe);
pushRouter.post("/test", pushControllers.sendTest);

export { pushRouter };