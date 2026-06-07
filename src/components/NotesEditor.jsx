import { useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'

// Toolbar button — `active` reflects the current selection's marks/nodes.
function TBtn({ icon, label, active, disabled, onClick }) {
  return (
    <button
      type="button"
      className={`note-btn${active ? ' on' : ''}`}
      title={label}
      aria-label={label}
      disabled={disabled}
      // Keep editor selection while clicking the toolbar.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <i className={`ti ${icon}`}></i>
    </button>
  )
}

/**
 * Rich-text editor for the notes field. Value is HTML; onChange emits HTML.
 */
export default function NotesEditor({ value, onChange, placeholder }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [3] } }),
      Placeholder.configure({ placeholder: placeholder || 'Write notes…' }),
    ],
    content: value || '',
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  })

  // Sync external value changes (sample load / reset) without disturbing typing.
  useEffect(() => {
    if (!editor) return
    const current = editor.getHTML()
    if ((value || '') !== current) {
      editor.commands.setContent(value || '', false)
    }
  }, [value, editor])

  if (!editor) return null

  return (
    <div className="note-editor">
      <div className="note-toolbar">
        <TBtn icon="ti-bold" label="Bold" active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()} />
        <TBtn icon="ti-italic" label="Italic" active={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()} />
        <TBtn icon="ti-strikethrough" label="Strikethrough" active={editor.isActive('strike')}
          onClick={() => editor.chain().focus().toggleStrike().run()} />
        <TBtn icon="ti-code" label="Inline code" active={editor.isActive('code')}
          onClick={() => editor.chain().focus().toggleCode().run()} />
        <span className="note-sep" />
        <TBtn icon="ti-heading" label="Heading" active={editor.isActive('heading', { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
        <TBtn icon="ti-list" label="Bullet list" active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()} />
        <TBtn icon="ti-list-numbers" label="Numbered list" active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()} />
        <TBtn icon="ti-quote" label="Quote" active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()} />
        <span className="note-sep" />
        <TBtn icon="ti-arrow-back-up" label="Undo" disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()} />
        <TBtn icon="ti-arrow-forward-up" label="Redo" disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()} />
      </div>
      <EditorContent editor={editor} className="note-content" />
    </div>
  )
}
