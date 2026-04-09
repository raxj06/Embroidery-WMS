import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { Settings } from "../types";

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      // Settings is a singleton table - fetch the first (and only) row
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      if (data) setSettings(data as Settings);
    } catch (err) {
      console.error("Error fetching settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const refetch = () => {
    setLoading(true);
    fetchSettings();
  };

  return { settings, loading, refetch };
}

