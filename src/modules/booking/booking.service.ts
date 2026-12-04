import { pool } from "../../db/index.js";
import AppError from "../../utils/AppError.js";
import type { IBooking, ICreateBookingPayload } from "./booking.interface.js";

const createBookingIntoDB = async (
  payload: ICreateBookingPayload,
  userId: number
): Promise<IBooking> => {
  const { event_id, tickets_booked } = payload;

  if (
    !event_id ||
    tickets_booked === undefined ||
    typeof tickets_booked !== "number" ||
    !Number.isInteger(tickets_booked) ||
    tickets_booked <= 0
  ) {
    throw new AppError(400, "event_id and positive tickets_booked are required");
  }

  const eventResult = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [event_id]
  );

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0]!;

  if (Number(event.organizer_id) === Number(userId)) {
    throw new AppError(403, "Organizers cannot book their own events");
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "Cannot book tickets for a past event");
  }

  if (Number(event.available_seats) < tickets_booked) {
    throw new AppError(400, "Insufficient available seats");
  }

  const totalPrice = (Number(event.price) * tickets_booked).toFixed(2);

  await pool.query(
    `
    UPDATE events
    SET available_seats = available_seats - $1, updated_at = NOW()
    WHERE id = $2
    `,
    [tickets_booked, event_id]
  );

  const bookingResult = await pool.query<IBooking>(
    `
    INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
    VALUES ($1, $2, $3, $4, 'confirmed')
    RETURNING *
    `,
    [event_id, userId, tickets_booked, totalPrice]
  );

  return bookingResult.rows[0]!;
};

const getUserBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    `
    SELECT 
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
    `,
    [userId]
  );

  return result.rows;
};

const cancelBookingIntoDB = async (bookingId: number, userId: number) => {
  const result = await pool.query(
    `
    SELECT b.*, e.date AS event_date
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.id = $1
    `,
    [bookingId]
  );

  if (result.rowCount === 0) {
    throw new AppError(404, "Booking not found");
  }

  const booking = result.rows[0]!;

  if (Number(booking.attendee_id) !== Number(userId)) {
    throw new AppError(403, "You are not authorized to cancel this booking");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  if (new Date(booking.event_date).getTime() <= Date.now()) {
    throw new AppError(
      400,
      "Cannot cancel a booking after the event has started"
    );
  }

  const updatedBooking = await pool.query(
    `
    UPDATE bookings
    SET status = 'cancelled', updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [bookingId]
  );

  await pool.query(
    `
    UPDATE events
    SET available_seats = available_seats + $1, updated_at = NOW()
    WHERE id = $2
    `,
    [Number(booking.tickets_booked), booking.event_id]
  );

  return updatedBooking.rows[0]!;
};

export const bookingService = {
  createBookingIntoDB,
  getUserBookingsFromDB,
  cancelBookingIntoDB,
};