import "./loves"
import {syncReadingReminder,dismissReadingReminder} from "./reading-memory"
const toast = document.querySelector<HTMLElement>("[data-toast]")
let toastTimeout: ReturnType<typeof setTimeout>
function announce(message: string) { if (!toast) return; toast.textContent = message; toast.hidden = false; clearTimeout(toastTimeout); toastTimeout = setTimeout(() => { toast.hidden = true }, 2800) }
function savedPosts(): string[] { try { const values: unknown = JSON.parse(localStorage.getItem("riz:saved-posts") || "[]"); return Array.isArray(values) ? values.filter((value): value is string => typeof value === "string") : [] } catch { return [] } }
function syncSaved() {
  const saved = savedPosts()
  document.querySelectorAll<HTMLButtonElement>("[data-save-post]").forEach(button => { button.hidden = false; const active = saved.includes(button.dataset.savePost!); button.setAttribute("aria-pressed", String(active)); button.title = active ? "Remove from saved" : "Save for later";button.setAttribute("aria-label",button.title);const label=button.querySelector<HTMLElement>("[data-save-label]");if(label)label.textContent=active?"Saved":"Save" })
  const list = document.querySelector<HTMLElement>("[data-saved-list]")
  if (list) {
    let count = 0
    list.querySelectorAll<HTMLElement>("[data-post-id]").forEach(post => { post.hidden = !saved.includes(post.dataset.postId!); if (!post.hidden) count++ })
    document.querySelector<HTMLElement>("[data-saved-empty]")!.hidden = count > 0
    const countLabel=document.querySelector<HTMLElement>("[data-saved-count]")!; countLabel.textContent=(countLabel.dataset.savedTemplate??"{count} saved {entries}").replaceAll("{count}",String(count)).replaceAll("{entries}",count===1?"entry":"entries")
  }
}
document.addEventListener("riz:notify", event => { if (event instanceof CustomEvent && typeof event.detail === "string") announce(event.detail) })
syncSaved()
syncReadingReminder()
window.addEventListener("storage",syncReadingReminder)
document.querySelector("[data-dismiss-reading]")?.addEventListener("click",dismissReadingReminder)
window.addEventListener("storage", syncSaved)
document.querySelectorAll<HTMLElement>("[data-share-post]").forEach(button => { button.hidden = false })
document.addEventListener("click", async event => {
  const target = event.target instanceof Element ? event.target : null
  const save = target?.closest<HTMLButtonElement>("[data-save-post]")
  if (save) {
    const saved = savedPosts(); const id = save.dataset.savePost!; const exists = saved.includes(id)
    try { localStorage.setItem("riz:saved-posts", JSON.stringify(exists ? saved.filter(value => value !== id) : [...saved,id])); syncSaved(); announce(exists ? "Removed from saved" : "Saved for later") } catch { announce("Saving is unavailable in this browser.") }
  }
  const share = target?.closest<HTMLButtonElement>("[data-share-post]")
  if (share) { try { await navigator.clipboard.writeText(new URL(share.dataset.sharePost!,location.origin).href); announce("Link copied") } catch { announce("Copy the link from your address bar.") } }
  document.querySelectorAll<HTMLDetailsElement>(".more-menu[open]").forEach(menu => { if (!menu.contains(target)) menu.open = false })
})
document.addEventListener("keydown", event => { if (event.key === "Escape") document.querySelectorAll<HTMLDetailsElement>(".more-menu[open]").forEach(menu => { menu.open = false; menu.querySelector<HTMLElement>("summary")?.focus() }) })

export {}
