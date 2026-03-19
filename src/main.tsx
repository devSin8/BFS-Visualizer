import React from 'react'
import ReactDOM from 'react-dom/client'
import ReactFlow from 'reactflow'
import './index.css'
import 'reactflow/dist/style.css'
import App from './App'

// ReactFlow sets up internal measurement observers;
// importing it ensures styles/side effects are registered once.
void ReactFlow

ReactDOM.createRoot(document.getElementById('app')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

