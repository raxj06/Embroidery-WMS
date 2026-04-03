export async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    return false;
  }
}

export async function readFromClipboard() {
  try {
    return await navigator.clipboard.readText();
  } catch (err) {
    return null;
  }
}
