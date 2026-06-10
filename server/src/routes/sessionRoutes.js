import express from 'express';
import { getSessions, getSession, deleteSession } from '../controllers/sessionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.route('/').get(getSessions);
router.route('/:id').get(getSession).delete(deleteSession);

export default router;
