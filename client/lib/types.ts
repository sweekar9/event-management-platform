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
  qrDataUrl?: string;
  createdAt: string;
}

export interface OrganizerOverview {
  totals: {
    events: number;
    published: number;
    ticketsSold: number;
    revenue: number;
    checkedIn: number;
    upcoming: number;
  };
  perEvent: {
    id: string;
    title: string;
    startsAt: string;
    capacity: number;
    ticketsSold: number;
    revenue: number;
    fillRate: number;
  }[];
}

export interface EventStats {
  event: {
    id: string;
    title: string;
    startsAt: string;
    capacity: number;
    ticketsSold: number;
    seatsAvailable: number;
    price: number;
    status: string;
  };
  revenue: number;
  checkedIn: number;
  checkInRate: number;
  bookingsByDay: { date: string; tickets: number }[];
}

export interface AttendeeRow {
  id: string;
  ticketCode: string;
  quantity: number;
  status: Booking["status"];
  checkedInAt?: string | null;
  attendee: { id: string; name: string; email: string } | string;
}
