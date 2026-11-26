import {Router} from "express"
import { authorizedRoles, authToken } from "../middlewares/authMiddleware.js";
import { checkIn, checkOut, getVisitorActivity, RegisterVisitor } from "../controllers/visitorContoller.js";
import { getAllVisitors } from "../controllers/serviceController.js";

const visitorRouter = Router();

visitorRouter.post("/visitor", authToken, authorizedRoles("admin", "receptionist"), RegisterVisitor);

visitorRouter.patch("/:id/check-in", authToken, authorizedRoles("receptionist"), checkIn);
visitorRouter.patch("/:id/check-out", authToken, authorizedRoles("receptionist"), checkOut);

visitorRouter.get("/:id/activities", authToken, authorizedRoles("admin", "receptionist","employee"), getVisitorActivity);
visitorRouter.get("/visitors", authToken, authorizedRoles("admin"), getAllVisitors)

export default visitorRouter;