// Convert the rich-text notes (HTML from TipTap) into plain text or Markdown so
// the Markdown copy and the (plain-text) PDF exports stay correct.

function serialize(node, ctx, md) {
  let out = ''
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      out += child.textContent
      return
    }
    if (child.nodeType !== Node.ELEMENT_NODE) return

    const tag = child.tagName.toLowerCase()
    const inner = () => serialize(child, ctx, md)

    switch (tag) {
      case 'br':
        out += '\n'
        break
      case 'strong':
      case 'b':
        out += md ? `**${inner()}**` : inner()
        break
      case 'em':
      case 'i':
        out += md ? `*${inner()}*` : inner()
        break
      case 's':
      case 'del':
        out += md ? `~~${inner()}~~` : inner()
        break
      case 'code':
        out += md ? `\`${inner()}\`` : inner()
        break
      case 'ul':
        out += serialize(child, { ordered: false }, md)
        break
      case 'ol':
        out += serialize(child, { ordered: true, index: 1 }, md)
        break
      case 'li': {
        const marker = ctx.ordered ? `${ctx.index++}. ` : '- '
        out += marker + serialize(child, {}, md).trim() + '\n'
        break
      }
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6':
        out += (md ? '### ' : '') + inner().trim() + '\n'
        break
      case 'blockquote':
        out += (md ? '> ' : '') + inner().trim() + '\n'
        break
      case 'p':
      case 'div':
        out += inner().trim() + '\n'
        break
      default:
        out += inner()
    }
  })
  return out
}

function convert(html, md) {
  if (!html) return ''
  // Fast path: TipTap emits "<p></p>" for an empty document.
  const stripped = html.replace(/<[^>]*>/g, '').replace(/\s|&nbsp;/g, '')
  if (!stripped) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return serialize(doc.body, {}, md).replace(/\n{3,}/g, '\n\n').trim()
}

export const htmlToPlainText = (html) => convert(html, false)
export const htmlToMarkdown = (html) => convert(html, true)
