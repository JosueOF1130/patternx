import { useSyncExternalStore } from "react";
import type { Lead } from "./mockLeads";

// In-memory store so imported leads survive navigation (they reset on refresh).
// TODO(firestore): replace addImportedLeads with a batched write to the "leads" collection.
let imported: Lead[] = [];
const listeners = new Set<() => void>();

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function addImportedLeads(next: Lead[]) {
  imported = [...next, ...imported];
  listeners.forEach((fn) => fn());
}

export function useImportedLeads(): Lead[] {
  return useSyncExternalStore(subscribe, () => imported);
}