import express from 'express';
import {
  createJobDescription,
  getJobDescriptions,
  getJobDescription,
  deleteJobDescription,
} from '../controllers/jobController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.route('/').get(getJobDescriptions).post(createJobDescription);
router.route('/:id').get(getJobDescription).delete(deleteJobDescription);

export default router;
