import { useEffect, useRef, useState } from 'react'
import { ArrowUp, BookOpen, Sparkles, MessageSquare, Eraser, LoaderCircle, ArrowUpRight } from 'lucide-react'


function Welcome({ ready, uploading, onSend }) {
  return (
    <div className="welcome text-center">
      <div className="art" aria-hidden="true">
        <div className="sheet"><BookOpen size={42} strokeWidth={1.55} /></div>
      </div>
      <h1>{uploading ? 'Reading your PDF…' : ready ? 'What would you like to know?' : <>Chat with your <span>PDF</span></>}</h1>
      <p>{uploading ? 'Preparing the text for search. This may take a few minutes.'
        : ready ? 'Ask a specific question or try one of these prompts.'
        : 'Upload a PDF to ask questions and find answers with page references.'}</p>
      {ready && !uploading && (
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          {['What is the main topic?', 'Explain a key concept.'].map(prompt =>
            <button key={prompt} className="suggest" onClick={() => onSend(prompt)}>
              {prompt}<ArrowUpRight size={15} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default function Chat({ pdf, messages, status, onSend, onClear }) {
  const [draft, setDraft] = useState('')
  const log = useRef(null)
  const disabled = !pdf || status !== 'idle'

  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight
  }, [messages, status])

  function submit(event) {
    event.preventDefault()
    if (disabled || !draft.trim()) return
    onSend(draft.trim())
    setDraft('')
  }

  return (
    <main className="flex flex-col min-w-0 min-h-0">
      <header className="flex items-center gap-2">
        <MessageSquare size={17} /> Document chat
        {messages.length > 0 && <button className="ml-auto flex items-center gap-2"
          disabled={disabled} onClick={onClear}><Eraser size={15} /> Clear chat</button>}
      </header>
      <section ref={log} className="log flex-1 overflow-y-auto" aria-label="Chat" aria-live="polite">
        {!messages.length ? <Welcome ready={!!pdf} uploading={status === 'uploading'} onSend={onSend} /> :
          <div className="width py-6">
            {messages.map((message, i) =>
              <article key={i} className={message.role}>
                {message.role === 'assistant' && <b> DocuMind</b>}
                <p>{message.text}</p>
                {message.role === 'error' &&
                  <button disabled={disabled} className="underline" onClick={() => onSend(message.question)}>Retry</button>}
              </article>
            )}
            {status === 'asking' && <p className="flex items-center gap-2 text-violet-300">
              <LoaderCircle className="animate-spin" size={17} /> Finding an answer…
            </p>}
          </div>}
      </section>
      <div className="width composer">
        <form onSubmit={submit} className="flex items-end gap-2">
          <textarea rows={1} aria-label="Question" disabled={disabled} value={draft}
            placeholder={pdf ? 'Ask about your PDF…' : 'Upload a PDF to start chatting'}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event)
            }} />
          <button aria-label="Send question" disabled={disabled || !draft.trim()}><ArrowUp size={21} /></button>
        </form>
        <p>{pdf ? 'Check important answers against your PDF.' : 'Only PDFs with selectable text are supported.'}</p>
      </div>
    </main>
  )
}
