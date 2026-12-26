import fs from "node:fs";
const files = ["desktop-poet-pushkin", "desktop-home"];
for (const f of files) {
  const l = JSON.parse(fs.readFileSync(`/tmp/lh/out/${f}.json`, "utf8"));
  const a = l.audits;
  console.log("=====", f);
  const bt = a["bootup-time"]?.details?.items || [];
  console.log("bootup top:", bt.slice(0, 6).map((i) => `${(i.url || "").split("/").pop().slice(0, 40)} total=${Math.round(i.total)}ms script=${Math.round(i.scripting)}ms`).join(" | "));
  const mt = a["mainthread-work-breakdown"]?.details?.items || [];
  console.log("mainthread:", mt.slice(0, 6).map((i) => `${i.groupLabel}=${Math.round(i.duration)}ms`).join(" | "));
  const lcp = a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0];
  console.log("LCP element:", lcp ? (lcp.node?.snippet || "").slice(0, 160) : null);
  const rs = a["uses-responsive-images"];
  console.log("responsive-images:", rs?.score, rs?.displayValue || "", (rs?.details?.items || []).slice(0, 3).map((i) => `${(i.url || "").split("/").pop().slice(0, 40)} ${Math.round((i.wastedBytes || 0) / 1024)}KB`).join(" | "));
  const uj = a["unused-javascript"];
  console.log("unused-js:", uj?.score, uj?.displayValue || "");
  const tw = a["total-byte-weight"];
  console.log("total bytes:", tw?.displayValue, "| requests:", a["network-requests"]?.details?.items?.length);
  const big = (a["network-requests"]?.details?.items || []).sort((x, y) => (y.transferSize || 0) - (x.transferSize || 0)).slice(0, 5);
  console.log("biggest:", big.map((i) => `${(i.url || "").split("/").pop().slice(0, 45)} ${Math.round((i.transferSize || 0) / 1024)}KB`).join(" | "));
}
