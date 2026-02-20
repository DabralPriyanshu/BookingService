import { Prisma } from "../generated/prisma/client";
import prismaClient from "../prisma/client";
async function createBooking(bookingInput: Prisma.BookingCreateInput) {
  const booking = await prismaClient.booking.create({
    data: bookingInput,
  });
  return booking;
}
async function createIdempotencyKey(key: string, bookingId: number) {
  const idempotencyKey = await prismaClient.idempotencyKey.create({
    data: { idemKey: key, booking: { connect: { id: bookingId } } },
  });
  return idempotencyKey;
}
async function getIdempotencyKey(key: string) {
  const idempotencyKey = await prismaClient.idempotencyKey.findUnique({
    where: { idemKey: key },
  });
  return idempotencyKey;
}
async function getBookingById(bookingId: number) {
  const booking = await prismaClient.booking.findUnique({
    where: {
      id: bookingId,
    },
  });

  return booking;
}
async function confirmBooking(bookingId: number) {
  const booking = await prismaClient.booking.update({
    where: {
      id: bookingId,
    },
    data: {
      status: "CONFIRMED",
    },
  });
  return booking;
}
async function cancelBooking(bookingId: number) {
  const booking = await prismaClient.booking.update({
    where: {
      id: bookingId,
    },
    data: {
      status: "CANCELLED",
    },
  });
  return booking;
}

async function finalizeIdempotencyKey(key: string) {
  const idempotencyKey = await prismaClient.idempotencyKey.update({
    where: {
      idemKey: key,
    },
    data: {
      finalized: true,
    },
  });

  return idempotencyKey;
}

export default {
  createBooking,
  createIdempotencyKey,
  getIdempotencyKey,
  getBookingById,
  confirmBooking,
  finalizeIdempotencyKey,
  cancelBooking,
};
