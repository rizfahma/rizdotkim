import {trackReading} from "./reading-memory"
const body = document.querySelector<HTMLElement>(".article-body")
const copy = document.querySelector<HTMLButtonElement>("[data-copy-link]")
if (copy) {
  copy.hidden = false
  copy.addEventListener("click", async () => {
    const status = document.querySelector<HTMLElement>(".copy-status")!
    try { await navigator.clipboard.writeText(new URL(location.pathname, location.origin).href); status.textContent = "Link copied." }
    catch { status.textContent = "Copy the address from your browser." }
  })
}
if (body) {
  const remember=trackReading(body)
  const progress = document.querySelector<HTMLProgressElement>(".reading-progress")
  let scheduled = false
  function updateProgress() {
    if (!progress) return
    const rect = body!.getBoundingClientRect()
    const distance = Math.max(1, rect.height - window.innerHeight)
    progress.value = Math.max(0, Math.min(100, -rect.top / distance * 100))
    remember(progress.value/100)
    scheduled = false
  }
  window.addEventListener("scroll", () => { if (!scheduled) { scheduled = true; requestAnimationFrame(updateProgress) } }, { passive: true })
  window.addEventListener("resize", updateProgress)
  updateProgress()
}

export {}
