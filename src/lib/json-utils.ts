export function safeJsonParse(json: string) {
  try {
    return JSON.parse(json);
  } catch (err) {
    return null;
  }
}

export function safeJsonStringify(obj: any) {
  try {
    return JSON.stringify(obj);
  } catch (err) {
    return null;
  }
}
