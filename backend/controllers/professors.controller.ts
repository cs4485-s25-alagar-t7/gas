import express, { Request, Response } from 'express';
import { getProfessorView } from '../services/professors.service.js';

const router = express.Router();

router.get('/', async (req: Request<{}, {}, {}, { semester?: string }>, res: Response): Promise<void> => {
  try {
    const { semester } = req.query;
    const data = await getProfessorView(semester);
    res.json(data);
  } catch (err) {
    console.error("Failed to fetch professor view:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

export default router;
