import { pool } from "../../db";
import type { ICreateEventPayload, IEvent, IUpdateEventPayload } from "./event.interface";


const createEventIntoDB = async(payload: ICreateEventPayload,organizerId: number)=>{

const { title, description, category, date, location, total_seats, price } = payload;
    

if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw new Error("All required event fields must be provided");
  };


  if (typeof total_seats !== "number" || total_seats <= 0) {
    throw new Error("total_seats must be a positive number");
  };

  if (typeof price !== "number" || price < 0) {
    throw new Error( "price must be a non-negative number");
  };


    
   const result = await pool.query<IEvent>(
    `
    INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizerId,
    ]
  );
    
    return result.rows[0]!;

};


const getAllEventsFromDB = async()=>{
   const result = await pool.query(`
       SELECT * FROM events
      `);

      return result.rows;
};

const getSingleEventFromDB = async(id: string)=>{
    const result = await pool.query(
    `
    SELECT 
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,
      e.created_at,
      e.updated_at
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
    [id]
  );
  return result;
};

const updateEventFromDB = async (
  eventId: number,
  payload: IUpdateEventPayload,
  userId: number
): Promise<IEvent> => {

  const existingResult = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [eventId]
  );

  if (existingResult.rowCount === 0) {
    throw new Error( "Event not found");
  }

  const existingEvent = existingResult.rows[0]!;

  if (existingEvent.organizer_id !== userId) {
    throw new Error( "You are not authorized to update this event");
  }

  const nextAvailableSeats = existingEvent.available_seats;
  if (payload.total_seats !== undefined) {
    if (typeof payload.total_seats !== "number" || payload.total_seats <= 0) {
      throw new Error( "total_seats must be a positive number");
    }

    const bookedSeats = existingEvent.total_seats - existingEvent.available_seats;

    if (payload.total_seats < bookedSeats) {
      throw new Error( "total_seats cannot be less than already booked seats"
      );
    }

      const  nextAvailableSeats = payload.total_seats - bookedSeats;
  }

  const updatedResult = await pool.query(
    `
    UPDATE events
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      category = COALESCE($3, category),
      date = COALESCE($4, date),
      location = COALESCE($5, location),
      total_seats = COALESCE($6, total_seats),
      available_seats = $7,
      price = COALESCE($8, price),
      updated_at = NOW()
    WHERE id = $9
    RETURNING *
    `,
    [
      payload.title ?? null,
      payload.description ?? null,
      payload.category ?? null,
      payload.date ?? null,
      payload.location ?? null,
      payload.total_seats ?? null,
      nextAvailableSeats,
      payload.price ?? null,
      eventId,
    ]
  );

  return updatedResult.rows[0]!;
};




export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromDB,
    updateEventFromDB
}