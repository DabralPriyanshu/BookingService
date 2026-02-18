import { Prisma } from "../generated/prisma/client";
import prismaClient from "../prisma/client";
async function createBooking(bookingInput: Prisma.BookingCreateInput) {
  const booking = await prismaClient.booking.create({
    data: bookingInput,
  });
  return booking;
}

export default {
  createBooking,
};
