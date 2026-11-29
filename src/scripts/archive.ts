const archive = document.querySelector<HTMLElement>("[data-archive]")
if (archive) {
  const form = archive.querySelector<HTMLFormElement>("form")!
  const query = form.querySelector<HTMLInputElement>("[name=q]")!
  const year = form.querySelector<HTMLSelectElement>("[name=year]")!
  const tag = form.querySelector<HTMLSelectElement>("[name=tag]")!
  const entries = Array.from(archive.querySelectorAll<HTMLElement>("[data-entry]"))
  const records = entries.map(element => ({ element, search: normalize(element.dataset.search || ""), year: element.dataset.year, tags: JSON.parse(element.dataset.tags || "[]") as string[] }))
  const pageSize = Number(archive.dataset.pageSize) || 12
  const pagination = archive.querySelector<HTMLElement>("[data-pagination]")!
  const previous = archive.querySelector<HTMLButtonElement>("[data-previous]")!
  const next = archive.querySelector<HTMLButtonElement>("[data-next]")!
  let page = 1
  let timer: ReturnType<typeof setTimeout>
  function normalize(text: string) { return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase() }
  function fromURL() {
    const params = new URLSearchParams(location.search)
    query.value = params.get("q") || ""
    year.value = params.get("year") || ""
    tag.value = params.get("tag") || ""
    page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1)
  }
  function render(syncURL = false, push = false) {
    const terms = normalize(query.value.trim()).split(/\s+/).filter(Boolean)
    const matches = records.filter(record => (!year.value || record.year === year.value) && (!tag.value || record.tags.includes(tag.value)) && terms.every(term => record.search.includes(term)))
    const pages = Math.max(1, Math.ceil(matches.length / pageSize))
    page = Math.min(page, pages)
    records.forEach(record => { record.element.hidden = true })
    matches.slice((page - 1) * pageSize, page * pageSize).forEach(record => { record.element.hidden = false })
    archive!.querySelector<HTMLElement>("[data-empty]")!.hidden = matches.length > 0
    archive!.querySelector<HTMLElement>("[data-results]")!.textContent = matches.length ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, matches.length)} of ${matches.length} entries` : "0 entries"
    pagination.hidden = pages <= 1
    previous.disabled = page === 1
    next.disabled = page === pages
    archive!.querySelector<HTMLElement>("[data-page-status]")!.textContent = `${page} / ${pages}`
    if (syncURL) {
      const url = new URL(location.href)
      for (const [name, value] of [["q", query.value.trim()], ["year", year.value], ["tag", tag.value], ["page", page > 1 ? String(page) : ""]]) {
        if (value) url.searchParams.set(name, value)
        else url.searchParams.delete(name)
      }
      if (push) history.pushState(null, "", url)
      else history.replaceState(null, "", url)
    }
  }
  query.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { page = 1; render(true) }, 120) })
  form.addEventListener("submit", event => { event.preventDefault(); clearTimeout(timer); page = 1; render(true) })
  for (const control of [year, tag]) control.addEventListener("change", () => { page = 1; render(true, true) })
  function reset() { clearTimeout(timer); query.value = ""; year.value = ""; tag.value = ""; page = 1; render(true) }
  form.addEventListener("reset", event => { event.preventDefault(); reset() })
  archive.querySelector("[data-reset]")!.addEventListener("click", reset)
  function changePage(delta: number) {
    page += delta; render(true, true)
    archive!.querySelector<HTMLElement>("[data-results]")!.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
    const link = archive!.querySelector<HTMLAnchorElement>("[data-entry]:not([hidden]) h3 a")
    link?.focus({ preventScroll: true })
  }
  previous.addEventListener("click", () => changePage(-1))
  next.addEventListener("click", () => changePage(1))
  window.addEventListener("popstate", () => { fromURL(); render() })
  fromURL(); render()
}

export {}
