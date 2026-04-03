import { useState, useCallback } from "react";

export function useCredentialManagement() {
  const [loading, setLoading] = useState(false);

  const get = useCallback(async (options: CredentialRequestOptions) => {
    if (!("credentials" in navigator)) return;
    try {
      setLoading(true);
      return await navigator.credentials.get(options);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const store = useCallback(async (credential: Credential) => {
    if (!("credentials" in navigator)) return;
    try {
      setLoading(true);
      return await navigator.credentials.store(credential);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, get, store };
}
