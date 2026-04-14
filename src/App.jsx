import AllModals from './components/AllModals.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import PageRouter from './components/PageRouter.jsx'
import SidebarNav from './components/SidebarNav.jsx'
import ToastStack from './components/ToastStack.jsx'
import { useSms } from './context/SmsContext.jsx'

export default function App() {
  const { loggedIn, pageTitle, breadcrumb, topbarDate, openSidebar, toasts } = useSms()

  if (!loggedIn) return <LoginScreen />

  return (
    <>
      <div className="app-shell">
        <SidebarNav />
        <div className="main">
          <div className="topbar">
            <div className="topbar-left">
              <button type="button" className="menu-toggle" onClick={openSidebar}>
                ☰
              </button>
              <div className="topbar-title">
                <h2>{pageTitle}</h2>
                <p>{breadcrumb}</p>
              </div>
            </div>
            <div className="topbar-right">
              <div className="notification-bell">
                🔔<span className="badge">3</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>{topbarDate}</div>
            </div>
          </div>
          <div className="content">
            <PageRouter />
          </div>
        </div>
      </div>
      <AllModals />
      <ToastStack toasts={toasts} />
    </>
  )
}
