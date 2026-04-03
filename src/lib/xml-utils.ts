export function parseXml(xml: string) {
  return new DOMParser().parseFromString(xml, "text/xml");
}

export function stringifyXml(doc: Document) {
  return new XMLSerializer().serializeToString(doc);
}
