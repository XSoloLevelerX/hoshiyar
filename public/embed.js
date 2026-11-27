/*! Hoshiyar widget loader. No dependencies.
 * <script src="https://HOST/embed.js" data-language="hi" data-position="bottom-right" async></script>
 * Listens for: window "hoshiyar:check" events with detail { risk, category } (never the transcript). */
(function () {
  var s = document.currentScript;
  if (!s || !s.src) return;
  var origin = new URL(s.src).origin;
  var lang = s.getAttribute("data-language") || "hi";
  var left = (s.getAttribute("data-position") || "bottom-right") === "bottom-left";
  var side = left ? "left" : "right";

  var btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Hoshiyar";
  btn.setAttribute("aria-label", "Open Hoshiyar scam-call check");
  btn.setAttribute("aria-expanded", "false");
  btn.style.cssText =
    "position:fixed;bottom:16px;" + side + ":16px;z-index:2147483646;min-height:56px;padding:0 22px;border:0;border-radius:28px;" +
    "background:#17161c;color:#fff;font:700 18px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer";

  var box = document.createElement("div");
  box.style.cssText =
    "position:fixed;bottom:84px;" + side + ":16px;z-index:2147483647;width:min(400px,calc(100vw - 32px));height:min(640px,calc(100vh - 110px));" +
    "display:none;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.35);background:#fff";
  var frame = document.createElement("iframe");
  frame.title = "Hoshiyar";
  frame.setAttribute("allow", "microphone");
  frame.style.cssText = "width:100%;height:100%;border:0";
  box.appendChild(frame);

  btn.addEventListener("click", function () {
    var open = box.style.display === "none";
    if (open && !frame.src) frame.src = origin + "/embed?language=" + encodeURIComponent(lang);
    box.style.display = open ? "block" : "none";
    btn.setAttribute("aria-expanded", String(open));
  });

  window.addEventListener("message", function (e) {
    var d = e.data;
    if (e.origin !== origin || !d || d.source !== "hoshiyar" || d.type !== "check.completed") return;
    window.dispatchEvent(new CustomEvent("hoshiyar:check", { detail: { risk: d.risk, category: d.category } }));
  });

  document.body.appendChild(box);
  document.body.appendChild(btn);
})();
