import { Request, Response } from "express";
import { getCurrentLocations } from "../services/locationService";

export const getAllLocations = (req: Request, res: Response) => {
  const locations = getCurrentLocations();
  res.json({ success: true, data: locations });
};
