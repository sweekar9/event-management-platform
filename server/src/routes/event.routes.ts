import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createEventSchema, updateEventSchema } from '../validators/event.validators.js';
import {
  listEvents,
  getEvent,
  myEvents,
  createEvent,
  updateEvent,
} from '../controllers/event.controller.js';
import { eventAttendees } from '../controllers/booking.controller.js';
import { eventStats } from '../controllers/analytics.controller.js';

const router = Router();

router.get('/', asyncHandler(listEvents));
// '/mine' must be declared before '/:id' so it is not captured as an id.
router.get('/mine', authenticate, authorize('organizer', 'admin'), asyncHandler(myEvents));
router.post(
  '/',
  authenticate,
  authorize('organizer', 'admin'),
  validateBody(createEventSchema),
  asyncHandler(createEvent),
);
router.get('/:id', asyncHandler(getEvent));
router.patch(
  '/:id',
  authenticate,
  authorize('organizer', 'admin'),
  validateBody(updateEventSchema),
  asyncHandler(updateEvent),
);
router.get(
  '/:id/stats',
  authenticate,
  authorize('organizer', 'admin'),
  asyncHandler(eventStats),
);
router.get(
  '/:id/attendees',
  authenticate,
  authorize('organizer', 'admin'),
  asyncHandler(eventAttendees),
);

export default router;
