import { NextFunction, Request, Response } from "express";
import bookingService from "../services/booking.service";

async function createBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const booking = await bookingService.createBooking(req.body);
    res.status(201).json({
      bookingId: booking.bookingId,
      idempotencyKey: booking.idempotencyKey,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

async function confirmBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const booking = await bookingService.confirmBooking(
      req.params.idempotencyKey,
    );
    res.status(200).json({ message: "Booking confirm", booking });
  } catch (error) {
    console.log(error);
    next(error);
  }
}
export default {
  createBooking,
  confirmBooking,
};
