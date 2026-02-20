import express from "express";
import { createBookingSchema } from "../../validators/booking.validator";
import { validateRequestBody } from "../../validators";
import bookingController from "../../controllers/booking.controller";

const bookingRouter = express.Router();

bookingRouter.post(
  "/",
  validateRequestBody(createBookingSchema),
  bookingController.createBooking,
);
bookingRouter.post(
  "/confirm/:idempotencyKey",
  bookingController.confirmBooking,
);

export default bookingRouter;
