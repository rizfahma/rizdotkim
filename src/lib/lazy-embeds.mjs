// Runs at build time. Keep the original Markdown untouched while deferring
// remote frames until a reader is near them.
export default {
  name: 'lazy-remote-embeds',
  heading(node, context) {
    // The article template supplies the page title. Imported Markdown H1s
    // are section headings, not a second primary title.
    if (node.depth === 1) context.replaceNode(node, { ...node, depth: 2 })
  },
  html(node, context) {
    if (!/<iframe\b/i.test(node.value)) return
    context.replaceNode(node, {
      ...node,
      value: node.value.replace(/<iframe\b(?![^>]*\bloading=)/gi, '<iframe loading="lazy"'),
    })
  },
}
