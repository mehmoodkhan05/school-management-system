import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import './index.css'
import App from './App.jsx'
import { SmsProvider } from './context/SmsContext.jsx'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SmsProvider>
      <App />
    </SmsProvider>
  </StrictMode>,
)
