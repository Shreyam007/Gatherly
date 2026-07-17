import express from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from '../controllers/eventController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import verifyOwner from '../middleware/ownerMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getEvents);
router.get('/:id', getEventById);

// Protected routes
router.post('/', protect, authorizeRoles('organizer', 'admin'), createEvent);
router.put('/:id', protect, verifyOwner, updateEvent);
router.delete('/:id', protect, verifyOwner, deleteEvent);

export default router;
