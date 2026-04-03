export function createSvgElement(tag: string) {
  return document.createElementNS("http://www.w3.org/2000/svg", tag);
}

export function setSvgAttribute(element: SVGElement, name: string, value: string) {
  element.setAttribute(name, value);
}

export function getSvgAttribute(element: SVGElement, name: string) {
  return element.getAttribute(name);
}
