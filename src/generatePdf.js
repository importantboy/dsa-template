import { jsPDF } from 'jspdf'
import { htmlToPlainText } from './htmlConvert'

// jsPDF's built-in fonts (helvetica / courier) only support Latin-1. Any Unicode
// math/typographic glyph (≤ → − superscripts, smart quotes…) gets mangled AND
// mis-measured, which breaks both rendering and word-wrapping. Transliterate to
// ASCII so every line renders and wraps correctly.
const SUPERSCRIPT = {
  '⁰': '^0', '¹': '^1', '²': '^2', '³': '^3', '⁴': '^4',
  '⁵': '^5', '⁶': '^6', '⁷': '^7', '⁸': '^8', '⁹': '^9',
  'ⁿ': '^n', '⁺': '+', '⁻': '-',
}
const SUBSCRIPT = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
}
function sanitizeText(s) {
  if (s == null) return ''
  return String(s)
    .replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=')
    .replace(/≈/g, '~=').replace(/≡/g, '==')
    .replace(/→/g, '->').replace(/←/g, '<-').replace(/↔/g, '<->')
    .replace(/⇒/g, '=>').replace(/⇐/g, '<=').replace(/⇔/g, '<=>')
    .replace(/−/g, '-').replace(/×/g, 'x').replace(/÷/g, '/')
    .replace(/±/g, '+/-').replace(/∞/g, 'inf')
    .replace(/∑/g, 'sum').replace(/∏/g, 'prod').replace(/√/g, 'sqrt')
    .replace(/∈/g, ' in ').replace(/∉/g, ' not in ')
    .replace(/[⁰¹²³⁴-⁻ⁿ]/g, (c) => SUPERSCRIPT[c] || '')
    .replace(/[₀-₉]/g, (c) => SUBSCRIPT[c] || '')
    .replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"')
    .replace(/[–—―]/g, '-').replace(/…/g, '...')
    .replace(/·/g, '-').replace(/•/g, '*')
    .replace(/ /g, ' ')
    .replace(/[^\x00-\xFF]/g, '?') // final guard: anything left can't be encoded
}

// Render the worksheet `data` to a downloadable A4 PDF. Returns the file name.
export function generatePdf(data) {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })
  const PW = 210, PH = 297, M = 18, CW = PW - M * 2
  let y = M

  // Sanitize all user-supplied content up front so every downstream draw is safe.
  const d = {
    ...data,
    title: sanitizeText(data.title),
    num: sanitizeText(data.num),
    stmt: sanitizeText(data.stmt),
    uIn: sanitizeText(data.uIn), uOut: sanitizeText(data.uOut),
    uCon: sanitizeText(data.uCon), uEx: sanitizeText(data.uEx),
    steps: data.steps.map(sanitizeText),
    cxTime: sanitizeText(data.cxTime), cxSpace: sanitizeText(data.cxSpace),
    code: sanitizeText(data.code),
    t1: sanitizeText(data.t1), t2: sanitizeText(data.t2),
    t3: sanitizeText(data.t3),
    tNotes: sanitizeText(htmlToPlainText(data.tNotes)), // notes are rich-text HTML
    patterns: data.patterns.map(sanitizeText),
    tags: data.tags.map(sanitizeText),
  }

  const title = d.title || 'Untitled Problem'
  const num = d.num
  const diffTxt = d.diff || ''
  const lang = (d.lang || '').toUpperCase()
  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

  const C = {
    purple: [83, 74, 183], teal: [15, 110, 86], amber: [170, 105, 20],
    red: [163, 45, 45], green: [59, 109, 17],
    black: [24, 24, 32], gray: [110, 110, 124], grayL: [150, 150, 164],
    line: [228, 228, 236], white: [255, 255, 255],
    codebg: [247, 247, 251], codetxt: [44, 44, 62],
    pillbg: { Easy: [234, 243, 222], Med: [250, 238, 218], Hard: [252, 235, 235] },
    pilltxt: { Easy: [39, 80, 10], Med: [99, 56, 6], Hard: [121, 31, 31] },
    pillbd: { Easy: [151, 196, 89], Med: [239, 159, 39], Hard: [240, 149, 149] },
  }

  const FOOT = 284
  const setTxt = (sz, w, col) => { doc.setFontSize(sz); doc.setFont('helvetica', w); doc.setTextColor(col[0], col[1], col[2]) }
  const checkPage = (need) => { if (y + need > FOOT) { doc.addPage(); y = M } }

  function badge(txt, x, yy, bg, bd, tc) {
    doc.setFontSize(8); doc.setFont('helvetica', 'bold')
    const bw = doc.getTextWidth(txt) + 8, bh = 5.6
    doc.setFillColor(...bg); doc.setDrawColor(...bd); doc.setLineWidth(0.3)
    doc.roundedRect(x, yy - 4, bw, bh, 1.6, 1.6, 'FD')
    doc.setTextColor(...tc)
    doc.text(txt, x + 4, yy)
    return bw
  }

  function sectionHeader(label, accent) {
    checkPage(16)
    y += 2
    doc.setFillColor(...accent)
    doc.roundedRect(M, y - 0.5, 3, 7, 1, 1, 'F')
    setTxt(10.5, 'bold', accent)
    doc.text(label.toUpperCase(), M + 6.5, y + 5)
    doc.setDrawColor(...C.line); doc.setLineWidth(0.3)
    const lx = M + 6.5 + doc.getTextWidth(label.toUpperCase()) + 4
    doc.line(lx, y + 3.5, M + CW, y + 3.5)
    y += 12
  }

  function fieldLabel(txt) { setTxt(7.5, 'bold', C.grayL); doc.text(txt.toUpperCase(), M, y); y += 4.6 }

  function bodyText(txt, indent = 0) {
    if (!txt) return
    setTxt(9.5, 'normal', C.black)
    const lines = doc.splitTextToSize(txt, CW - indent)
    checkPage(lines.length * 5 + 3)
    doc.text(lines, M + indent, y)
    y += lines.length * 5 + 3.5
  }

  function codeBlock(code) {
    if (!code) return
    doc.setFont('courier', 'normal'); doc.setFontSize(8.5)
    const maxLines = 34, lh = 4.6, pad = 6
    const wrapped = []
    code.split('\n').forEach((l) => {
      const safe = l.replace(/\t/g, '  ')
      doc.splitTextToSize(safe || ' ', CW - pad * 2).forEach((p) => wrapped.push(p))
    })
    const visible = wrapped.slice(0, maxLines)
    const bh = visible.length * lh + pad * 2
    checkPage(bh + 4)
    doc.setFillColor(...C.codebg); doc.setDrawColor(220, 220, 232); doc.setLineWidth(0.3)
    doc.roundedRect(M, y, CW, bh, 2.5, 2.5, 'FD')
    doc.setFillColor(...C.green)
    doc.roundedRect(M, y, 1.4, bh, 0, 0, 'F')
    doc.setTextColor(...C.codetxt)
    let cy = y + pad + 1
    visible.forEach((line) => { doc.text(line, M + pad, cy); cy += lh })
    if (wrapped.length > maxLines) {
      doc.setTextColor(160, 160, 180)
      doc.text(`... ${wrapped.length - maxLines} more lines (see app)`, M + pad, cy)
    }
    y += bh + 6
  }

  function pillRow(items, bg, bd, tc) {
    if (!items.length) return
    let px = M
    doc.setFontSize(8); doc.setFont('helvetica', 'bold')
    items.forEach((item) => {
      const bw = doc.getTextWidth(item) + 8
      if (px + bw > M + CW) { px = M; y += 8 }
      badge(item, px, y, bg, bd, tc)
      px += bw + 3
    })
    y += 9
  }

  // ----- page background -----
  doc.setFillColor(255, 255, 255)
  doc.rect(0, 0, PW, PH, 'F')

  // ----- header card -----
  const HH = 34
  doc.setFillColor(248, 248, 252)
  doc.roundedRect(M, y, CW, HH, 4, 4, 'F')
  doc.setDrawColor(224, 224, 236); doc.setLineWidth(0.3)
  doc.roundedRect(M, y, CW, HH, 4, 4, 'S')
  doc.setFillColor(...C.purple)
  doc.rect(M, y + 4, 3.5, HH - 8, 'F')

  doc.setFillColor(...C.purple)
  doc.roundedRect(M + 9, y + 7, 20, 20, 4, 4, 'F')
  setTxt(13, 'bold', C.white)
  doc.text('{ }', M + 12.5, y + 19.5)

  setTxt(17, 'bold', C.black)
  const tLines = doc.splitTextToSize(title, CW - 50)
  doc.text(tLines[0], M + 35, y + 14)

  let metaX = M + 35
  const metaY = y + 24
  if (num) { setTxt(9, 'bold', C.gray); doc.text(`#${num}`, metaX, metaY); metaX += doc.getTextWidth(`#${num}`) + 5 }
  if (diffTxt) {
    const key = diffTxt === 'Easy' ? 'Easy' : diffTxt === 'Hard' ? 'Hard' : 'Med'
    badge(diffTxt, metaX, metaY, C.pillbg[key], C.pillbd[key], C.pilltxt[key])
  }
  setTxt(8, 'normal', C.grayL)
  const metaRight = `${lang}   ·   ${date}`
  doc.text(metaRight, M + CW - 8 - doc.getTextWidth(metaRight), metaY)
  y += HH + 8

  // ----- problem statement -----
  if (d.stmt) {
    sectionHeader('Problem Statement', C.purple)
    setTxt(9.5, 'normal', C.black)
    const stmtLines = doc.splitTextToSize(d.stmt, CW - 10)
    const bh2 = stmtLines.length * 5 + 9
    checkPage(bh2)
    doc.setFillColor(250, 250, 255); doc.setDrawColor(208, 205, 240); doc.setLineWidth(0.3)
    doc.roundedRect(M, y, CW, bh2, 2.5, 2.5, 'FD')
    doc.setFillColor(...C.purple)
    doc.rect(M, y, 1.4, bh2, 'F')
    setTxt(9.5, 'normal', C.black)
    doc.text(stmtLines, M + 6, y + 6.5)
    y += bh2 + 8
  }

  // ----- understanding -----
  if (d.uIn || d.uOut || d.uCon || d.uEx) {
    sectionHeader('Understanding', C.teal)
    if (d.uIn) { fieldLabel('Input'); bodyText(d.uIn) }
    if (d.uOut) { fieldLabel('Output'); bodyText(d.uOut) }
    if (d.uCon) { fieldLabel('Constraints & edge cases'); bodyText(d.uCon) }
    if (d.uEx) { fieldLabel('Examples'); bodyText(d.uEx) }
  }

  // ----- approach -----
  const steps = d.steps.filter(Boolean)
  if (d.patterns.length || steps.length) {
    sectionHeader('Approach & Strategy', C.gray)
    if (d.patterns.length) { fieldLabel('Patterns selected'); pillRow(d.patterns, [235, 234, 254], [175, 169, 236], [60, 52, 137]) }
    if (steps.length) {
      fieldLabel('Step-by-step plan')
      steps.forEach((s, i) => {
        setTxt(9.5, 'normal', C.black)
        const lines = doc.splitTextToSize(s, CW - 9)
        checkPage(lines.length * 5 + 2)
        setTxt(7.5, 'bold', C.purple)
        doc.text(`${i + 1}.`, M, y)
        setTxt(9.5, 'normal', C.black)
        doc.text(lines, M + 6, y)
        y += lines.length * 5 + 2.5
      })
      y += 2
    }
  }

  // ----- complexity (two columns) -----
  if (d.cxTime || d.cxSpace) {
    sectionHeader('Complexity Analysis', C.amber)
    checkPage(20)
    const colW = (CW - 6) / 2, boxH = 16
    const cxBox = (x, label, val) => {
      doc.setFillColor(250, 238, 218); doc.setDrawColor(239, 159, 39); doc.setLineWidth(0.3)
      doc.roundedRect(x, y, colW, boxH, 2.5, 2.5, 'FD')
      setTxt(7.5, 'bold', [170, 120, 40])
      doc.text(label.toUpperCase(), x + 5, y + 6)
      setTxt(13, 'bold', C.amber)
      doc.text(val || '-', x + 5, y + 13)
    }
    cxBox(M, 'Time', d.cxTime)
    cxBox(M + colW + 6, 'Space', d.cxSpace)
    y += boxH + 8
  }

  // ----- code -----
  if (d.code) { sectionHeader('Solution Code', C.green); codeBlock(d.code) }

  // ----- test cases -----
  if (d.t1 || d.t2 || d.t3 || d.tNotes) {
    sectionHeader('Test Cases', C.red)
    if (d.t1) { fieldLabel('Base case'); bodyText(d.t1) }
    if (d.t2) { fieldLabel('Normal case'); bodyText(d.t2) }
    if (d.t3) { fieldLabel('Edge case'); bodyText(d.t3) }
    if (d.tNotes) { fieldLabel('Notes / gotchas'); bodyText(d.tNotes) }
  }

  // ----- tags -----
  if (d.tags.length) { sectionHeader('Tags', C.gray); pillRow(d.tags, [238, 237, 254], [175, 169, 236], [60, 52, 137]) }

  // ----- footer on every page -----
  const totalPages = doc.internal.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setDrawColor(...C.line); doc.setLineWidth(0.3)
    doc.line(M, 288, PW - M, 288)
    setTxt(7.5, 'normal', [150, 150, 164])
    doc.text('DSA Solver · Problem Template', M, 292.5)
    const pg = `Page ${i} of ${totalPages}`
    doc.text(pg, PW - M - doc.getTextWidth(pg), 292.5)
  }

  const fname = `DSA_${(title || 'problem').replace(/[^a-z0-9]/gi, '_')}_${num || '000'}.pdf`
  doc.save(fname)
  return fname
}
