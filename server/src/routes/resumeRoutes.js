import express from 'express';
import { uploadResume, saveResumeText, getResume } from '../controllers/resumeController.js';
import { protect } from '../middleware/auth.js';
import { uploadResume as uploadMiddleware } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);
router.post('/upload', uploadMiddleware.single('resume'), uploadResume);
router.post('/save', saveResumeText);
router.get('/', getResume);

export default router;
