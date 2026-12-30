import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import './index.css'
import Routing from './Routing.jsx'
import { store } from './Store/store'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <Routing />
  </Provider>
)
