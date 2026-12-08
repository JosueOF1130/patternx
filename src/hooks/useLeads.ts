import { mockLeads, type Lead } from "../data/mockLeads";

// TODO(firestore): replace with onSnapshot on the leads collection.
// Keep returning { leads, loading } so the views don't change.
export function useLeads(): { leads: Lead[]; loading: boolean } {
  return { leads: mockLeads, loading: false };
}

// TODO(firestore): replace with onSnapshot on a single lead doc.
export function useLead(id?: string): Lead | undefined {
  return mockLeads.find((l) => l.id === id);
}