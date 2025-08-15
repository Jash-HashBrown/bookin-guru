import express from "express";

import { getPollutedCities } from "../services/pollutionService.js";

const router = express.Router();

router.get("/cities", async (req, res) => {
  const { country, page, limit } = req.query;
  const rawData = await getPollutedCities(country, page, limit);
  if (!rawData.error) {
    return res.send({ ...rawData });
  }
  return res.status(400).send({ ...rawData });
});

export default router;
