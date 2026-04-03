export async function share(data: ShareData) {
  if (navigator.share) {
    try {
      await navigator.share(data);
      return true;
    } catch (err) {
      return false;
    }
  }
  return false;
}

export function canShare() {
  return !!navigator.share;
}
