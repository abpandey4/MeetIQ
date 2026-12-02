import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import requireAdmin from "../middlewares/admin.middleware.js";
import { 
    adminLogin,
    getAdminDashboard,
    getAllUsers,
    getUserById,
    updateUserStatus,
    updateUserRole,
    deleteUser,
    adminRefreshAccessToken,
    adminLogout,
    getAdminStatistics,
    getSystemMetrics,

} from "../controllers/admin.controller.js";

const router = Router();

router.post("/login", adminLogin);

router.post("/refresh-token", adminRefreshAccessToken);

router.get("/dashboard",verifyJWT, requireAdmin,getAdminDashboard);

router.get("/statistics", verifyJWT, requireAdmin, getAdminStatistics);

router.get ("/system-metrics", verifyJWT, requireAdmin, getSystemMetrics);

router.get("/users", verifyJWT, requireAdmin, getAllUsers);

router.get("/users/:userId", verifyJWT, requireAdmin, getUserById);

router.patch("/users/:userId/status", verifyJWT, requireAdmin, updateUserStatus);

router.patch("/users/:userId/role", verifyJWT, requireAdmin, updateUserRole);

router.delete("/users/:userId", verifyJWT, requireAdmin, deleteUser);

router.post("/logout", verifyJWT, adminLogout);



export default router;

