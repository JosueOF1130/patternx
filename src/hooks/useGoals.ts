import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, Timestamp, where } from "firebase/firestore";
import { db } from "../db/Firebase";
import { useAuth } from "../auth/AuthContext";

function weekStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // back to Monday
  return d;
}

export function useGoals() {
  const uid = useAuth().user!.uid;
  const [targets, setTargets] = useState({ team: 10, personal: 1 });
  const [closers, setClosers] = useState<string[]>([]); // one uid per deal this week

  useEffect(
    () =>
      onSnapshot(doc(db, "settings", "goals"), (snap) => {
        const data = snap.data();
        setTargets({ team: data?.teamTarget ?? 10, personal: data?.personalTarget ?? 1 });
      }),
    [],
  );

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "deals"), where("at", ">=", Timestamp.fromDate(weekStart()))),
        (snap) => setClosers(snap.docs.map((d) => d.data().uid)),
      ),
    [],
  );

  return {
    team: { target: targets.team, closed: closers.length },
    personal: { target: targets.personal, closed: closers.filter((id) => id === uid).length },
  };
}