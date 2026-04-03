import { useCollection, createDocument, updateDocument, getDocument } from "./firestore";
import { Settings } from "../types";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useEffect, useState } from "react";

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, "settings", "global"), (doc) => {
      if (doc.exists()) {
        setSettings(doc.data() as Settings);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { settings, loading };
}

export async function updateSettings(settings: Settings) {
  return updateDocument("settings", "global", settings);
}
