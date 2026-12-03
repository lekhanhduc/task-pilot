/**
 * Strip DOM attributes injected by browser extensions (e.g. bis_skin_checked,
 * bis_register, __processed_*) right before React hydrates the SSR tree.
 */
if (typeof document !== "undefined") {
  const stripExtensionAttributes = () => {
    const attrs = ["bis_skin_checked", "bis_register"];
    for (const attr of attrs) {
      document.querySelectorAll(`[${attr}]`).forEach((el) => {
        el.removeAttribute(attr);
      });
    }

    if (document.body) {
      for (const attr of Array.from(document.body.attributes)) {
        if (attr.name.startsWith("__processed_")) {
          document.body.removeAttribute(attr.name);
        }
      }
    }
  };

  stripExtensionAttributes();
}
