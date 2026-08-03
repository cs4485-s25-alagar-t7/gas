import { bulkCreateSectionsFromExcel } from "../services/sections.service.js";
import { Router, Request, Response } from "express";
import multer from "multer";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

const getErrorMessage = (error: unknown): string => {
  return error instanceof Error ? error.message : String(error);
};

router.post('/upload', upload.single('sectionsSheet'), async (req: Request<{}, {}, { semester?: string }>, res: Response): Promise<void> => {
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

        const createdSections = await bulkCreateSectionsFromExcel(req.file.buffer, semester);
        res.status(201).json(createdSections);
    } catch (error) {
        console.error('Error processing file:', error);
        res.status(500).json({ message: 'Failed to process file', error: getErrorMessage(error) });
    }
});

export default router;
