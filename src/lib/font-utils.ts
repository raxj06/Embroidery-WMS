export async function loadFont(name: string, url: string) {
  const font = new FontFace(name, `url(${url})`);
  const loadedFont = await font.load();
  document.fonts.add(loadedFont);
  return loadedFont;
}

export function isFontLoaded(name: string) {
  return document.fonts.check(`1em ${name}`);
}
