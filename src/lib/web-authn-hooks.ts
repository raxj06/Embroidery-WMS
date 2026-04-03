import { useState, useCallback } from "react";

export function useWebAuthn() {
  const [loading, setLoading] = useState(false);

  const create = useCallback(async (options: CredentialCreationOptions) => {
    if (!("credentials" in navigator)) return;
    try {
      setLoading(true);
      return await navigator.credentials.create(options);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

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

  return { loading, create, get };
}
