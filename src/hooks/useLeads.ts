import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, serverTimestamp, where, writeBatch } from "firebase/firestore";
import { auth, db } from "../db/Firebase";
import { useAuth } from "../auth/AuthContext";
import { useIsAdmin } from "../auth/AdminOnly";
import type { Lead, LeadStatus } from "../data/leads";

export function useLeads(): { leads: Lead[]; loading: boolean } {
  const uid = useAuth().user!.uid;
  const isAdmin = useIsAdmin();
  const [state, setState] = useState<{ leads: Lead[]; loading: boolean }>({ leads: [], loading: true });

  useEffect(() => {
    const all = collection(db, "leads");
    return onSnapshot(
      isAdmin ? all : query(all, where("assignedTo", "==", uid)),
      (snap) => setState({ leads: snap.docs.map((d) => ({ ...(d.data() as Lead), id: d.id })), loading: false }),
      (err) => { console.error(err); setState({ leads: [], loading: false }); },
    );
  }, [uid, isAdmin]);

  return state;
}

// null = loading, undefined = not found or not yours
export function useLead(id?: string): Lead | null | undefined {
  const [lead, setLead] = useState<Lead | null | undefined>(null);

  useEffect(() => {
    setLead(null);
    if (!id) return setLead(undefined);
    return onSnapshot(
      doc(db, "leads", id),
      (snap) => setLead(snap.exists() ? { ...(snap.data() as Lead), id: snap.id } : undefined),
      () => setLead(undefined),
    );
  }, [id]);

  return lead;
}

export function saveLead({ id, ...data }: Lead, previous: LeadStatus) {
  const batch = writeBatch(db);
  batch.update(doc(db, "leads", id), data);

  // deals/ is what the goals count; one per won lead
  const deal = doc(db, "deals", id);
  if (data.status === "won" && previous !== "won") {
    batch.set(deal, { uid: data.assignedTo || auth.currentUser!.uid, at: serverTimestamp() });
  } else if (data.status !== "won" && previous === "won") {
    batch.delete(deal);
  }
  return batch.commit();
}

export async function addLeads(leads: Lead[]) {
  // Firestore allows 500 writes per batch
  for (let i = 0; i < leads.length; i += 500) {
    const batch = writeBatch(db);
    for (const { id, ...data } of leads.slice(i, i + 500)) {
      batch.set(doc(db, "leads", id), JSON.parse(JSON.stringify(data))); // drops undefined fields
    }
    await batch.commit();
  }
}