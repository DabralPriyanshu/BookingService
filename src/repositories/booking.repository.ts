import { Prisma, IdempotencyKey } from "../generated/prisma/client";
import prismaClient from "../prisma/client";
import { validate as isValidUUID } from "uuid";
import { BadRequestError, NotFoundError } from "../utils/errors/app.error";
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
async function getIdempotencyKeyWithLock(
  tx: Prisma.TransactionClient,
  key: string,
) {
  if (!isValidUUID(key)) {
    throw new BadRequestError("Invalid Idempotency key format");
  }
  const idempotencyKey: Array<IdempotencyKey> =
    await tx.$queryRaw`SELECT * FROM IdempotencyKey WHERE idemKey = ${key} FOR UPDATE;`;
  console.log("Idempotency key with lock: ", idempotencyKey);
  if (!idempotencyKey || idempotencyKey.length == 0) {
    throw new NotFoundError("Idempotency key not found");
  }
  return idempotencyKey[0];
}
async function getBookingById(bookingId: number) {
  const booking = await prismaClient.booking.findUnique({
    where: {
      id: bookingId,
    },
  });

  return booking;
}
async function confirmBooking(tx: Prisma.TransactionClient, bookingId: number) {
  const booking = await tx.booking.update({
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

async function finalizeIdempotencyKey(
  tx: Prisma.TransactionClient,
  key: string,
) {
  const idempotencyKey = await tx.idempotencyKey.update({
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
  getIdempotencyKeyWithLock,
  getBookingById,
  confirmBooking,
  finalizeIdempotencyKey,
  cancelBooking,
};
