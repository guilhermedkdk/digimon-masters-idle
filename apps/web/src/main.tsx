import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { httpApi } from './api'
import { PixiBattle } from './battle/PixiBattle'
import { PixiHub } from './hub/PixiHub'
import './index.css'
import './layout.css'

const root = document.getElementById('root')
if (!root) throw new Error('index.html has no #root element')

createRoot(root).render(
  <StrictMode>
    <App api={httpApi} Battle={PixiBattle} Hub={PixiHub} />
  </StrictMode>,
)
