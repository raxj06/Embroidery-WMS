export function getBrowserName() {
  const userAgent = navigator.userAgent;
  if (userAgent.indexOf("Chrome") > -1) return "Chrome";
  if (userAgent.indexOf("Safari") > -1) return "Safari";
  if (userAgent.indexOf("Firefox") > -1) return "Firefox";
  if (userAgent.indexOf("MSIE") > -1 || !!(document as any).documentMode) return "IE";
  return "Unknown";
}

export function getLanguage() {
  return navigator.language || (navigator as any).userLanguage;
}
