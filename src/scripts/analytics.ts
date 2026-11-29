// Analytics never participates in the critical rendering path.
function startAnalytics() {
  if (location.hostname !== "riz.kim" || navigator.doNotTrack === "1") return
  const scripts = [
    { src: "https://stats.mumentum.net/script.js", key: "websiteId", value: "251195de-bf56-48f3-acc7-2e750a6ba057" },
    { src: "https://stats-collect.prugress.com/t.js", key: "site", value: "pb_live_awhf2twukvnf5h57eg6rmel8" },
  ]
  for (const item of scripts) {
    const script = document.createElement("script")
    script.src = item.src
    script.async = true
    script.dataset[item.key] = item.value
    script.referrerPolicy = "strict-origin-when-cross-origin"
    document.head.append(script)
  }
}
window.addEventListener("load", () => {
  window.setTimeout(() => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(startAnalytics, { timeout: 3000 })
    else startAnalytics()
  }, 4000)
}, { once: true })

export {}
