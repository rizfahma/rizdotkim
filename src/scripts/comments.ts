export {}
interface PublicComment { id:string; name:string; body:string; created_at:number; parent_id:string|null; reply_to:string|null; is_author?:number }
interface CommentPage { enabled?:boolean; sitekey?:string; comments?:PublicComment[]; count?:number; nextCursor?:number|null; error?:string }
interface TurnstileAPI { render(container: HTMLElement, options: Record<string,unknown>):string; reset(widget:string):void }
declare global { interface Window { turnstile?: TurnstileAPI } }
const section = document.querySelector<HTMLElement>('[data-comments]')
if (section) {
  const root = section
  const status = root.querySelector<HTMLElement>('[data-comments-status]')!
  const form = root.querySelector<HTMLFormElement>('[data-comment-form]')!
  const list = root.querySelector<HTMLOListElement>('[data-comment-list]')!
  const retry = root.querySelector<HTMLButtonElement>('[data-comments-retry]')!
  const more = root.querySelector<HTMLButtonElement>('[data-comments-more]')!
  const submitStatus = root.querySelector<HTMLElement>('[data-submit-status]')!
  const text = form.querySelector<HTMLTextAreaElement>('[name=text]')!
  const reply = form.querySelector<HTMLElement>('[data-reply-context]')!
  const post = root.dataset.post!
  let nextCursor: number|null = null
  let sitekey = ''
  let token = ''
  let widget: string|undefined
  let widgetPromise: Promise<void>|null = null
  let parentId: string|null = null
  let loaded = false
  function submissionMessage(message: string, error = false) { submitStatus.textContent = message; submitStatus.dataset.error = String(error) }
  function clearReply() { parentId = null; reply.hidden = true }
  form.querySelector('[data-cancel-reply]')!.addEventListener('click', clearReply)
  text.addEventListener('input', () => { form.querySelector<HTMLElement>('[data-comment-characters]')!.textContent = `${text.value.length.toLocaleString()} / 2,000` })
  function renderComment(comment: PublicComment) {
    const item = document.createElement('li')
    const byline = document.createElement('div'); byline.className = 'comment-author'
    const author = document.createElement('strong'); author.textContent = comment.name
    const time = document.createElement('time'); time.dateTime = new Date(comment.created_at).toISOString(); time.textContent = new Intl.DateTimeFormat('en',{dateStyle:'medium',timeStyle:'short'}).format(comment.created_at)
    byline.append(author);if(comment.is_author===1){const owner=document.createElement('span');owner.className='comment-owner';owner.textContent='Author';byline.append(owner)}byline.append(time); item.append(byline)
    if (comment.reply_to) { const target = document.createElement('p'); target.className = 'comment-parent'; target.textContent = `Replying to ${comment.reply_to}`; item.append(target) }
    const body = document.createElement('p'); body.className = 'comment-text'; body.textContent = comment.body; item.append(body)
    const button = document.createElement('button'); button.type = 'button'; button.className = 'comment-reply'; button.textContent = 'Reply'; const glyph = document.createElementNS('http://www.w3.org/2000/svg','svg'); glyph.setAttribute('class','icon'); glyph.setAttribute('aria-hidden','true'); const mark=document.createElementNS(glyph.namespaceURI,'use');mark.setAttribute('href','/icons.svg#reply');glyph.append(mark);button.prepend(glyph)
    button.addEventListener('click', () => { parentId = comment.id; reply.querySelector<HTMLElement>('[data-reply-label]')!.textContent = `Replying to ${comment.name}`; reply.hidden = false; form.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); text.focus({preventScroll:true}) })
    item.append(button); list.append(item)
  }
  async function load(append = false) {
    retry.hidden = true; more.disabled = true; status.textContent = append ? 'Loading more comments…' : 'Loading comments…'
    try {
      const response = await fetch(`/api/comments?post=${encodeURIComponent(post)}${append && nextCursor ? `&after=${nextCursor}` : ''}`,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)})
      const data = await response.json() as CommentPage
      if (!response.ok || !data.enabled) throw new Error(data.error || 'Comments could not be loaded. Please try again.')
      sitekey = data.sitekey || ''; nextCursor = data.nextCursor ?? null
      if (!append) list.replaceChildren()
      for (const comment of data.comments || []) renderComment(comment)
      status.textContent = data.count ? `${data.count} ${data.count === 1 ? 'comment' : 'comments'}` : 'No comments yet. Start the conversation.'
      form.hidden = false; more.hidden = nextCursor === null; loaded = true
    } catch (error) { status.textContent = error instanceof Error && error.name === 'Error' ? error.message : 'Comments could not be loaded. Please try again.'; retry.hidden = false }
    finally { more.disabled = false }
  }
  retry.addEventListener('click', () => { void load() })
  more.addEventListener('click', () => { void load(true) })
  async function prepareWidget() {
    if (widget !== undefined || !sitekey) return
    if (widgetPromise) return widgetPromise
    widgetPromise = (async () => {
      if (!window.turnstile) await new Promise<void>((resolve,reject) => {
        submissionMessage('Loading the security check…')
        const script = document.createElement('script')
        const timeout = setTimeout(() => { script.remove(); reject(new Error('Spam protection is taking too long. Please try again.')) },10000)
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; script.async = true
        script.onload = () => { clearTimeout(timeout); resolve() }
        script.onerror = () => { clearTimeout(timeout); script.remove(); reject(new Error('Spam protection could not load. Please check your connection and try again.')) }
        document.head.append(script)
      })
      if (!window.turnstile) throw new Error('Spam protection could not load. Please try again.')
      submissionMessage('')
      widget = window.turnstile.render(form.querySelector<HTMLElement>('[data-turnstile]')!, {sitekey,action:'blog_comment',theme:'light',size:'flexible',callback:(value:string)=>{token=value;if(submitStatus.dataset.error==='true'||submitStatus.textContent==='Loading the security check…')submissionMessage('')},'expired-callback':()=>{token='';submissionMessage('The security check expired. Please try again.',true);if(widget)window.turnstile?.reset(widget)},'error-callback':()=>{token='';submissionMessage('The security check could not complete. Please try again.',true)}})
    })().catch(error => { widgetPromise = null; submissionMessage(error instanceof Error ? error.message : 'Spam protection could not load.',true) })
    return widgetPromise
  }
  form.addEventListener('focusin', () => { void prepareWidget() })
  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (!form.reportValidity()) return
    await prepareWidget()
    if (!token) { submissionMessage('Please complete the security check below your comment.',true); return }
    const button = form.querySelector<HTMLButtonElement>('[type=submit]')!
    button.disabled = true; button.textContent = 'Posting…'; submissionMessage('')
    const values = new FormData(form)
    try {
      const response = await fetch('/api/comments',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({post,name:values.get('name'),email:values.get('email'),newsletterOptIn:values.get('newsletter')==='yes',text:values.get('text'),website:values.get('website'),parentId,token}),signal:AbortSignal.timeout(18000)})
      const data = await response.json() as {success?:boolean;message?:string;error?:string}
      if (!response.ok || !data.success) throw new Error(data.error || 'Your comment could not be saved. Please try again.')
      form.reset(); clearReply(); form.querySelector<HTMLElement>('[data-comment-characters]')!.textContent = '0 / 2,000'
      submissionMessage(data.message || 'Thanks! Your comment will appear after review.')
    } catch (error) { submissionMessage(error instanceof Error && error.name === 'Error' ? error.message : 'Your comment could not be saved. Please check your connection and try again.',true) }
    finally { token='';if(widget)window.turnstile?.reset(widget);button.disabled=false;button.textContent='Post comment' }
  })
  if ('IntersectionObserver' in window) { const observer = new IntersectionObserver(entries => { if (entries.some(entry=>entry.isIntersecting)) { observer.disconnect(); if(!loaded)void load() } },{rootMargin:'300px'}); observer.observe(root) }
  else void load()
}
