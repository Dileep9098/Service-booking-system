import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import Routing from './Routing.jsx'
createRoot(document.getElementById('root')).render(
  <>
    <Routing />
  </>
)
