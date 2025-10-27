"use client";

import { useEffect, useState } from "react";

type DetectedEthereumProvider = {
  info: {
    uuid: string;
    name: string;
    icon: string;
    rdns?: string;
  };
  provider: any;
};

export function useEip6963() {
  const [providers, setProviders] = useState<DetectedEthereumProvider[]>([]);
  const [error, setError] = useState<Error | undefined>(undefined);

  useEffect(() => {
    const onAnnounce = (event: any) => {
      const detected = event.detail as DetectedEthereumProvider;
      setProviders((prev) => {
        const exists = prev.find((p) => p.info.uuid === detected.info.uuid);
        if (exists) return prev;
        return [...prev, detected];
      });
    };

    try {
      window.addEventListener("eip6963:announceProvider", onAnnounce);
      window.dispatchEvent(new Event("eip6963:requestProvider"));
    } catch (e: any) {
      setError(e);
    }

    return () => {
      try {
        window.removeEventListener("eip6963:announceProvider", onAnnounce);
      } catch {}
    };
  }, []);

  return { providers, error };
}


