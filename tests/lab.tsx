import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useResource, Button, Gallery, CopyButton } from '../src/index.js'
import '../src/tokens.css'
import '../src/components.css'
import '../src/layout.css'

const requests: { resolve: (value: string) => void; reject: () => void; signal: AbortSignal }[] = []
function Lab() {
  const [key, select] = useState('A')
  // Deliberately ignore abort and allow stale responses to arrive.
  const state = useResource<string>(key, (_, signal) =>
    new Promise((resolve, reject) => requests.push({ resolve, reject: () => reject(Error()), signal })))
  const [count, click] = useState(0)
  const [shown, setShown] = useState(true)
  return <>
    <CopyButton value={key}>copy</CopyButton>
    <button onClick={() => setShown(!shown)}>filter</button>
    <button onClick={() => { state.refresh(); state.cancel() }}>refresh-cancel</button>
    <output>{key}-{state.data ?? 'empty'}-{state.loading ? 'loading' : state.error ? 'error' : 'idle'}</output>
    <button onClick={() => select('B')}>B</button>
    <button onClick={state.refresh}>refresh</button>
    <button onClick={state.cancel}>cancel</button>
    <button onClick={() => requests[0].resolve('old')}>old</button>
    <button onClick={() => requests.at(-1)?.resolve('new')}>new</button>
    <button onClick={() => requests.at(-1)?.reject()}>fail</button>
    <Button loading={state.loading} onClick={() => click(n => n + 1)}>submit {count}</Button>
    <Gallery images={shown ? [{ src: '/fixture.svg', alt: '图纸', caption: '平面图' }] : []} />
  </>
}
createRoot(document.getElementById('app')!).render(<Lab />)
