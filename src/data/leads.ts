export type LeadStatus = "new" | "contacted" | "info" | "won" | "lost" | "noanswer";
export type WebsiteStatus = "none" | "unclear" | "template" | "unchecked" | "has";

export type Lead = {
  id: string;
  name: string;
  city: string;
  state: string;
  list: string;
  status: LeadStatus;
  phone: string;
  callback?: string; // ISO date string, "" when cleared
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
  new: "New", contacted: "Contacted", info: "Info requested", won: "Won", lost: "Lost", noanswer: "No answer",
};

export const WEBSITE_LABEL: Record<WebsiteStatus, string> = {
  none: "None found", unclear: "Unclear - confirm on call", template: "Template site only",
  unchecked: "Not checked yet", has: "Has website",
};

export const formatCallback = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });