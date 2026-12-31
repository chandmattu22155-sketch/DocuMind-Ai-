import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Sidebar from '../components/Sidebar'
import Chat from '../components/Chat'
import { uploadPDF, askQuestion } from '../services/api'

export default function Home({ username, onLogout }) {
  const [pdf, setPdf] = useState(null)
  const [messages, setMessages] = useState([])
  const [uploadError, setUploadError] = useState('')

  const upload = useMutation({
    mutationFn: uploadPDF,
    onSuccess(result) {
      setPdf(result)
      setMessages([])
    },
    onError: error => setUploadError(error.message)
  })

  const ask = useMutation({
    mutationFn: askQuestion,
    onSuccess(answer) {
      setMessages(previous => [...previous, { role: 'assistant', text: answer }])
    },
    onError(error, { question }) {
      setMessages(previous => [...previous, { role: 'error', text: error.message, question }])
    }
  })

  const busy = upload.isPending || ask.isPending
  const status = upload.isPending ? 'uploading' : ask.isPending ? 'asking' : 'idle'

  function choose(files) {
    const file = files[0]
    if (files.length !== 1 || !file.size || !/\.pdf$/i.test(file.name)) {
      setUploadError('Select one non-empty PDF file.')
      return
    }
    setUploadError('')
    upload.mutate(file)
  }

  function send(question) {
    if (!pdf || busy || !question.trim()) return
    setMessages(previous => [...previous, { role: 'user', text: question }])
    ask.mutate({ documentId: pdf.id, question })
  }

  return (
    <div className="app" onDragOver={e => e.preventDefault()} onDrop={e => e.preventDefault()}>
      <Sidebar pdf={pdf} uploading={upload.isPending} busy={busy}
        username={username} onLogout={onLogout} onUpload={choose} error={uploadError} />
      <Chat key={pdf?.id || 'empty'} pdf={pdf} messages={messages} status={status}
        onSend={send} onClear={() => setMessages([])} />
    </div>
  )
}
