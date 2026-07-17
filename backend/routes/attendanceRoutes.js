import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getEventRoster,
  toggleManualCheckIn,
  checkInViaHash,
} from '../controllers/attendanceController.js';

const router = express.Router();

router.get('/events/:id/roster', protect, getEventRoster);
router.post('/checkin/manual/:regId', protect, toggleManualCheckIn);
router.post('/checkin/scan', protect, checkInViaHash);

export default router;
