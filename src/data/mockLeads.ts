// Dummy data. Business names are made up. Swap for Firestore later via useLeads().
export type LeadStatus = "new" | "contacted" | "info" | "won" | "lost";

export type Lead = {
  id: string;
  name: string;
  city: string;
  state: string;
  list: string;
  status: LeadStatus;
  phone: string;
  callback?: string; // display text for now; use a Timestamp with Firestore
  contact?: string;
  email?: string;
  notes?: { text: string; at: string }[];
  websiteStatus?: WebsiteStatus;
  category?: string;
  rating?: number;
  reviews?: number;
  address?: string;
  zip?: string;
  assignedTo?: string | null;
};

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  info: "Info requested",
  won: "Won",
  lost: "Lost",
};

export type WebsiteStatus = "none" | "unclear" | "template" | "unchecked" | "has";

export const WEBSITE_LABEL: Record<WebsiteStatus, string> = {
  none: "None found",
  unclear: "Unclear - confirm on call",
  template: "Template site only",
  unchecked: "Not checked yet",
  has: "Has website",
};

export const mockLeads: Lead[] = [
  { id: "l1", name: "Sunline Mobile Detailing", city: "San Jose", state: "CA", list: "Mobile Detailers", status: "new", phone: "(555) 010-0101", contact: "Marcus", email: "marcus@example.com", notes: [] },
  { id: "l2", name: "Redwood Auto Care", city: "Fresno", state: "CA", list: "Auto Repair", status: "new", phone: "(555) 010-0102", contact: "Dana", email: "dana@example.com", notes: [] },
  { id: "l3", name: "Bayfront Tint & Wrap", city: "Oakland", state: "CA", list: "Tint Shops", status: "contacted", phone: "(555) 010-0103", callback: "Today, 3:30 PM", contact: "Priya", email: "priya@example.com", notes: [{ text: "Owner busy mid-job. Asked me to call back this afternoon.", at: "Dec 7" }] },
  { id: "l4", name: "Golden State Car Wash", city: "Sacramento", state: "CA", list: "Car Washes", status: "contacted", phone: "(555) 010-0104", callback: "Tomorrow, 10:00 AM", contact: "Luis", email: "luis@example.com", notes: [{ text: "Interested in a quote. Wants to talk after the lunch rush.", at: "Dec 7" }] },
  { id: "l5", name: "Pacific Coast Detail Co.", city: "Long Beach", state: "CA", list: "Mobile Detailers", status: "info", phone: "(555) 010-0105", contact: "Tom", email: "tom@example.com", notes: [{ text: "Asked for info by email. Sent the 5-page site overview.", at: "Dec 6" }, { text: "First call, left a voicemail.", at: "Dec 5" }] },
  { id: "l6", name: "Valley Shine Auto Spa", city: "Modesto", state: "CA", list: "Mobile Detailers", status: "won", phone: "(555) 010-0106", contact: "Ana", email: "ana@example.com", notes: [{ text: "Signed up for the standard 5-page site.", at: "Dec 4" }] },
  { id: "l7", name: "Ironwood Auto Repair", city: "Bakersfield", state: "CA", list: "Auto Repair", status: "lost", phone: "(555) 010-0107", contact: "Jerome", email: "jerome@example.com", notes: [{ text: "Not interested. Already has a web guy.", at: "Dec 3" }] },
  { id: "l8", name: "Mission Hills Collision", city: "San Diego", state: "CA", list: "Body Shops", status: "new", phone: "(555) 010-0108", contact: "Kelly", email: "kelly@example.com", notes: [] },
  { id: "l9", name: "Harbor Mobile Wash", city: "Santa Cruz", state: "CA", list: "Mobile Detailers", status: "contacted", phone: "(555) 010-0109", callback: "Today, 5:00 PM", contact: "Sam", email: "sam@example.com", notes: [{ text: "Picked up and asked me to call back at 5.", at: "Dec 8" }] },
  { id: "l10", name: "Summit Snow Removal", city: "Concord", state: "NH", list: "Snow Removal", status: "info", phone: "(555) 010-0110", contact: "Rick", email: "rick@example.com", notes: [{ text: "Wants details on pricing.", at: "Dec 6" }] },
];