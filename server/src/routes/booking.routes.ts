import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createBookingSchema } from '../validators/booking.validators.js';
import { createBooking, myBookings, getBooking } from '../controllers/booking.controller.js';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize('attendee', 'admin'),
  validateBody(createBookingSchema),
  asyncHandler(createBooking),
);
router.get('/mine', authenticate, asyncHandler(myBookings));
router.get('/:id', authenticate, asyncHandler(getBooking));

export default router;
