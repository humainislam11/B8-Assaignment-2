export type EventCategory = "tech" | "music" | "business" | "sports" | "other";

export interface IEvent {
  id: number;
  title: string;
  description: string;
  category: EventCategory | string;
  date: Date | string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: number;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}


export interface ICreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export type IUpdateEventPayload = Partial<ICreateEventPayload>;