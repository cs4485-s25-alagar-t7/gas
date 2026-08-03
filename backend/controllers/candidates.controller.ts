import { Router, Request, Response } from 'express';
import multer from 'multer';
import CandidatesService from '../services/candidates.service.js';
import { GetCandidatesFilter } from '../types/domain.types.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

const getErrorMessage = (error: unknown): string => {
  return error instanceof Error ? error.message : String(error);
};

router.get('/', async (req: Request<{}, {}, {}, GetCandidatesFilter>, res: Response): Promise<void> => {
  try {
    const candidates = await CandidatesService.getCandidates(req.query);
    res.json(candidates);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch candidates' });
  }
});

router.post('/upload/excel', upload.single('candidatesSheet'), async (req: Request<{}, {}, { semester?: string }>, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }
    const { semester } = req.body;
    if (!semester) {
      res.status(400).json({ message: 'Semester is required' });
      return;
    }
    const modifiedCandidates = await CandidatesService.bulkModifyCandidatesFromExcel(req.file.buffer, semester);
    res.status(201).json(modifiedCandidates);
  } catch (error) {
    console.error('Error processing file:', error);
    res.status(500).json({ message: 'Failed to process file', error: getErrorMessage(error) });
  }
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const newCandidate = await CandidatesService.addCandidate(req.body);
    res.status(201).json(newCandidate);
  } catch (error) {
    res.status(400).json({ error: getErrorMessage(error) });
  }
});

router.delete('/delete-all', async (req: Request<{}, {}, {}, { semester?: string }>, res: Response): Promise<void> => {
  try {
    const { semester } = req.query;
    if (semester) {
      const result = await CandidatesService.deleteAllBySemester(semester);
      res.json({ message: `Deleted all data for semester ${semester} (candidates: ${result.candidates}, assignments: ${result.assignments}, sections: ${result.sections})` });
    } else {
      const result = await CandidatesService.deleteAll();
      res.json({ message: `Deleted ${result.deletedCount} candidates (all semesters)` });
    }
  } catch (error) {
    console.error('Error deleting all candidates:', error);
    res.status(500).json({ message: 'Failed to delete candidates', error: getErrorMessage(error) });
  }
});

router.delete('/:id', async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  try {
    const deleted = await CandidatesService.removeCandidate(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Candidate not found' });
      return;
    }
    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: getErrorMessage(error) });
  }
});

router.post('/upload', upload.single('resumeZip'), async (req: Request<{}, {}, { semester?: string }>, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }
    const { semester } = req.body;
    if (!semester) {
      res.status(400).json({ message: 'Semester is required' });
      return;
    }
    const result = await CandidatesService.processResumeZip(req.file.buffer, semester);
    res.json(result);
  } catch (error) {
    console.error('Error processing zip file:', error);
    const err = error instanceof Error ? error : new Error(String(error));
    res.status(500).json({ 
      message: 'Failed to process resumes', 
      error: err.message,
      stack: err.stack 
    });
  }
});

router.get('/semesters', async (req: Request, res: Response): Promise<void> => {
  try {
    const semesters = await CandidatesService.getAllSemesters();
    res.json(semesters);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch semesters', error: getErrorMessage(error) });
  }
});

router.get('/recent', async (req: Request<{}, {}, {}, { semester?: string; count?: string }>, res: Response): Promise<void> => {
  try {
    const { semester, count } = req.query;
    if (!semester || !count) {
      res.status(400).json({ message: 'Semester and count are required' });
      return;
    }
    const countNum = parseInt(count, 10);
    if (isNaN(countNum)) {
      res.status(400).json({ message: 'Count must be a valid integer' });
      return;
    }
    const recentCandidates = await CandidatesService.getRecentCandidates(semester, countNum);
    res.json(recentCandidates);
  } catch (error) {
    console.error('Error fetching recent candidates:', error);
    res.status(500).json({ message: 'Failed to fetch recent candidates' });
  }
});

export default router;
