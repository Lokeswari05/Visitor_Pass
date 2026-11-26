import {Router} from "express"
import { authorizedRoles, authToken } from "../middlewares/authMiddleware.js";
import { getActivity, getAllUsers, getDashboard, getUser, getVisitor, updateUser, updateUserStatus } from "../controllers/adminController.js";
import { getAllVisitors } from "../controllers/serviceController.js";
import { registerUser } from "../controllers/AuthController.js";

const adminRouter = Router();

adminRouter.get("/dashboard", authToken, authorizedRoles("admin"), getDashboard);
adminRouter.get("/users", authToken, authorizedRoles("admin"), getAllUsers);
adminRouter.get("/users/:id", authToken, authorizedRoles("admin"), getUser);

adminRouter.post("/users", authToken, authorizedRoles("admin"), registerUser);

adminRouter.patch("/users/:id", authToken, authorizedRoles("admin"), updateUser);
adminRouter.patch("/users/:id/status", authToken, authorizedRoles("admin"), updateUserStatus);

adminRouter.get("/visitors", authToken, authorizedRoles("admin"), getAllVisitors);
adminRouter.get("/visitors/:id", authToken, authorizedRoles("admin"), getVisitor);
adminRouter.get("/activities", authToken, authorizedRoles("admin"), getActivity);


export default adminRouter;