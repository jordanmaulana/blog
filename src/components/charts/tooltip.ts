// One shared tooltip for every chart on the page. Marks opt in with
// `data-chart-value` (the number, shown first) and `data-chart-label`.
// Event delegation keeps this to a single set of listeners no matter how
// many charts a post includes.

declare global {
  interface Window {
    __chartTooltips?: boolean;
  }
}

export function initChartTooltips() {
  if (window.__chartTooltips) return;
  window.__chartTooltips = true;

  const tip = document.createElement("div");
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  Object.assign(tip.style, {
    position: "fixed",
    zIndex: "60",
    pointerEvents: "none",
    display: "grid",
    gap: "2px",
    maxWidth: "16rem",
    padding: "6px 10px",
    borderRadius: "8px",
    background: "var(--color-fg)",
    color: "var(--color-bg)",
    fontSize: "12px",
    lineHeight: "1.35",
  });
  document.body.appendChild(tip);

  const markOf = (target: EventTarget | null) =>
    target instanceof Element ? target.closest<HTMLElement>("[data-chart-value]") : null;

  const place = (x: number, y: number) => {
    const r = tip.getBoundingClientRect();
    let left = x + 14;
    let top = y - r.height - 12;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
    if (left < 8) left = 8;
    if (top < 8) top = y + 18;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  };

  const show = (mark: HTMLElement, x: number, y: number) => {
    tip.textContent = "";
    const value = document.createElement("strong");
    value.style.fontSize = "14px";
    value.textContent = mark.dataset.chartValue ?? "";
    const label = document.createElement("span");
    label.textContent = mark.dataset.chartLabel ?? "";
    tip.append(value, label);
    tip.hidden = false;
    place(x, y);
  };

  const hide = () => {
    tip.hidden = true;
  };

  document.addEventListener("pointerover", (e) => {
    const mark = markOf(e.target);
    if (mark) show(mark, e.clientX, e.clientY);
  });
  document.addEventListener("pointermove", (e) => {
    if (!tip.hidden && markOf(e.target)) place(e.clientX, e.clientY);
  });
  document.addEventListener("pointerout", (e) => {
    if (markOf(e.target) && !markOf(e.relatedTarget)) hide();
  });
  document.addEventListener("focusin", (e) => {
    const mark = markOf(e.target);
    if (!mark) return;
    const r = mark.getBoundingClientRect();
    show(mark, r.left + r.width / 2, r.top);
  });
  document.addEventListener("focusout", (e) => {
    if (markOf(e.target)) hide();
  });
  window.addEventListener("scroll", hide, { passive: true });
}
