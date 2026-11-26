import {Router} from "express";
import { approveOrReject, getAllVisitor } from "../controllers/employeeController.js";
import { authorizedRoles, authToken } from "../middlewares/authMiddleware.js";

const employeeRouter = Router();

// employeeRouter.get("/visitors", authToken, authorizedRoles("employee"), getAllVisitor);
employeeRouter.get("/visitors", authToken, authorizedRoles("employee"), getEmployeeVisitors);
employeeRouter.patch("/visitor/:id/status", authToken, authorizedRoles("employee"), approveOrReject);

export default employeeRouter