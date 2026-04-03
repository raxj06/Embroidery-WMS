export function printElement(id: string) {
  const element = document.getElementById(id);
  if (element) {
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(element.innerHTML);
      win.document.close();
      win.print();
      win.close();
    }
  }
}

export function printWindow() {
  window.print();
}
