import express from 'express';
import {
  generateQuestions,
  generateAnswers,
  evaluateUserAnswer,
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/generate-questions', generateQuestions);
router.post('/generate-answers', generateAnswers);
router.post('/evaluate-answer', evaluateUserAnswer);

export default router;
