import { useState, useCallback, useRef } from 'react'
import { useWorksheet } from './useWorksheet'
import { SAMPLE } from './constants'
import { toMarkdown } from './exportMarkdown'
import { generatePdf } from './generatePdf'
import Header from './components/Header'
import Toast from './components/Toast'
import {
  ProblemSection,
  UnderstandSection,
  ApproachSection,
  ComplexitySection,
  CodeSection,
  TestSection,
  TagsSection,
  ActionRow,
} from './components/sections'

export default function App() {
  const ws = useWorksheet()
  const { data } = ws

  // --- toast ---
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const showToast = useCallback((msg, icon) => {
    setToast({ msg, icon })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  // --- actions ---
  const copyMarkdown = useCallback(() => {
    navigator.clipboard.writeText(toMarkdown(data)).then(() => showToast('Copied as Markdown', 'ti-clipboard-check'))
  }, [data, showToast])

  const copyCode = useCallback(() => {
    navigator.clipboard.writeText(data.code).then(() => showToast('Code copied', 'ti-copy'))
  }, [data.code, showToast])

  const savePdf = useCallback(() => {
    try {
      const fname = generatePdf(data)
      showToast(`Saved ${fname}`, 'ti-file-download')
    } catch (err) {
      console.error(err)
      showToast('PDF failed — see console', 'ti-alert-triangle')
    }
  }, [data, showToast])

  const sample = useCallback(() => {
    ws.loadSample(SAMPLE)
    showToast('Sample loaded — try Save PDF', 'ti-flask')
  }, [ws, showToast])

  const reset = useCallback(() => {
    ws.reset()
    showToast('Cleared', 'ti-eraser')
  }, [ws, showToast])

  const sendPrompt = useCallback(() => {
    navigator.clipboard.writeText(toMarkdown(data)).then(() => showToast('Template copied — paste to Claude', 'ti-cpu'))
  }, [data, showToast])

  const collapse = (key) => ({
    collapsed: !!data.collapsed[key],
    onToggle: () => ws.toggleCollapsed(key),
  })

  return (
    <div className={`app ${data.dark ? 'dark' : 'light'}`}>
      <div className="wrap">
        <Header
          dark={data.dark}
          onToggleTheme={ws.toggleTheme}
          onSample={sample}
          onCopy={copyMarkdown}
          onReset={reset}
          onSavePdf={savePdf}
        />

        <ProblemSection data={data} set={ws.set} pickSingle={ws.pickSingle} {...collapse('problem')} />
        <UnderstandSection data={data} set={ws.set} {...collapse('understand')} />
        <ApproachSection
          data={data}
          toggleInArray={ws.toggleInArray}
          setStep={ws.setStep}
          addStep={ws.addStep}
          removeStep={ws.removeStep}
          {...collapse('approach')}
        />
        <ComplexitySection data={data} pickSingle={ws.pickSingle} {...collapse('complexity')} />
        <CodeSection data={data} set={ws.set} setLang={ws.setLang} onCopyCode={copyCode} {...collapse('code')} />
        <TestSection data={data} set={ws.set} {...collapse('test')} />
        <TagsSection data={data} toggleInArray={ws.toggleInArray} {...collapse('tags')} />

        <ActionRow onSolve={sendPrompt} onReview={sendPrompt} />

        <div className="foot">
          Auto-saved locally · <b>your work persists</b> between sessions
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  )
}
