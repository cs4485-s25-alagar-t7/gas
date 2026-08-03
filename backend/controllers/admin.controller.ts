import express, { Request, Response } from 'express';
import AlgorithmConfig from '../models/AlgorithmConfig.js';
import { WeightConfig } from '../types/domain.types.js';

const router = express.Router();

export const DEFAULT_WEIGHTS: WeightConfig = {
  gpa: 0,
  seniority: 0.2,
  experience: 0.8,
  keywords: 0.3,
  professor_preference: 0.5,
  enable_schedule_conflict_check: false
};

router.get('/config', async (req: Request, res: Response): Promise<void> => {
  try {
    const semester = typeof req.query.semester === 'string' ? req.query.semester : '';
    if (!semester) {
      res.json({ semester: 'default', weights: DEFAULT_WEIGHTS });
      return;
    }

    const config = await AlgorithmConfig.findOne({ semester });
    if (!config) {
      res.json({ semester, weights: DEFAULT_WEIGHTS });
      return;
    }

    res.json({
      semester: config.semester,
      weights: {
        ...DEFAULT_WEIGHTS,
        ...config.weights
      }
    });
  } catch (error) {
    console.error('Error fetching algorithm config:', error);
    res.status(500).json({ message: 'Server error fetching configuration' });
  }
});

router.put('/config', async (req: Request<{}, {}, { semester: string; weights: Partial<WeightConfig> }>, res: Response): Promise<void> => {
  try {
    const { semester, weights } = req.body;
    if (!semester) {
      res.status(400).json({ message: 'Semester is required' });
      return;
    }

    const updatedWeights: WeightConfig = {
      gpa: typeof weights.gpa === 'number' ? weights.gpa : DEFAULT_WEIGHTS.gpa,
      seniority: typeof weights.seniority === 'number' ? weights.seniority : DEFAULT_WEIGHTS.seniority,
      experience: typeof weights.experience === 'number' ? weights.experience : DEFAULT_WEIGHTS.experience,
      keywords: typeof weights.keywords === 'number' ? weights.keywords : DEFAULT_WEIGHTS.keywords,
      professor_preference: typeof weights.professor_preference === 'number' ? weights.professor_preference : DEFAULT_WEIGHTS.professor_preference,
      enable_schedule_conflict_check: typeof weights.enable_schedule_conflict_check === 'boolean'
        ? weights.enable_schedule_conflict_check
        : DEFAULT_WEIGHTS.enable_schedule_conflict_check,
    };

    const config = await AlgorithmConfig.findOneAndUpdate(
      { semester },
      { semester, weights: updatedWeights },
      { new: true, upsert: true }
    );

    res.json({ message: 'Configuration updated successfully', config });
  } catch (error) {
    console.error('Error updating algorithm config:', error);
    res.status(500).json({ message: 'Server error updating configuration' });
  }
});

export default router;
