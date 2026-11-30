export type BookingStatus = "confirmed" | "cancelled";

export interface ICreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}

export interface IBooking {
  id: number;
  event_id: number;
  user_id: number;
  tickets_booked: number;
  total_price: string | number;
  status: BookingStatus;
  created_at: Date | string;
  updated_at?: Date | string;
}