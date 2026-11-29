import { pool } from "../../db";
import type { ICreateEventPayload, IEvent } from "./event.interface";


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
    
    return result.rows[0];

};

export const eventService = {
    createEventIntoDB,
}