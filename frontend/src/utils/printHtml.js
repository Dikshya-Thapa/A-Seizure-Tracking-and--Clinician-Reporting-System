// Prints a DOM element in a hidden iframe, so the app shell is not part of the printout.
export function printElement(el, title) {
  const styles = [...document.querySelectorAll('link[rel="stylesheet"], style')].map((n) => n.outerHTML).join("");
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  iframe.onload = () => {
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => iframe.remove(), 2000);
    }, 400);
  };
  iframe.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><title>${title.replace(/[<>&]/g, "")}</title>${styles}
    <style>body{margin:0;padding:24px;background:#fff}@page{margin:14mm}.no-print{display:none!important}table{page-break-inside:auto}tr{page-break-inside:avoid}</style>
    </head><body class="ui">${el.outerHTML}</body></html>`;
  document.body.appendChild(iframe);
}