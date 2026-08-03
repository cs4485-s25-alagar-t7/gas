import express, { Request, Response } from 'express';
import AssignmentService from '../services/assignments.service.js';

const router = express.Router();

const getErrorMessage = (error: unknown): string => {
  return error instanceof Error ? error.message : String(error);
};

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const semester = typeof req.query.semester === 'string' ? req.query.semester : '';
  try {
    const assignments = await AssignmentService.getAllSectionAssignments(semester);
    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/course/:courseId', async (req: Request<{ courseId: string }>, res: Response): Promise<void> => {
  try {
    const { courseId } = req.params;
    const semester = typeof req.query.semester === 'string' ? req.query.semester : '';
    const assignments = await AssignmentService.getAssignmentsBySection(courseId, semester);
    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/professor/:professorId', async (req: Request<{ professorId: string }>, res: Response): Promise<void> => {
  try {
    const { professorId } = req.params;
    const semester = typeof req.query.semester === 'string' ? req.query.semester : '';
    const assignments = await AssignmentService.getAssignmentsByProfessor(professorId, semester);
    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/candidate/:candidateId', async (req: Request<{ candidateId: string }>, res: Response): Promise<void> => {
  try {
    const { candidateId } = req.params;
    const semester = typeof req.query.semester === 'string' ? req.query.semester : '';
    const assignments = await AssignmentService.getAssignmentsByCandidate(candidateId, semester);
    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/assign', async (req: Request<{}, {}, { candidateId: string; sectionId: string; semester: string }>, res: Response): Promise<void> => {
  try {
    const { candidateId, sectionId, semester } = req.body;
    const assignment = await AssignmentService.assignCandidateToSection(candidateId, sectionId, semester);
    res.status(201).json({ message: 'Assignment created.', assignment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/generate', async (req: Request<{}, {}, { sectionId: string; semester: string }>, res: Response): Promise<void> => {
  try {
    const { sectionId, semester } = req.body;
    const assignments = await AssignmentService.createAssignmentsForSection(sectionId, semester);
    res.status(201).json({ message: 'Assignments created.', assignments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/generate-all', async (req: Request<{}, {}, { semester: string; importPreviousGraders?: boolean }>, res: Response): Promise<void> => {
  try {
    const { semester, importPreviousGraders = false } = req.body;
    const assignments = await AssignmentService.createAssignmentsForAllSections(semester, importPreviousGraders);
    res.status(201).json({ message: 'All assignments created.', assignments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:assignmentId', async (req: Request<{ assignmentId: string }>, res: Response): Promise<void> => {
  try {
    const { assignmentId } = req.params;
    await AssignmentService.deleteAssignment(assignmentId);
    res.status(200).json({ message: 'Assignment deleted.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/swap', async (req: Request<{}, {}, { assignmentId: string; candidateId: string }>, res: Response): Promise<void> => {
  try {
    const { assignmentId, candidateId } = req.body;
    const assignment = await AssignmentService.swapCandidateInAssignment(assignmentId, candidateId);
    res.status(200).json({ message: 'Assignment updated.', assignment });
  } catch (error) {
    res.status(500).json({ message: getErrorMessage(error) });
  }
});

router.post('/auto-assign', async (req: Request<{}, {}, { assignmentId: string }>, res: Response): Promise<void> => {
  try {
    const { assignmentId } = req.body;
    const assignment = await AssignmentService.autoAssignToAssignment(assignmentId);
    res.status(200).json({ message: 'Auto-assigned candidate.', assignment });
  } catch (error) {
    res.status(500).json({ message: getErrorMessage(error) });
  }
});

router.post('/unassign', async (req: Request<{}, {}, { assignmentId: string }>, res: Response): Promise<void> => {
  try {
    const { assignmentId } = req.body;
    const assignment = await AssignmentService.unassignCandidate(assignmentId);
    res.status(200).json({ message: 'Candidate unassigned successfully.', assignment });
  } catch (error) {
    res.status(500).json({ message: getErrorMessage(error) });
  }
});

export default router;
