import "./loves"
import {syncReadingReminder,dismissReadingReminder} from "./reading-memory"
import {readingSessionKey} from '../../shared/reading-session.mjs'
import {postShare} from '../../shared/post-share.mjs'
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
function refreshReaderState(){syncSaved();syncReadingReminder()}
refreshReaderState()
window.addEventListener('pageshow',event=>{if(event.persisted)refreshReaderState()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshReaderState()})
window.addEventListener('storage',event=>{if(event.key===null||event.key==='riz:saved-posts'||event.key===readingSessionKey)refreshReaderState()})
document.querySelector("[data-dismiss-reading]")?.addEventListener("click",dismissReadingReminder)
document.querySelectorAll<HTMLButtonElement>("[data-share-post]").forEach(button => {button.hidden=false;button.title=typeof navigator.share==='function'?'Share this post':'Copy post link';button.setAttribute('aria-label',button.title)})
document.addEventListener("click", async event => {
  const target = event.target instanceof Element ? event.target : null
  document.querySelectorAll<HTMLDetailsElement>(".more-menu[open]").forEach(menu => { if (!menu.contains(target)) menu.open = false })
  const save = target?.closest<HTMLButtonElement>("[data-save-post]")
  if (save) {
    const saved = savedPosts(); const id = save.dataset.savePost!; const exists = saved.includes(id)
    try { localStorage.setItem("riz:saved-posts", JSON.stringify(exists ? saved.filter(value => value !== id) : [...saved,id])); syncSaved(); announce(exists ? "Removed from saved" : "Saved for later") } catch { announce("Saving is unavailable in this browser.") }
  }
  const share = target?.closest<HTMLButtonElement>("[data-share-post]")
  if(share&&!share.disabled){
    const data=postShare(share.dataset.sharePost,share.dataset.shareTitle,location.origin)
    if(!data){announce('This post link is unavailable.');return}
    share.disabled=true
    try{
      if(typeof navigator.share==='function'&&share.dataset.shareFallback!=='true')try{await navigator.share(data);return}catch(error){
        if(error&&typeof error==='object'&&'name'in error&&error.name==='AbortError')return
        share.dataset.shareFallback='true';share.title='Copy post link';share.setAttribute('aria-label',share.title)
      }
      await navigator.clipboard.writeText(data.url);announce('Link copied')
    }catch{announce('Open the post to copy its address.')}
    finally{share.disabled=false}
  }
})
document.addEventListener("keydown", event => { if (event.key === "Escape") document.querySelectorAll<HTMLDetailsElement>(".more-menu[open]").forEach(menu => { menu.open = false; menu.querySelector<HTMLElement>("summary")?.focus() }) })

export {}
