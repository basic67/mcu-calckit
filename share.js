"use strict";
/* URL-parameter sharing + one free preset slot (localStorage).
   Share links carry the tool name and input values, e.g.
   index.html?tool=timer&tm-clk=72&tm-psc=71&tm-arr=999
   Unknown parameters are ignored; select values are validated. */
(function () {
  const PRESET_KEY = "mcu-calckit-free-preset";

  function cardInputs(card) {
    return Array.from(card.querySelectorAll("input[id], select[id]"));
  }
  function collect(card) {
    const values = {};
    cardInputs(card).forEach((el) => { values[el.id] = el.value; });
    return values;
  }
  function apply(values) {
    Object.entries(values || {}).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (!el || !/^(INPUT|SELECT)$/.test(el.tagName)) return;
      if (el.tagName === "SELECT" &&
          !Array.from(el.options).some((o) => o.value === String(value))) return;
      el.value = value;
    });
  }
  function shareUrl(tool, card) {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    if (tool) url.searchParams.set("tool", tool);
    Object.entries(collect(card)).forEach(([id, value]) => {
      if (value !== "") url.searchParams.set(id, value);
    });
    return url.toString();
  }
  function flash(btn, text) {
    const old = btn.textContent;
    btn.textContent = text;
    setTimeout(() => { btn.textContent = old; }, 1500);
  }
  function wireShareButtons() {
    document.querySelectorAll(".share").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".card") || document.body;
        const link = shareUrl(btn.dataset.tool || "", card);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link)
            .then(() => flash(btn, "Link copied ✓"))
            .catch(() => { window.prompt("Copy this share link:", link); });
        } else {
          window.prompt("Copy this share link:", link);
        }
      });
    });
  }
  /* Apply ?tool=...&input=value on load. Returns the requested tool. */
  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const values = {};
    params.forEach((value, id) => { if (id !== "tool") values[id] = value; });
    apply(values);
    return params.get("tool") || "";
  }

  /* One free preset slot. Pro removes the limit (unlimited presets +
     project profiles in the offline package). */
  function savePreset(tool, card) {
    const preset = { tool, values: collect(card), savedAt: new Date().toISOString() };
    try { localStorage.setItem(PRESET_KEY, JSON.stringify(preset)); return preset; }
    catch (e) { return null; }
  }
  function loadPreset() {
    try {
      const raw = localStorage.getItem(PRESET_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function clearPreset() {
    try { localStorage.removeItem(PRESET_KEY); } catch (e) { /* ignore */ }
  }

  window.CalcKitShare = {
    collect, apply, shareUrl, wireShareButtons, applyUrlParams,
    savePreset, loadPreset, clearPreset,
  };
})();
