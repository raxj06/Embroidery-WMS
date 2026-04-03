import { useEffect } from "react";

export function useFavicon(url: string) {
  useEffect(() => {
    const link = document.querySelector("link[rel*='icon']") || document.createElement("link");
    (link as any).type = "image/x-icon";
    (link as any).rel = "shortcut icon";
    (link as any).href = url;
    document.getElementsByTagName("head")[0].appendChild(link);
  }, [url]);
}
