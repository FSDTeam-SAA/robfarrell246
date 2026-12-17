const IMAGE_WAIT_MS = 8000;

/** Opens the browser's print window (Save as PDF) once the report's pictures have loaded. */
export async function printReport(name: string) {
  const images = [...document.querySelectorAll<HTMLImageElement>("[id^='report-page-'] img")];
  images.forEach((image) => {
    image.loading = "eager"; // pages hidden in Page View would never load otherwise
  });
  const loaded = Promise.all(images.map((image) => image.decode().catch(() => undefined)));
  await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, IMAGE_WAIT_MS))]);

  // Browsers use the page title as the PDF file name.
  const title = document.title;
  document.title = `${name} - Feasibility Report`.replace(/[\\/:*?"<>|]/g, "-");
  window.print();
  document.title = title;
}
