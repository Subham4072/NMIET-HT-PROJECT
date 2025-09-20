import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";

export interface SoldierVitals {
  id: string;
  name: string;
  heartRate: number;
  temperature: number;
  oxygenSaturation: number;
  status: "normal" | "warning" | "critical";
  lastUpdate: string;
}

export function useSensorData() {
  const [data, setData] = useState<SoldierVitals[]>([]);

  useEffect(() => {
    const colRef = collection(db, "sensor-data");

    const unsubscribe = onSnapshot(colRef, (snapshot) => {
      const docs: SoldierVitals[] = snapshot.docs.map((doc) => {
        const raw = doc.data();

        return {
          id: doc.id,
          name: raw.name || doc.id, // fallback
          heartRate: raw["heart-rate"] || 0,
          temperature: raw["temperature"] || 98.6,
          oxygenSaturation: raw["sp2"] || 95,
          status: raw.status || "normal",
          lastUpdate: new Date().toLocaleTimeString(),
        };
      });

      setData(docs);
    });

    return () => unsubscribe();
  }, []);

  return data;
}
