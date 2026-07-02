export type Role = "admin" | "organizer" | "attendee";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  venue: string;
  startsAt: string;
  capacity: number;
  ticketsSold: number;
  seatsAvailable: number;
  price: number;
  organizer: { id: string; name: string } | string;
  status: "draft" | "published" | "cancelled";
  createdAt?: string;
}

export interface Booking {
  id: string;
  event: Event | string;
  attendee: User | string;
  ticketCode: string;
  quantity: number;
  status: "confirmed" | "checked_in" | "cancelled";
  checkedInAt?: string | null;
  createdAt: string;
}
