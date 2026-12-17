/** Saves a file from another host; opens it in a new tab when that host blocks reading it. */
export async function downloadFile(url: string, name: string) {
  let href: string;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error();
    href = URL.createObjectURL(await response.blob());
  } catch {
    window.open(url, "_blank", "noopener");
    return;
  }
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
}
