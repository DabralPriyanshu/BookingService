import { CreateBookingDTO } from "../dto/booking.dto";
import bookingRepository from "../repositories/booking.repository";
import { BadRequestError, NotFoundError } from "../utils/errors/app.error";
import { generateIdempotencyKey } from "../utils/generateIdempotencyKey";

async function createBooking(createBookingDTO: CreateBookingDTO) {
  const booking = await bookingRepository.createBooking({
    userId: createBookingDTO.userId,
    hotelId: createBookingDTO.hotelId,
    totalGuests: createBookingDTO.totalGuests,
    bookingAmount: createBookingDTO.bookingAmount,
  });
  const idempotencyKey = generateIdempotencyKey();
  await bookingRepository.createIdempotencyKey(idempotencyKey, booking.id);
  return { bookingId: booking.id, idempotencyKey: idempotencyKey };
}
async function confirmBooking(idempotencyKey: string) {
  const idempotencyKeyData =
    await bookingRepository.getIdempotencyKey(idempotencyKey);
  if (!idempotencyKeyData) {
    throw new NotFoundError("Idempotency key not found");
  }
  if (idempotencyKeyData.finalized) {
    throw new BadRequestError("Idempotency key already finalized");
  }
  const booking = await bookingRepository.confirmBooking(
    idempotencyKeyData.bookingId,
  );
  await bookingRepository.finalizeIdempotencyKey(idempotencyKey);
  return booking;
}
export default {
  createBooking,
  confirmBooking,
};
