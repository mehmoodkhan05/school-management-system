import { useMemo } from 'react'
import { Bar, Doughnut } from 'react-chartjs-2'
import { useSms } from '../context/SmsContext.jsx'

const chartOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#aaa', font: { size: 11 } } },
  },
  scales: {
    x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#aaa' } },
    y: {
      grid: { color: 'rgba(255,255,255,0.05)' },
      ticks: { color: '#aaa', callback: (v) => '₨' + v / 1000 + 'K' },
    },
  },
}

const doughnutOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right',
      labels: { color: '#aaa', font: { size: 11 }, boxWidth: 12 },
    },
  },
}

export default function DashboardPage() {
  const { enrolledStudents, staff, fees, expenses, showPage } = useSms()

  const stats = useMemo(() => {
    const totalIncome = fees.filter((f) => f.status === 'Paid').reduce((a, f) => a + f.amount, 0)
    const totalExp = expenses.reduce((a, e) => a + e.amount, 0)
    return {
      students: enrolledStudents.length,
      staffCount: staff.length,
      totalIncome,
      totalExp,
    }
  }, [enrolledStudents, staff, fees, expenses])

  const classCounts = useMemo(() => {
    const m = {}
    enrolledStudents.forEach((s) => {
      m[s.class] = (m[s.class] || 0) + 1
    })
    return m
  }, [enrolledStudents])

  const incomeExpenseData = useMemo(
    () => ({
      labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
      datasets: [
        {
          label: 'Income',
          data: [85000, 92000, 88000, 95000, 102000, 110000],
          backgroundColor: 'rgba(245,197,24,0.7)',
          borderRadius: 6,
        },
        {
          label: 'Expenses',
          data: [70000, 75000, 72000, 78000, 80000, 95000],
          backgroundColor: 'rgba(255,77,79,0.5)',
          borderRadius: 6,
        },
      ],
    }),
    [],
  )

  const enrollmentData = useMemo(
    () => ({
      labels: Object.keys(classCounts),
      datasets: [
        {
          data: Object.values(classCounts),
          backgroundColor: ['#f5c518', '#1890ff', '#52c41a', '#ff4d4f', '#722ed1', '#fa8c16'],
          borderWidth: 0,
        },
      ],
    }),
    [classCounts],
  )

  return (
    <div className={'page active'} id="page-dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon yellow">👨‍🎓</div>
          <div className="stat-value">{stats.students}</div>
          <div className="stat-label">Total Students</div>
          <div className="stat-change up">▲ 12% this month</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">👨‍🏫</div>
          <div className="stat-value">{stats.staffCount}</div>
          <div className="stat-label">Total Staff</div>
          <div className="stat-change up">▲ 2 new this week</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">💰</div>
          <div className="stat-value">₨{stats.totalIncome.toLocaleString()}</div>
          <div className="stat-label">Monthly Income</div>
          <div className="stat-change up">▲ 8% vs last month</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">📉</div>
          <div className="stat-value">₨{stats.totalExp.toLocaleString()}</div>
          <div className="stat-label">Monthly Expenses</div>
          <div className="stat-change down">▼ 3% vs last month</div>
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Income vs Expenses</div>
              <div className="card-subtitle">Last 6 months</div>
            </div>
          </div>
          <div className="chart-container">
            <Bar data={incomeExpenseData} options={chartOpts} />
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Student Enrollment</div>
              <div className="card-subtitle">By class</div>
            </div>
          </div>
          <div className="chart-container">
            <Doughnut data={enrollmentData} options={doughnutOpts} />
          </div>
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Activity</div>
            <button type="button" className="btn btn-secondary btn-sm">
              View All
            </button>
          </div>
          <div id="activity-feed">
            <div className="activity-item">
              <div className="activity-dot yellow" />
              <div>
                <div className="activity-text">New student Ahmad Ali admitted to Class 5</div>
                <div className="activity-time">2 minutes ago</div>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot green" />
              <div>
                <div className="activity-text">Fee collected — Student #STD-001 — ₨2,500</div>
                <div className="activity-time">15 minutes ago</div>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot blue" />
              <div>
                <div className="activity-text">Monthly exam scheduled for Class 8 — English</div>
                <div className="activity-time">1 hour ago</div>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot red" />
              <div>
                <div className="activity-text">Fee overdue alert — 3 students in Class 6</div>
                <div className="activity-time">2 hours ago</div>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot yellow" />
              <div>
                <div className="activity-text">Salary slips generated for April 2025</div>
                <div className="activity-time">3 hours ago</div>
              </div>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Fee Collection Status</div>
          </div>
          <div id="fee-status-chart" style={{ padding: '8px 0' }}>
            {[
              ['Class 5', 78],
              ['Class 6', 62],
              ['Class 7', 91],
              ['Class 8', 55],
            ].map(([label, pct]) => (
              <div key={label}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13,
                    marginBottom: 6,
                  }}
                >
                  <span>{label}</span>
                  <span className="chip yellow">{pct}%</span>
                </div>
                <div className="progress-bar" style={{ marginBottom: 12 }}>
                  <div className="progress-fill" style={{ width: pct + '%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid-3">
        <div
          className="card"
          style={{ textAlign: 'center', cursor: 'pointer' }}
          onClick={() => showPage('admissions')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && showPage('admissions')}
        >
          <div style={{ fontSize: 32, marginBottom: 8 }}>🎓</div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>New Admission</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>Register a student</div>
        </div>
        <div
          className="card"
          style={{ textAlign: 'center', cursor: 'pointer' }}
          onClick={() => showPage('accounts')}
          role="button"
          tabIndex={0}
        >
          <div style={{ fontSize: 32, marginBottom: 8 }}>💰</div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Collect Fee</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>Record fee payment</div>
        </div>
        <div
          className="card"
          style={{ textAlign: 'center', cursor: 'pointer' }}
          onClick={() => showPage('certificates')}
          role="button"
          tabIndex={0}
        >
          <div style={{ fontSize: 32, marginBottom: 8 }}>📜</div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Generate Certificate</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>Issue certificates</div>
        </div>
      </div>
    </div>
  )
}
