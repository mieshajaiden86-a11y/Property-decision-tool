(function () {
  var script = document.currentScript;
  if (!script) return;
  var targetId = script.dataset.target || "property-decision-tool";
  var target = document.getElementById(targetId);
  if (!target) return;
  var propertyId = script.dataset.property || "";
  var brand = script.dataset.brand || "";
  var accent = script.dataset.accent || "";
  var source = new URL(script.src);
  var frameUrl = new URL("/", source.origin);
  frameUrl.searchParams.set("embed", "1");
  // An embed is a calculator-only visitor view. A property ID is intentionally
  // not used until server-side access controls and signed sharing are in place.
  if (propertyId) frameUrl.searchParams.set("property", propertyId);
  if (brand) frameUrl.searchParams.set("brand", brand);
  if (accent) frameUrl.searchParams.set("accent", accent);
  var frame = document.createElement("iframe");
  frame.src = frameUrl.toString();
  frame.title = "Property decision tool";
  frame.loading = "lazy";
  frame.style.width = "100%";
  frame.style.minHeight = "820px";
  frame.style.border = "0";
  frame.style.borderRadius = "10px";
  frame.setAttribute("allow", "geolocation");
  target.replaceChildren(frame);
})();
