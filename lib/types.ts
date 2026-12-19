export type Stage =
  | "scheduled"
  | "booked"
  | "checked_in"
  | "awaiting_lift"
  | "on_lift"
  | "ready_for_tuning"
  | "ready_for_delivery"
  | "storage"
  | "delivered"
  | "cancelled";

export type Division = "performance" | "race";

export type Role =
  | "owner"
  | "management"
  | "sales"
  | "service_advisor"
  | "technician"
  | "tuner"
  | "parts"
  | "media"
  | "utility"
  | "bookkeeper"
  | "fabrication"
  | "race"
  | "customer";

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: Role;
  board?: string; // name shown on the shop board / forecast
  active: boolean;
  askVrQuestions: number;
  askVrSearches: number;
  payRate: number; // $ per flag hour
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  leadSource: string;
  heardAbout: string;
  hasGarage: boolean;
  lastActiveMinutesAgo: number | null;
  lastActivity: "Visited garage" | "Sent a message" | "Signed a document" | "Left feedback";
  notes: Note[];
  removed?: boolean;
}

export interface Note {
  id: string;
  author: string;
  body: string;
  at: string; // ISO
}

export interface Job {
  id: string;
  invoice: string;
  customerId: string;
  year?: string;
  color?: string;
  car: string;
  scope: string;
  stage: Stage;
  division: Division;
  tech?: string;
  buildDate?: string; // yyyy-mm-dd
  tags: string[];
  statusNote: string;
  location: string;
  needsInfo: boolean;
  billedHours: number | null;
  clockedHours: number;
  formSigned: number;
  progressPhotos: number;
  proPhotos: number;
  dynoGraphs: number;
  deliveredOn?: string;
  postedOn?: string;
  postedBy?: string;
  didntShoot?: boolean;
  returning?: boolean;
  forecastDays?: string[]; // M T W R F
  notes: Note[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  month: string;
  whenText: string;
  location: string;
  startsOn?: string;
  endsOn?: string;
  closed: boolean;
}

export type LeadStage =
  | "new_lead"
  | "initial_contact"
  | "in_process"
  | "quote_sent"
  | "deposit"
  | "won"
  | "dead";

export interface Lead {
  id: string;
  name: string;
  car: string;
  source: string;
  owner: string;
  ageDays: number;
  stage: LeadStage;
  phone: string;
  email: string;
  tags: string[];
  deadReason?: string;
  inQuickBooks: boolean;
}

export interface Task {
  id: string;
  title: string;
  owners: string[];
  due?: string;
  from: string;
  done: boolean;
  doneBy?: string;
}

export interface PartsRequest {
  id: string;
  jobId: string;
  part: string;
  partNumber: string;
  status: "requested" | "ordered" | "backordered" | "arrived" | "cancelled";
  requestedBy: string;
  requestedOn: string;
  reason: string;
  vendor: string;
  purchasingNote: string;
}

export interface BoxPart {
  id: string;
  jobId: string;
  name: string;
  description: string;
  qty: number;
  vendor?: string;
  cost: number;
  status: "order" | "on_order" | "arrived" | "shelf" | "not_needed";
  note?: string;
}

export interface Post {
  id: string;
  author: string;
  shop: boolean;
  body: string;
  at: string;
  likes: number;
  liked: boolean;
  comments: { id: string; author: string; body: string; at: string }[];
}

export interface MeetingNote {
  id: string;
  kind: string;
  area: string;
  urgency: string;
  body: string;
  from: string;
  at: string;
}

export interface Thread {
  id: string;
  customerId: string;
  channel: "garage" | "text";
  unread: number;
  messages: { id: string; fromShop: boolean; author: string; body: string; at: string }[];
}

export interface TimeEntry {
  id: string;
  staff: string;
  jobId?: string;
  bucket?: string; // e.g. "VR Race", "MISC Projects"
  hours: number;
  day: string; // yyyy-mm-dd
  reason?: string;
  open?: boolean;
}

export interface Bill {
  id: string;
  po: string;
  vendor: string;
  total: number | null;
}

export interface DB {
  staff: Staff[];
  customers: Customer[];
  jobs: Job[];
  events: CalendarEvent[];
  leads: Lead[];
  tasks: Task[];
  partsRequests: PartsRequest[];
  boxParts: BoxPart[];
  posts: Post[];
  meetingNotes: MeetingNote[];
  threads: Thread[];
  time: TimeEntry[];
  openPOs: Bill[];
  quickbooks: { connected: boolean; mode: "sandbox"; lastSync: string; openBalance: number; unpaidCount: number };
}
