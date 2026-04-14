import { useSms } from '../context/SmsContext.jsx'

const NAV = [
  { section: 'Main', items: [{ id: 'dashboard', icon: '📊', label: 'Dashboard' }] },
  {
    section: 'Academics',
    items: [
      { id: 'admissions', icon: '🎓', label: 'Admissions' },
      { id: 'exams', icon: '📝', label: 'Exam Management' },
      { id: 'roll-numbers', icon: '🔢', label: 'Roll Numbers' },
    ],
  },
  {
    section: 'Finance',
    items: [
      { id: 'accounts', icon: '💰', label: 'Accounts / Fees' },
      { id: 'income', icon: '📈', label: 'Income Report' },
      { id: 'expenditure', icon: '📉', label: 'Expenditure' },
    ],
  },
  {
    section: 'HR',
    items: [
      { id: 'staff', icon: '👨‍🏫', label: 'Staff Management' },
      { id: 'salary', icon: '💵', label: 'Salary Management' },
    ],
  },
  {
    section: 'Services',
    items: [
      { id: 'transport', icon: '🚌', label: 'Transport' },
      { id: 'whatsapp', icon: '📱', label: 'WhatsApp Service' },
    ],
  },
  {
    section: 'Records',
    items: [
      { id: 'certificates', icon: '📜', label: 'Certificates' },
      { id: 'idcards', icon: '🪪', label: 'ID Cards' },
      { id: 'struckoff', icon: '❌', label: 'Struck Off' },
    ],
  },
]

export default function SidebarNav() {
  const {
    activePage,
    showPage,
    sidebarOpen,
    closeSidebar,
    userName,
    role,
    logout,
  } = useSms()

  return (
    <>
      <div
        className={'sidebar-overlay' + (sidebarOpen ? ' open' : '')}
        onClick={closeSidebar}
        role="presentation"
      />
      <div className={'sidebar' + (sidebarOpen ? ' open' : '')} id="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">E</div>
            <div>
              <h2>EduCore</h2>
              <span>School Management</span>
            </div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map((block) => (
            <div key={block.section}>
              <div className="nav-section">{block.section}</div>
              {block.items.map((item) => (
                <div
                  key={item.id}
                  className={'nav-item' + (activePage === item.id ? ' active' : '')}
                  onClick={() => showPage(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && showPage(item.id)}
                >
                  <div className="nav-icon">{item.icon}</div>
                  {item.label}
                </div>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{userName.charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <div className="name">{userName}</div>
              <div className="role">{role}</div>
            </div>
            <button type="button" className="logout-btn" onClick={logout} title="Logout" aria-label="Logout">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
