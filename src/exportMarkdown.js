import { htmlToMarkdown } from './htmlConvert'

// Serialize the worksheet to a clean Markdown string (used by Copy + action buttons).
export function toMarkdown(d) {
  const notesMd = htmlToMarkdown(d.tNotes)
  const title = d.title || 'Untitled Problem'
  let md = `# ${title}${d.num ? ` (#${d.num})` : ''}${d.diff ? ` · ${d.diff}` : ''}\n`
  if (d.stmt) md += `\n${d.stmt}\n`

  if (d.uIn || d.uOut || d.uCon || d.uEx) {
    md += `\n## Understand\n`
    if (d.uIn) md += `- **Input:** ${d.uIn}\n`
    if (d.uOut) md += `- **Output:** ${d.uOut}\n`
    if (d.uCon) md += `- **Constraints:** ${d.uCon}\n`
    if (d.uEx) md += `- **Examples:** ${d.uEx}\n`
  }

  const steps = d.steps.filter(Boolean)
  if (d.patterns.length || steps.length) {
    md += `\n## Approach\n`
    if (d.patterns.length) md += `**Patterns:** ${d.patterns.join(', ')}\n`
    steps.forEach((s, i) => (md += `${i + 1}. ${s}\n`))
  }

  if (d.cxTime || d.cxSpace) {
    md += `\n## Complexity\n`
    if (d.cxTime) md += `- Time: ${d.cxTime}\n`
    if (d.cxSpace) md += `- Space: ${d.cxSpace}\n`
  }

  if (d.code) md += `\n## Solution\n\`\`\`${d.lang}\n${d.code}\n\`\`\`\n`

  if (d.t1 || d.t2 || d.t3 || notesMd) {
    md += `\n## Test Cases\n`
    if (d.t1) md += `- Base: ${d.t1}\n`
    if (d.t2) md += `- Normal: ${d.t2}\n`
    if (d.t3) md += `- Edge: ${d.t3}\n`
    if (notesMd) md += `\n**Notes / gotchas:**\n\n${notesMd}\n`
  }

  if (d.tags.length) md += `\n**Tags:** ${d.tags.join(', ')}\n`
  return md.trim()
}
