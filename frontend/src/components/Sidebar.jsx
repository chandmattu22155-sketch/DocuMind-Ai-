import { useRef, useState } from 'react'
import { Layers, UploadCloud, FileText, LoaderCircle, RefreshCw, LogOut } from 'lucide-react'

export default function Sidebar({ username, onLogout, pdf, uploading, busy, onUpload, error }) {
  const input = useRef(null)
  const [dragging, setDragging] = useState(false)

  function choose(files) {
    if (files.length && !busy) onUpload(files)
  }

  return (
    <aside className="flex flex-col">
      <div className="brand flex items-center gap-3">
        <span className="logo"><Layers size={23} /></span>DocuMind
      </div>
      <div className="source">
        <h2 className="eyebrow">Document</h2>
        {pdf && (
          <div className="file flex items-center gap-3">
            <FileText className="shrink-0 text-violet-300" />
            <div className="min-w-0">
              <p className="truncate font-medium" title={pdf.name}>{pdf.name}</p>
              <small>{pdf.pages} text {pdf.pages === 1 ? 'page' : 'pages'}</small>
            </div>
          </div>
        )}
        <input hidden ref={input} type="file" accept=".pdf,application/pdf"
          onChange={event => {
            choose(Array.from(event.target.files))
            event.target.value = ''
          }} />
        <button className={'drop ' + (dragging ? 'over' : '')} disabled={busy}
          onClick={() => input.current.click()}
          onDragOver={event => { event.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={event => {
            event.preventDefault()
            setDragging(false)
            choose(Array.from(event.dataTransfer.files))
          }}>
          {uploading ? <LoaderCircle className="animate-spin" /> : pdf ? <RefreshCw size={16} /> : <UploadCloud size={25} />}
          <strong>{uploading ? 'Processing PDF…' : pdf ? 'Replace PDF' : 'Upload PDF'}</strong>
          {!pdf && !uploading && <small>Drop a file or click to browse</small>}
        </button>
        {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
      </div>
      <div className="account flex items-center gap-3">
        <span className="truncate" title={username}>{username}</span>
        <button className="ml-auto flex items-center gap-2" onClick={onLogout}><LogOut size={16} /> Logout</button>
      </div>
    </aside>
  )
}
