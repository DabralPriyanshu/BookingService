import prismaClient from "../prisma/client";
import { CreateBookingDTO } from "../dto/booking.dto";
import bookingRepository from "../repositories/booking.repository";
import {
  BadRequestError,
  InternalServerError,
  NotFoundError,
} from "../utils/errors/app.error";
import { generateIdempotencyKey } from "../utils/generateIdempotencyKey";
import { redLock } from "../config/redis.config";
import { serverConfig } from "../config";

async function createBooking(createBookingDTO: CreateBookingDTO) {
  const ttl = serverConfig.LOCK_TTL; //time to leave (for how many time the resource will be locked)
  const bookingResource = `hotel:${createBookingDTO.hotelId}`;
  try {
    await redLock.acquire([bookingResource], ttl);
    const booking = await bookingRepository.createBooking({
      userId: createBookingDTO.userId,
      hotelId: createBookingDTO.hotelId,
      totalGuests: createBookingDTO.totalGuests,
      bookingAmount: createBookingDTO.bookingAmount,
    });
    const idempotencyKey = generateIdempotencyKey();
    await bookingRepository.createIdempotencyKey(idempotencyKey, booking.id);
    return { bookingId: booking.id, idempotencyKey: idempotencyKey };
  } catch (error) {
    throw new InternalServerError(
      "Failed to acquire lock for booking resource",
    );
  }
}
async function confirmBooking(idempotencyKey: string) {
  //transaction all thr request are bundled as a transaction
  return await prismaClient.$transaction(async (tx) => {
    const idempotencyKeyData =
      await bookingRepository.getIdempotencyKeyWithLock(tx, idempotencyKey);
    if (!idempotencyKeyData || !idempotencyKeyData.bookingId) {
      throw new NotFoundError("Idempotency key not found");
    }
    if (idempotencyKeyData.finalized) {
      throw new BadRequestError("Idempotency key already finalized");
    }
    const booking = await bookingRepository.confirmBooking(
      tx,
      idempotencyKeyData.bookingId,
    );
    await bookingRepository.finalizeIdempotencyKey(tx, idempotencyKey);
    return booking;
  });
}
export default {
  createBooking,
  confirmBooking,
};
