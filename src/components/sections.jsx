import Card from './Card'
import { Lbl, TextInput, TextArea, Field } from './fields'
import NotesEditor from './NotesEditor'
import { PATTERNS, COMPLEXITY, TAGS, DIFFICULTIES, LANGS } from '../constants'

// Each section receives the worksheet `data` and the helpers from useWorksheet,
// plus a collapse key wired to the shared collapsed map.

export function ProblemSection({ data, set, pickSingle, collapsed, onToggle }) {
  const diffRow = (
    <div className="diff-row" data-no-collapse>
      {DIFFICULTIES.map((d) => {
        const cls = d === 'Easy' ? 'easy' : d === 'Medium' ? 'med' : 'hard'
        return (
          <span
            key={d}
            className={`df ${cls}${data.diff === d ? ' on' : ''}`}
            onClick={() => pickSingle('diff', d)}
          >
            {d}
          </span>
        )
      })}
    </div>
  )

  return (
    <Card pillClass="p-pu" pillText="Problem" right={diffRow} collapsed={collapsed} onToggle={onToggle}>
      <div className="g2" style={{ marginBottom: 11 }}>
        <Field label="Title">
          <TextInput value={data.title} onChange={(v) => set('title', v)} placeholder="e.g. Two Sum" />
        </Field>
        <Field label="Problem #">
          <TextInput value={data.num} onChange={(v) => set('num', v)} placeholder="e.g. 1" />
        </Field>
      </div>
      <Lbl>Problem statement</Lbl>
      <TextArea value={data.stmt} onChange={(v) => set('stmt', v)} rows={3} placeholder="Paste the full problem description here..." />
    </Card>
  )
}

export function UnderstandSection({ data, set, collapsed, onToggle }) {
  return (
    <Card pillClass="p-te" pillText="01 · Understand" collapsed={collapsed} onToggle={onToggle}>
      <div className="g2" style={{ marginBottom: 11 }}>
        <Field label="Input">
          <TextArea value={data.uIn} onChange={(v) => set('uIn', v)} placeholder="e.g. int[] nums, int target" />
        </Field>
        <Field label="Output">
          <TextArea value={data.uOut} onChange={(v) => set('uOut', v)} placeholder="e.g. int[] indices" />
        </Field>
      </div>
      <div style={{ marginBottom: 11 }}>
        <Lbl>Constraints &amp; edge cases</Lbl>
        <TextArea value={data.uCon} onChange={(v) => set('uCon', v)} placeholder="e.g. 2 ≤ n ≤ 10⁴, empty array, duplicates, overflow..." />
      </div>
      <Lbl>Examples</Lbl>
      <TextArea value={data.uEx} onChange={(v) => set('uEx', v)} placeholder="Input: nums=[2,7,11,15], target=9  →  Output: [0,1]" />
    </Card>
  )
}

export function ApproachSection({ data, toggleInArray, setStep, addStep, removeStep, collapsed, onToggle }) {
  return (
    <Card pillClass="p-gy" pillText="02 · Approach" collapsed={collapsed} onToggle={onToggle}>
      <Lbl>Pattern</Lbl>
      <div className="ap-grid">
        {PATTERNS.map((p) => (
          <div
            key={p.n}
            className={`ap${data.patterns.includes(p.n) ? ' on' : ''}`}
            onClick={() => toggleInArray('patterns', p.n)}
          >
            <div className="n">{p.n}</div>
            <div className="h">{p.h}</div>
          </div>
        ))}
      </div>
      <Lbl style={{ marginTop: 4 }}>Step-by-step plan</Lbl>
      <div style={{ marginTop: 4 }}>
        {data.steps.map((s, i) => (
          <div className="step-row" key={i}>
            <div className="step-num">{i + 1}</div>
            <TextInput value={s} onChange={(v) => setStep(i, v)} placeholder={`Step ${i + 1}...`} style={{ flex: 1 }} />
            <button className="step-del" title="remove" onClick={() => removeStep(i)}>×</button>
          </div>
        ))}
      </div>
      <button className="add-btn" onClick={addStep}>
        <i className="ti ti-plus" style={{ fontSize: 11, verticalAlign: -1 }}></i> add step
      </button>
    </Card>
  )
}

export function ComplexitySection({ data, pickSingle, collapsed, onToggle }) {
  const grid = (field) => (
    <div className="cx-grid">
      {COMPLEXITY.map((c) => (
        <div
          key={c}
          className={`cx${data[field] === c ? ' on' : ''}`}
          onClick={() => pickSingle(field, c)}
        >
          {c}
        </div>
      ))}
    </div>
  )

  return (
    <Card pillClass="p-am" pillText="03 · Complexity" collapsed={collapsed} onToggle={onToggle}>
      <div className="g2" style={{ gap: 18 }}>
        <div>
          <Lbl style={{ marginBottom: 7 }}>Time</Lbl>
          {grid('cxTime')}
        </div>
        <div>
          <Lbl style={{ marginBottom: 7 }}>Space</Lbl>
          {grid('cxSpace')}
        </div>
      </div>
    </Card>
  )
}

export function CodeSection({ data, set, setLang, collapsed, onToggle, onCopyCode }) {
  const langSelect = (
    <select
      className="lang-pick"
      data-no-collapse
      value={data.lang}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => setLang(e.target.value)}
    >
      {LANGS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
    </select>
  )

  return (
    <Card pillClass="p-gr" pillText="04 · Code" right={langSelect} collapsed={collapsed} onToggle={onToggle}>
      <div className="code-wrap">
        <button className="code-copy" onClick={onCopyCode}>
          <i className="ti ti-copy" style={{ fontSize: 13 }}></i> copy
        </button>
        <textarea id="code-area" rows={11} value={data.code} onChange={(e) => set('code', e.target.value)} />
      </div>
    </Card>
  )
}

export function TestSection({ data, set, collapsed, onToggle }) {
  return (
    <Card pillClass="p-re" pillText="05 · Test Cases" collapsed={collapsed} onToggle={onToggle}>
      <div className="g3" style={{ marginBottom: 11 }}>
        <Field label="Base case">
          <TextArea value={data.t1} onChange={(v) => set('t1', v)} placeholder="[] → []" />
        </Field>
        <Field label="Normal case">
          <TextArea value={data.t2} onChange={(v) => set('t2', v)} placeholder="[2,7],9 → [0,1]" />
        </Field>
        <Field label="Edge case">
          <TextArea value={data.t3} onChange={(v) => set('t3', v)} placeholder="[0,-1],-1 → [0,1]" />
        </Field>
      </div>
      <Lbl>Notes / gotchas</Lbl>
      <NotesEditor value={data.tNotes} onChange={(v) => set('tNotes', v)} placeholder="Off-by-one? Overflow? Null check? Empty input?" />
    </Card>
  )
}

export function TagsSection({ data, toggleInArray, collapsed, onToggle }) {
  return (
    <Card pillClass="p-gy" pillText="Tags" collapsed={collapsed} onToggle={onToggle}>
      <div className="tag-wrap">
        {TAGS.map((t) => (
          <span
            key={t}
            className={`tag${data.tags.includes(t) ? ' on' : ''}`}
            onClick={() => toggleInArray('tags', t)}
          >
            {t}
          </span>
        ))}
      </div>
    </Card>
  )
}

export function ActionRow({ onSolve, onReview }) {
  return (
    <div className="act-row">
      <button className="act-btn" onClick={onSolve}>
        <i className="ti ti-cpu" aria-hidden="true"></i> Ask Claude to solve ↗
      </button>
      <button className="act-btn" onClick={onReview}>
        <i className="ti ti-search" aria-hidden="true"></i> Review solution ↗
      </button>
    </div>
  )
}
