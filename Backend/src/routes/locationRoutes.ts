import { Router } from "express";
import { getAllLocations } from "../controllers/locationController";

const router = Router();

router.get("/", getAllLocations); // GET /api/locations

export default router;
