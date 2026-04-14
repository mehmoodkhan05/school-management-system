import { useMemo, useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Modal from 'react-bootstrap/Modal'
import { Bar, Doughnut, Line, Pie } from 'react-chartjs-2'
import { useSms, WA_TEMPLATES, getGrade } from '../context/SmsContext.jsx'

/* ---- Admissions ---- */
export function AdmissionsPage() {
  const {
    students,
    openModal,
    changeAdmStatus,
    deleteStudent,
    exportTableCSV,
    classes,
  } = useSms()
  const [q, setQ] = useState('')
  const [fs, setFs] = useState('')
  const [fc, setFc] = useState('')

  const rows = useMemo(() => {
    return students.filter((s) => {
      if (s.struckOff) return false
      if (fs && s.status !== fs) return false
      if (fc && s.class !== fc) return false
      const qq = q.toLowerCase()
      if (qq && !s.name.toLowerCase().includes(qq) && !s.id.toLowerCase().includes(qq) && !s.father.toLowerCase().includes(qq))
        return false
      return true
    })
  }, [students, q, fs, fc])

  return (
    <div className={'page active'} id="page-admissions">
      <div className="page-header">
        <h1>Admission Management</h1>
        <p>Manage student admissions and enrollment</p>
      </div>
      <div className="actions-bar">
        <div className="search-bar">
          <Form.Control
            className="sms-control"
            placeholder="🔍 Search by name, ID..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Form.Select className="sms-control" value={fs} onChange={(e) => setFs(e.target.value)}>
            <option value="">All Status</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Enrolled</option>
          </Form.Select>
          <Form.Select className="sms-control" value={fc} onChange={(e) => setFc(e.target.value)}>
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Form.Select>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant="secondary"
            size="sm"
            className="btn-sm"
            onClick={() =>
              exportTableCSV(
                ['Student ID', 'Name', 'Class', 'Guardian', 'Phone', 'Applied On', 'Status'],
                rows.map((s) => [s.id, s.name, s.class, s.father, s.phone, s.appliedOn, s.status]),
                'admissions',
              )
            }
          >
            ⬇ Export
          </Button>
          <Button className="btn-primary" onClick={() => openModal('adm')}>
            + New Admission
          </Button>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table id="adm-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Class</th>
                <th>Guardian</th>
                <th>Phone</th>
                <th>Applied On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <span className="chip yellow">{s.id}</span>
                    </td>
                    <td>
                      <strong>{s.name}</strong>
                      <br />
                      <small style={{ color: 'var(--text3)' }}>
                        {s.gender} • {s.dob}
                      </small>
                    </td>
                    <td>{s.class}</td>
                    <td>{s.father}</td>
                    <td>{s.phone}</td>
                    <td>{s.appliedOn}</td>
                    <td>
                      <span className={'badge-status badge-' + s.status.toLowerCase()}>{s.status}</span>
                    </td>
                    <td>
                      <div className="table-actions">
                        {s.status === 'Pending' && (
                          <Button size="sm" className="btn-success btn-sm" onClick={() => changeAdmStatus(s.id, 'Approved')}>
                            ✓ Approve
                          </Button>
                        )}
                        {s.status === 'Approved' && (
                          <Button size="sm" className="btn-primary btn-sm" onClick={() => changeAdmStatus(s.id, 'Enrolled')}>
                            Enroll
                          </Button>
                        )}
                        <Button size="sm" variant="danger" className="btn-sm" onClick={() => deleteStudent(s.id)}>
                          🗑
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <div className="emoji">📋</div>
                      <p>No admissions found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ---- Accounts ---- */
export function AccountsPage() {
  const {
    fees,
    feeStructures,
    openModal,
    markFeePaid,
    printFeeReceipt,
    deleteFeeStr,
    enrolledStudents,
    classes,
  } = useSms()
  const [tab, setTab] = useState('fee-collection')
  const [feeQ, setFeeQ] = useState('')
  const [feeClass, setFeeClass] = useState('')
  const [feeStatus, setFeeStatus] = useState('')

  const feeRows = useMemo(() => {
    return fees.filter((f) => {
      if (feeClass && f.class !== feeClass) return false
      if (feeStatus && f.status !== feeStatus) return false
      const qq = feeQ.toLowerCase()
      if (qq && !f.studentName.toLowerCase().includes(qq) && !f.studentId.toLowerCase().includes(qq)) return false
      return true
    })
  }, [fees, feeQ, feeClass, feeStatus])

  const dueAlerts = useMemo(() => {
    return enrolledStudents.filter((s) => {
      const paid = fees.filter((f) => f.studentId === s.id && f.status === 'Paid').length
      return paid < 3
    })
  }, [enrolledStudents, fees])

  const payHistory = useMemo(() => fees.filter((f) => f.status === 'Paid'), [fees])

  return (
    <div className={'page active'} id="page-accounts">
      <div className="page-header">
        <h1>Accounts & Fee Management</h1>
        <p>Track fee collection, dues, and payment history</p>
      </div>
      <div className="tab-buttons">
        {[
          ['fee-collection', '💳 Fee Collection'],
          ['fee-structure', '🏗 Fee Structure'],
          ['payment-history', '📋 Payment History'],
          ['due-alerts', '⚠️ Due Alerts'],
        ].map(([id, label]) => (
          <button key={id} type="button" className={'tab-btn' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'fee-collection' && (
        <div id="acc-tab-fee-collection">
          <div className="actions-bar">
            <div className="search-bar">
              <Form.Control className="sms-control" placeholder="🔍 Search student..." value={feeQ} onChange={(e) => setFeeQ(e.target.value)} />
              <Form.Select className="sms-control" value={feeClass} onChange={(e) => setFeeClass(e.target.value)}>
                <option value="">All Classes</option>
                {classes.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Form.Select>
              <Form.Select className="sms-control" value={feeStatus} onChange={(e) => setFeeStatus(e.target.value)}>
                <option value="">All</option>
                <option>Paid</option>
                <option>Unpaid</option>
              </Form.Select>
            </div>
            <Button className="btn-primary" onClick={() => openModal('fee')}>
              + Collect Fee
            </Button>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Class</th>
                    <th>Month</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Receipt</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {feeRows.length ? (
                    feeRows.map((f) => (
                      <tr key={f.id}>
                        <td>
                          <span className="chip yellow">{f.studentId}</span>
                        </td>
                        <td>{f.studentName}</td>
                        <td>{f.class}</td>
                        <td>{f.month}</td>
                        <td>
                          <strong>₨{f.amount.toLocaleString()}</strong>
                        </td>
                        <td>
                          <span className={'badge-status badge-' + f.status.toLowerCase()}>{f.status}</span>
                        </td>
                        <td>{f.receipt ? <span className="chip">{f.receipt}</span> : '-'}</td>
                        <td>
                          <div className="table-actions">
                            {f.status === 'Unpaid' && (
                              <Button size="sm" className="btn-success btn-sm" onClick={() => markFeePaid(f.id)}>
                                Mark Paid
                              </Button>
                            )}
                            <Button size="sm" variant="secondary" className="btn-sm" onClick={() => printFeeReceipt(f.id)}>
                              🖨
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8}>
                        <div className="empty-state">
                          <div className="emoji">💰</div>
                          <p>No fee records</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {tab === 'fee-structure' && (
        <div id="acc-tab-fee-structure">
          <div className="actions-bar">
            <div />
            <Button className="btn-primary" onClick={() => openModal('feestr')}>
              + Add Fee Structure
            </Button>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Monthly Fee</th>
                    <th>Admission Fee</th>
                    <th>Exam Fee</th>
                    <th>Transport Fee</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {feeStructures.map((f) => (
                    <tr key={f.class}>
                      <td>{f.class}</td>
                      <td>₨{(f.monthly || 0).toLocaleString()}</td>
                      <td>₨{(f.admission || 0).toLocaleString()}</td>
                      <td>₨{(f.exam || 0).toLocaleString()}</td>
                      <td>₨{(f.transport || 0).toLocaleString()}</td>
                      <td>
                        <Button size="sm" variant="danger" className="btn-sm" onClick={() => deleteFeeStr(f.class)}>
                          🗑
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {tab === 'payment-history' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Receipt#</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Month</th>
                  <th>Method</th>
                </tr>
              </thead>
              <tbody>
                {payHistory.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <span className="chip yellow">{f.receipt || 'N/A'}</span>
                    </td>
                    <td>{f.studentName}</td>
                    <td>{f.class}</td>
                    <td>₨{f.amount.toLocaleString()}</td>
                    <td>{f.date}</td>
                    <td>{f.month}</td>
                    <td>{f.method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {tab === 'due-alerts' && (
        <div className="card">
          {dueAlerts.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Class</th>
                    <th>Paid Months</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dueAlerts.map((s) => {
                    const paid = fees.filter((f) => f.studentId === s.id && f.status === 'Paid').length
                    return (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>{s.class}</td>
                        <td>
                          <span className="badge-status badge-unpaid">{paid} months paid</span>
                        </td>
                        <td>
                          <Button size="sm" className="btn-sm" style={{ background: 'var(--warning)', color: '#000' }} onClick={() => openModal('fee')}>
                            Collect
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <div className="emoji">✅</div>
              <p>No due alerts — all fees are up to date!</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ---- Income ---- */
export function IncomePage() {
  const { fees, incomeExtra, exportChartData } = useSms()
  const paidFees = useMemo(() => fees.filter((f) => f.status === 'Paid'), [fees])
  const total = useMemo(
    () => paidFees.reduce((a, f) => a + f.amount, 0) + 15000 + 8500,
    [paidFees],
  )
  const feeSum = paidFees.reduce((a, f) => a + f.amount, 0)

  const ledger = useMemo(() => {
    const all = [
      ...paidFees.map((f) => ({
        date: f.date,
        source: 'Fee',
        desc: f.type + ' — ' + f.studentName,
        amount: f.amount,
      })),
      ...incomeExtra,
    ]
    all.sort((a, b) => new Date(b.date) - new Date(a.date))
    return all
  }, [paidFees, incomeExtra])

  const lineData = {
    labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    datasets: [
      {
        label: 'Income (₨)',
        data: [85000, 92000, 88000, 95000, 102000, total],
        borderColor: '#f5c518',
        backgroundColor: 'rgba(245,197,24,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#f5c518',
        pointRadius: 5,
      },
    ],
  }

  const pieData = {
    labels: ['Fees', 'Donations', 'Transport', 'Other'],
    datasets: [
      {
        data: [feeSum, 15000, 8500, 3000],
        backgroundColor: ['#f5c518', '#52c41a', '#1890ff', '#722ed1'],
        borderWidth: 0,
      },
    ],
  }

  const chartCommon = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#aaa' } } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#aaa' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#aaa', callback: (v) => '₨' + v / 1000 + 'K' } },
    },
  }

  const pieOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: '#aaa', font: { size: 11 } } } },
    scales: { x: { display: false }, y: { display: false } },
  }

  return (
    <div className={'page active'} id="page-income">
      <div className="page-header">
        <h1>Income Report</h1>
        <p>Track and analyse school income</p>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon green">💵</div>
          <div className="stat-value">₨{total.toLocaleString()}</div>
          <div className="stat-label">Total Income (This Month)</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">📈</div>
          <div className="stat-value">₨{feeSum.toLocaleString()}</div>
          <div className="stat-label">Fee Income</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">🎁</div>
          <div className="stat-value">₨15,000</div>
          <div className="stat-label">Donations</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">🚌</div>
          <div className="stat-value">₨8,500</div>
          <div className="stat-label">Transport Income</div>
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Monthly Income Trend</div>
            <Button variant="secondary" size="sm" onClick={exportChartData}>
              ⬇ Export
            </Button>
          </div>
          <div className="chart-container">
            <Line data={lineData} options={chartCommon} />
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Income Sources</div>
          </div>
          <div className="chart-container">
            <Pie data={pieData} options={pieOpts} />
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-header">
          <div className="card-title">Income Ledger</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Form.Select className="sms-control" style={{ maxWidth: 180, fontSize: 12 }}>
              <option>All Months</option>
              <option>January 2025</option>
              <option>February 2025</option>
              <option>March 2025</option>
              <option>April 2025</option>
            </Form.Select>
            <Button variant="secondary" size="sm">
              ⬇ PDF
            </Button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Source</th>
                <th>Description</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((r, i) => (
                <tr key={i}>
                  <td>{r.date}</td>
                  <td>{r.source}</td>
                  <td>{r.desc}</td>
                  <td>
                    <strong>₨{r.amount.toLocaleString()}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ---- Expenditure ---- */
export function ExpenditurePage() {
  const { expenses, fees, openModal, deleteExpense } = useSms()
  const total = expenses.reduce((a, e) => a + e.amount, 0)
  const salaries = expenses.filter((e) => e.category === 'Salaries').reduce((a, e) => a + e.amount, 0)
  const catTotals = useMemo(() => {
    const m = {}
    expenses.forEach((e) => {
      m[e.category] = (m[e.category] || 0) + e.amount
    })
    return m
  }, [expenses])

  const income = fees.filter((f) => f.status === 'Paid').reduce((a, f) => a + f.amount, 0) + 23500

  const doughOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right', labels: { color: '#aaa', font: { size: 11 }, boxWidth: 12 } },
    },
  }

  const barOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#aaa' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#aaa', callback: (v) => '₨' + v / 1000 + 'K' } },
    },
  }

  return (
    <div className={'page active'} id="page-expenditure">
      <div className="page-header">
        <h1>Expenditure Management</h1>
        <p>Track all school expenses</p>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon red">💸</div>
          <div className="stat-value">₨{total.toLocaleString()}</div>
          <div className="stat-label">Total Expenses</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">👨‍💼</div>
          <div className="stat-value">₨{salaries.toLocaleString()}</div>
          <div className="stat-label">Salaries</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">⚡</div>
          <div className="stat-value">₨12,000</div>
          <div className="stat-label">Utilities</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">🔧</div>
          <div className="stat-value">₨8,500</div>
          <div className="stat-label">Maintenance</div>
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Expense Breakdown</div>
          </div>
          <div className="chart-container">
            <Doughnut
              data={{
                labels: Object.keys(catTotals),
                datasets: [{ data: Object.values(catTotals), backgroundColor: ['#ff4d4f', '#1890ff', '#52c41a', '#f5c518', '#722ed1', '#fa8c16'], borderWidth: 0 }],
              }}
              options={doughOpts}
            />
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Profit / Loss</div>
          </div>
          <div className="chart-container">
            <Bar
              data={{
                labels: ['Income', 'Expenses', 'Profit/Loss'],
                datasets: [
                  {
                    data: [income, total, income - total],
                    backgroundColor: [
                      income > 0 ? 'rgba(82,196,26,0.7)' : 'rgba(255,77,79,0.7)',
                      'rgba(255,77,79,0.7)',
                      income - total >= 0 ? 'rgba(245,197,24,0.7)' : 'rgba(255,77,79,0.7)',
                    ],
                    borderRadius: 6,
                  },
                ],
              }}
              options={barOpts}
            />
          </div>
        </div>
      </div>
      <div className="actions-bar">
        <div />
        <Button className="btn-primary" onClick={() => openModal('exp')}>
          + Add Expense
        </Button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id}>
                  <td>{e.date}</td>
                  <td>
                    <span className="chip">{e.category}</span>
                  </td>
                  <td>{e.desc}</td>
                  <td>
                    <strong>₨{e.amount.toLocaleString()}</strong>
                  </td>
                  <td>
                    <Button size="sm" variant="danger" className="btn-sm" onClick={() => deleteExpense(e.id)}>
                      🗑
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ---- WhatsApp ---- */
export function WhatsAppPage() {
  const { waLog, sendWaMessage, showToast } = useSms()
  const [sendTo, setSendTo] = useState('all-parents')
  const [waClass, setWaClass] = useState('Class 5')
  const [templateKey, setTemplateKey] = useState('')
  const [message, setMessage] = useState('')
  const [schedule, setSchedule] = useState('')
  const [preview, setPreview] = useState('')

  const applyTemplate = (key) => {
    setTemplateKey(key)
    if (key && WA_TEMPLATES[key]) setMessage(WA_TEMPLATES[key])
    else setMessage('')
    setPreview('')
  }

  return (
    <div className={'page active'} id="page-whatsapp">
      <div className="page-header">
        <h1>WhatsApp Message Service</h1>
        <p>Send messages to parents and staff</p>
      </div>
      <div className="grid-2">
        <div>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>
              📨 Compose Message
            </div>
            <div className="wa-compose">
              <Form.Group className="form-group">
                <Form.Label>Send To</Form.Label>
                <Form.Select className="sms-control" value={sendTo} onChange={(e) => setSendTo(e.target.value)}>
                  <option value="all-parents">All Parents</option>
                  <option value="class">Specific Class</option>
                  <option value="individual">Individual Parent</option>
                  <option value="staff">All Staff</option>
                </Form.Select>
              </Form.Group>
              {sendTo === 'class' && (
                <Form.Group className="form-group">
                  <Form.Label>Select Class</Form.Label>
                  <Form.Select className="sms-control" value={waClass} onChange={(e) => setWaClass(e.target.value)}>
                    {['Class 5', 'Class 6', 'Class 7', 'Class 8'].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              )}
              <Form.Group className="form-group">
                <Form.Label>Message Template</Form.Label>
                <Form.Select
                  className="sms-control"
                  value={templateKey}
                  onChange={(e) => applyTemplate(e.target.value)}
                >
                  <option value="">Custom Message</option>
                  <option value="fee">Fee Reminder</option>
                  <option value="exam">Exam Schedule</option>
                  <option value="result">Result Announcement</option>
                  <option value="attendance">Attendance Alert</option>
                  <option value="holiday">Holiday Notice</option>
                </Form.Select>
              </Form.Group>
              <Form.Group className="form-group">
                <Form.Label>Message</Form.Label>
                <Form.Control className="sms-control" as="textarea" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your message here..." />
              </Form.Group>
              <Form.Group className="form-group">
                <Form.Label>Schedule (optional)</Form.Label>
                <Form.Control className="sms-control" type="datetime-local" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
              </Form.Group>
              {preview && (
                <div className="wa-preview" style={{ marginTop: 12 }}>
                  <strong>📱 Preview</strong>
                  <br />
                  <br />
                  <span dangerouslySetInnerHTML={{ __html: preview.replace(/\n/g, '<br/>') }} />
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <Button
                  variant="secondary"
                  onClick={() => {
                    if (!message) {
                      showToast('Write a message first', 'warning')
                      return
                    }
                    setPreview(message)
                  }}
                >
                  👁 Preview
                </Button>
                <Button
                  className="btn-primary"
                  onClick={() => {
                    sendWaMessage(message, sendTo)
                    setMessage('')
                    setPreview('')
                  }}
                >
                  📤 Send Now
                </Button>
              </div>
            </div>
          </div>
        </div>
        <div>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Message Templates</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                ['fee', '💰 Fee Reminder', 'Remind parents about pending fee payment'],
                ['exam', '📝 Exam Schedule', 'Send exam timetable to parents'],
                ['result', '📊 Result Ready', 'Notify parents when results are out'],
                ['attendance', '⚠️ Attendance Alert', 'Alert about low attendance'],
              ].map(([k, t, d]) => (
                <div key={k} className="wa-template" onClick={() => applyTemplate(k)} role="button" tabIndex={0}>
                  <strong>{t}</strong>
                  <p style={{ color: 'var(--text2)', fontSize: 12, marginTop: 4 }}>{d}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-header">
              <div className="card-title">📋 Message Log</div>
            </div>
            <div>
              {waLog.slice(0, 8).map((l) => (
                <div key={l.id} className="wa-log-item">
                  <div style={{ flex: 1 }}>
                    <strong>{l.to}</strong>
                    <br />
                    <span style={{ color: 'var(--text2)', fontSize: 12 }}>{l.message.substring(0, 60)}...</span>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div className={'wa-status ' + l.status}>● {l.status}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{l.time}</div>
                  </div>
                </div>
              ))}
              {!waLog.length && (
                <div className="empty-state">
                  <div className="emoji">💬</div>
                  <p>No messages sent yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---- Certificates ---- */
export function CertificatesPage() {
  const { students, downloadCert } = useSms()
  const [certType, setCertType] = useState('character')
  const [studentId, setStudentId] = useState('')
  const [reason, setReason] = useState('')
  const [certDate, setCertDate] = useState(() => new Date().toISOString().split('T')[0])
  const [principal, setPrincipal] = useState('Mr. Asif Khan')
  const [certPreviewOpen, setCertPreviewOpen] = useState(false)

  const stu = useMemo(() => students.find((s) => s.id === studentId), [students, studentId])
  const previewStu = stu || { name: '[Student Name]', class: '[Class]', father: '[Guardian Name]', id: '[ID]' }

  const titles = {
    character: 'Character Certificate',
    leaving: 'Leaving Certificate',
    bonafide: 'Bonafide Certificate',
    achievement: 'Achievement Certificate',
  }
  const bodies = {
    character: `This is to certify that <span class="cert-highlight">${previewStu.name}</span>, S/D of <strong>${previewStu.father}</strong>, bearing Student ID <strong>${previewStu.id}</strong>, has been a student of this school in <strong>${previewStu.class}</strong>. During the period of study, the student has borne <strong>Good Character</strong> and has always been regular and disciplined. We wish him/her all the best for future endeavours.`,
    leaving: `This is to certify that <span class="cert-highlight">${previewStu.name}</span>, S/D of <strong>${previewStu.father}</strong>, bearing Student ID <strong>${previewStu.id}</strong>, was a bonafide student of this institution studying in <strong>${previewStu.class}</strong>. He/She is hereby issued this Leaving Certificate. His/Her conduct and character throughout the period of study was <strong>Excellent</strong>.`,
    bonafide: `This is to certify that <span class="cert-highlight">${previewStu.name}</span>, S/D of <strong>${previewStu.father}</strong>, is a bonafide student of this institution, currently enrolled in <strong>${previewStu.class}</strong>. This certificate is being issued on his/her request <em>${reason || 'for personal record'}</em>.`,
    achievement: `This certificate is proudly awarded to <span class="cert-highlight">${previewStu.name}</span> of <strong>${previewStu.class}</strong> in recognition of outstanding achievement and excellence. This honour is bestowed in appreciation of their dedication, hard work and exceptional performance.`,
  }

  const certPreviewInnerHtml = `<div class="cert-border">
      <div style="font-size:36px;margin-bottom:8px">🏫</div>
      <div class="cert-school">EDUCORE HIGH SCHOOL</div>
      <div style="font-size:11px;color:#666;margin-bottom:4px">Excellence in Education Since 2000</div>
      <div style="font-size:11px;color:#666;margin-bottom:16px">Mingora, Swat, Pakistan | Ph: 0946-123456</div>
      <div class="cert-title">${titles[certType] || 'Certificate'}</div>
      <div class="cert-body">${bodies[certType] || ''}</div>
      <div style="margin-top:16px;font-size:12px;color:#666">Date of Issue: <strong>${certDate}</strong></div>
      <div class="cert-sigs">
        <div class="cert-sig"><div class="cert-sig-line"></div><p>${principal}</p><p style="font-size:10px">Principal</p></div>
        <div class="cert-sig"><div style="width:60px;height:60px;border:1px dashed #999;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;color:#999;margin:0 auto 6px">STAMP</div></div>
        <div class="cert-sig"><div class="cert-sig-line"></div><p>Class Teacher</p><p style="font-size:10px">Signature</p></div>
      </div>
    </div>`

  return (
    <div className={'page active'} id="page-certificates">
      <Modal
        show={certPreviewOpen}
        onHide={() => setCertPreviewOpen(false)}
        size="xl"
        centered
        scrollable
        contentClassName="border-secondary"
      >
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Certificate preview</Modal.Title>
        </Modal.Header>
        <Modal.Body className="cert-modal-body">
          <div className="cert-preview" dangerouslySetInnerHTML={{ __html: certPreviewInnerHtml }} />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setCertPreviewOpen(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="page-header">
        <h1>Certificate Generator</h1>
        <p>Generate and download official certificates</p>
      </div>
      <div className="card" style={{ maxWidth: 560 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>
          📋 Certificate Details
        </div>
        <Form.Group className="form-group">
          <Form.Label>Certificate Type</Form.Label>
          <Form.Select className="sms-control" value={certType} onChange={(e) => setCertType(e.target.value)}>
            <option value="character">Character Certificate</option>
            <option value="leaving">Leaving Certificate</option>
            <option value="bonafide">Bonafide Certificate</option>
            <option value="achievement">Achievement Certificate</option>
          </Form.Select>
        </Form.Group>
        <Form.Group className="form-group">
          <Form.Label>Select Student</Form.Label>
          <Form.Select className="sms-control" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">-- Select Student --</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} — {s.name} ({s.class})
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        <Form.Group className="form-group">
          <Form.Label>Reason / Purpose</Form.Label>
          <Form.Control className="sms-control" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. For school admission purpose" />
        </Form.Group>
        <Form.Group className="form-group">
          <Form.Label>Issue Date</Form.Label>
          <Form.Control className="sms-control" type="date" value={certDate} onChange={(e) => setCertDate(e.target.value)} />
        </Form.Group>
        <Form.Group className="form-group">
          <Form.Label>Principal Name</Form.Label>
          <Form.Control className="sms-control" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
        </Form.Group>
        <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={() => setCertPreviewOpen(true)}>
            👁 Preview
          </Button>
          <Button className="btn-primary" onClick={() => downloadCert(certType, stu, certDate, principal)}>
            ⬇ Download PDF
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ---- Transport ---- */
export function TransportPage() {
  const { routes, drivers, enrolledStudents, openModal, deleteRoute, deleteDriver } = useSms()
  const [tab, setTab] = useState('routes')

  return (
    <div className={'page active'} id="page-transport">
      <div className="page-header">
        <h1>Transport Management</h1>
        <p>Manage bus routes, drivers and student assignments</p>
      </div>
      <div className="tab-buttons">
        {[
          ['routes', '🗺 Routes'],
          ['drivers', '👷 Drivers & Vehicles'],
          ['assignments', '👨‍🎓 Student Assignments'],
        ].map(([id, label]) => (
          <button key={id} type="button" className={'tab-btn' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'routes' && (
        <div>
          <div className="actions-bar">
            <div />
            <Button className="btn-primary" onClick={() => openModal('route')}>
              + Add Route
            </Button>
          </div>
          <div id="routes-list">
            {routes.length ? (
              routes.map((r) => (
                <div key={r.id} className="route-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong style={{ fontSize: 14 }}>{r.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
                        🕐 Departure: {r.time} &nbsp;|&nbsp; 💰 Monthly Fee: ₨{(r.fee || 0).toLocaleString()}
                      </div>
                    </div>
                    <Button size="sm" variant="danger" className="btn-sm" onClick={() => deleteRoute(r.id)}>
                      🗑
                    </Button>
                  </div>
                  <div className="route-stops">
                    {r.stops.map((s, i) => (
                      <div key={i} className="route-stop">
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <div className="emoji">🚌</div>
                <p>No routes added yet</p>
              </div>
            )}
          </div>
        </div>
      )}
      {tab === 'drivers' && (
        <div>
          <div className="actions-bar">
            <div />
            <Button className="btn-primary" onClick={() => openModal('driver')}>
              + Add Driver
            </Button>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Driver Name</th>
                    <th>CNIC</th>
                    <th>Contact</th>
                    <th>Vehicle No.</th>
                    <th>Route</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.length ? (
                    drivers.map((d) => (
                      <tr key={d.id}>
                        <td>{d.name}</td>
                        <td>{d.cnic}</td>
                        <td>{d.contact}</td>
                        <td>
                          <span className="chip">{d.vehicle}</span>
                        </td>
                        <td>{d.route || 'Unassigned'}</td>
                        <td>
                          <Button size="sm" variant="danger" className="btn-sm" onClick={() => deleteDriver(d.id)}>
                            🗑
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6}>
                        <div className="empty-state">
                          <div className="emoji">👷</div>
                          <p>No drivers added</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {tab === 'assignments' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Route</th>
                  <th>Stop</th>
                  <th>Transport Fee</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {enrolledStudents.slice(0, 5).map((s, i) => {
                  const r = routes[i % routes.length] || { name: 'N/A', stops: [], fee: 0 }
                  return (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.class}</td>
                      <td>{r.name}</td>
                      <td>{r.stops[1] || 'Main Stop'}</td>
                      <td>₨{r.fee.toLocaleString()}</td>
                      <td>
                        <span className="badge-status badge-active">Active</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

/* ---- Struck off ---- */
export function StruckOffPage() {
  const { struckoff, openModal, restoreStudent } = useSms()
  const [q, setQ] = useState('')
  const rows = useMemo(
    () => struckoff.filter((s) => !q || s.studentName.toLowerCase().includes(q.toLowerCase())),
    [struckoff, q],
  )

  return (
    <div className={'page active'} id="page-struckoff">
      <div className="page-header">
        <h1>Struck Off Management</h1>
        <p>Manage struck off students</p>
      </div>
      <div className="actions-bar">
        <div className="search-bar">
          <Form.Control className="sms-control" placeholder="🔍 Search..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Button variant="danger" onClick={() => openModal('so')}>
          ❌ Mark Struck Off
        </Button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Class</th>
                <th>Date</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((s) => (
                  <tr key={s.studentId + s.date}>
                    <td>
                      <span className="chip yellow">{s.studentId}</span>
                    </td>
                    <td>{s.studentName}</td>
                    <td>{s.class}</td>
                    <td>{s.date}</td>
                    <td>{s.reason}</td>
                    <td>
                      <span className="badge-status badge-struckoff">{s.status}</span>
                    </td>
                    <td>
                      <Button size="sm" className="btn-success btn-sm" onClick={() => restoreStudent(s.studentId)}>
                        ↩ Restore
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="emoji">✅</div>
                      <p>No struck off students</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ---- Exams ---- */
export function ExamsPage() {
  const {
    exams,
    marks,
    enrolledStudents,
    openModal,
    deleteExam,
    saveMarks,
    printResultCard,
    showToast,
  } = useSms()
  const [tab, setTab] = useState('schedule')
  const [marksExamId, setMarksExamId] = useState('')
  const [marksClassShow, setMarksClassShow] = useState('')
  const [markInputs, setMarkInputs] = useState({})
  const [resultExamId, setResultExamId] = useState('')
  const [resultStudentFilter, setResultStudentFilter] = useState('')
  const [resultModalHtml, setResultModalHtml] = useState('')
  const [resultModalOpen, setResultModalOpen] = useState(false)

  const examById = (id) => exams.find((e) => e.id === id)

  const loadMarksForExam = (examId) => {
    setMarksExamId(examId)
    if (!examId) {
      setMarksClassShow('')
      setMarkInputs({})
      return
    }
    const ex = examById(examId)
    if (!ex) return
    setMarksClassShow(ex.class)
    const studentsInClass = enrolledStudents.filter((s) => s.class === ex.class)
    const md = marks[examId] || []
    const next = {}
    studentsInClass.forEach((s) => {
      const m = md.find((x) => x.studentId === s.id)
      next[s.id] = m ? String(m.obtained) : ''
    })
    setMarkInputs(next)
  }

  const persistMarks = () => {
    if (!marksExamId) {
      showToast('Select an exam first', 'error')
      return
    }
    const ex = examById(marksExamId)
    if (!ex) return
    const studentsInClass = enrolledStudents.filter((s) => s.class === ex.class)
    const rows = studentsInClass
      .map((s) => {
        const v = markInputs[s.id]
        if (v === '' || v == null) return null
        return { studentId: s.id, studentName: s.name, obtained: parseFloat(v) || 0 }
      })
      .filter(Boolean)
    saveMarks(marksExamId, rows)
  }

  const resultRows = useMemo(() => {
    if (!resultExamId) return []
    const ex = examById(resultExamId)
    if (!ex) return []
    let md = marks[resultExamId] || []
    if (resultStudentFilter) md = md.filter((m) => m.studentId === resultStudentFilter)
    return md.map((m) => {
      const pct = ((m.obtained / ex.total) * 100).toFixed(1)
      const pass = m.obtained >= ex.passing
      return { ...m, pct, pass, ex }
    })
  }, [resultExamId, resultStudentFilter, marks, exams])

  const openResultModal = () => {
    const ex = examById(resultExamId)
    const md = marks[resultExamId] || []
    if (!resultExamId || !ex) {
      showToast('Select exam first', 'error')
      return
    }
    if (!md.length) {
      showToast('No marks data available', 'error')
      return
    }
    const rows = md
      .map((m) => {
        const pct = ((m.obtained / ex.total) * 100).toFixed(1)
        const pass = m.obtained >= ex.passing
        return `<tr style="border-bottom:1px solid #eee"><td style="padding:6px 10px">${m.studentName}</td><td style="padding:6px 10px">${m.obtained}</td><td style="padding:6px 10px">${ex.total}</td><td style="padding:6px 10px">${pct}%</td><td style="padding:6px 10px;font-weight:700">${getGrade(+pct)}</td><td style="padding:6px 10px;color:${pass ? '#52c41a' : '#ff4d4f'}">${pass ? 'Pass' : 'Fail'}</td></tr>`
      })
      .join('')
    setResultModalHtml(`<div class="result-card">
    <div class="result-header">
      <div style="font-size:18px;font-weight:700">EduCore High School</div>
      <div style="font-size:12px;color:#666">${ex.type} — ${ex.class} — ${ex.subject}</div>
      <div style="font-size:11px;color:#999">Date: ${ex.date}</div>
    </div>
    <table class="result-table"><thead><tr><th>Student</th><th>Obtained</th><th>Total</th><th>%</th><th>Grade</th><th>Result</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="result-footer"><span>Total Marks: ${ex.total}</span><span>Passing Marks: ${ex.passing}</span><span>Students: ${md.length}</span></div>
  </div>`)
    setResultModalOpen(true)
  }

  return (
    <div className={'page active'} id="page-exams">
      <Modal show={resultModalOpen} onHide={() => setResultModalOpen(false)} centered size="lg" contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Result Card</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div dangerouslySetInnerHTML={{ __html: resultModalHtml }} />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setResultModalOpen(false)}>
            Close
          </Button>
          <Button className="btn-primary" onClick={() => printResultCard(examById(resultExamId), marks[resultExamId] || [])}>
            🖨 Print PDF
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="page-header">
        <h1>Exam Management</h1>
        <p>Create exams, enter marks, generate result cards</p>
      </div>
      <div className="tab-buttons">
        {[
          ['schedule', '📅 Schedule'],
          ['marks', '✏️ Enter Marks'],
          ['results', '📊 Results'],
        ].map(([id, label]) => (
          <button key={id} type="button" className={'tab-btn' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'schedule' && (
        <div>
          <div className="actions-bar">
            <div />
            <Button className="btn-primary" onClick={() => openModal('exam')}>
              + Schedule Exam
            </Button>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Exam Type</th>
                    <th>Class</th>
                    <th>Subject</th>
                    <th>Date</th>
                    <th>Total Marks</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {exams.length ? (
                    exams.map((e) => (
                      <tr key={e.id}>
                        <td>
                          <span className="chip">{e.type}</span>
                        </td>
                        <td>{e.class}</td>
                        <td>{e.subject}</td>
                        <td>{e.date}</td>
                        <td>{e.total}</td>
                        <td>
                          <div className="table-actions">
                            <Button
                              size="sm"
                              variant="secondary"
                              className="btn-sm"
                              onClick={() => {
                                setTab('marks')
                                loadMarksForExam(e.id)
                              }}
                            >
                              Enter Marks
                            </Button>
                            <Button size="sm" variant="danger" className="btn-sm" onClick={() => deleteExam(e.id)}>
                              🗑
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6}>
                        <div className="empty-state">
                          <div className="emoji">📝</div>
                          <p>No exams scheduled</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {tab === 'marks' && (
        <div className="card">
          <div className="form-row" style={{ marginBottom: 16 }}>
            <Form.Group className="form-group">
              <Form.Label>Select Exam</Form.Label>
              <Form.Select className="sms-control" value={marksExamId} onChange={(e) => loadMarksForExam(e.target.value)}>
                <option value="">-- Select Exam --</option>
                {exams.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.type} — {e.class} — {e.subject} ({e.date})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Class</Form.Label>
              <Form.Control className="sms-control" readOnly value={marksClassShow} placeholder="Auto-filled" />
            </Form.Group>
          </div>
          {marksExamId && examById(marksExamId) && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Obtained (/ {examById(marksExamId).total})</th>
                  </tr>
                </thead>
                <tbody>
                  {enrolledStudents
                    .filter((s) => s.class === examById(marksExamId).class)
                    .map((s) => (
                      <tr key={s.id}>
                        <td>{s.id}</td>
                        <td>{s.name}</td>
                        <td>
                          <Form.Control
                            className="sms-control"
                            type="number"
                            style={{ maxWidth: 100 }}
                            min={0}
                            max={examById(marksExamId).total}
                            value={markInputs[s.id] ?? ''}
                            onChange={(e) => setMarkInputs((prev) => ({ ...prev, [s.id]: e.target.value }))}
                          />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
          <Button className="btn-primary" style={{ marginTop: 12 }} onClick={persistMarks}>
            💾 Save Marks
          </Button>
        </div>
      )}
      {tab === 'results' && (
        <div className="card">
          <div className="form-row" style={{ marginBottom: 16 }}>
            <Form.Group className="form-group">
              <Form.Label>Select Exam</Form.Label>
              <Form.Select className="sms-control" value={resultExamId} onChange={(e) => setResultExamId(e.target.value)}>
                <option value="">-- Select Exam --</option>
                {exams.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.type} — {e.class} — {e.subject} ({e.date})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Filter Student</Form.Label>
              <Form.Select className="sms-control" value={resultStudentFilter} onChange={(e) => setResultStudentFilter(e.target.value)}>
                <option value="">All Students</option>
                {enrolledStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </div>
          {resultExamId && resultRows.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Obtained</th>
                    <th>Total</th>
                    <th>%</th>
                    <th>Grade</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {resultRows.map((r) => (
                    <tr key={r.studentId}>
                      <td>{r.studentName}</td>
                      <td>{r.obtained}</td>
                      <td>{r.ex.total}</td>
                      <td>{r.pct}%</td>
                      <td>
                        <strong>{getGrade(+r.pct)}</strong>
                      </td>
                      <td>
                        <span className={'badge-status ' + (r.pass ? 'badge-approved' : 'badge-struckoff')}>{r.pass ? 'Pass' : 'Fail'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : resultExamId ? (
            <div className="empty-state">
              <div className="emoji">📊</div>
              <p>No marks entered for this exam</p>
            </div>
          ) : null}
          <Button className="btn-primary" style={{ marginTop: 12 }} onClick={openResultModal}>
            🖨 Generate Result Card
          </Button>
        </div>
      )}
    </div>
  )
}

/* ---- ID Cards ---- */
export function IDCardsPage() {
  const { students, staff, printIDCard } = useSms()
  const [cardType, setCardType] = useState('student')
  const [studentId, setStudentId] = useState('')
  const [staffId, setStaffId] = useState('')
  const [session, setSession] = useState('2024-2025')
  const [idPreviewOpen, setIdPreviewOpen] = useState(false)

  const stu = students.find((s) => s.id === studentId)
  const stf = staff.find((s) => s.id === staffId)

  const p = (() => {
    const type = cardType
    const sess = session
    let name = '[Name]',
      cls = '[Class]',
      roll = '[Roll No]',
      emg = '[Emergency]',
      desig = '[Designation]',
      id = '[ID]'
    if (type === 'student' && studentId && stu) {
      name = stu.name
      cls = stu.class
      id = stu.id
      emg = stu.phone
      roll = stu.id.replace('STD-', '')
    } else if (type === 'staff' && staffId && stf) {
      name = stf.name
      desig = stf.role
      id = stf.id
      emg = stf.contact
    }
    return { name, cls, roll, emg, desig, id, type, sess }
  })()

  return (
    <div className={'page active'} id="page-idcards">
      <Modal
        show={idPreviewOpen}
        onHide={() => setIdPreviewOpen(false)}
        centered
        dialogClassName="id-card-modal-dialog"
        contentClassName="border-secondary"
      >
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>ID card preview</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div style={{ display: 'flex', justifyContent: 'center', padding: 10 }}>
            <div className="id-card-preview">
              <div className="id-card-header">
                <div className="school-name">🏫 EDUCORE HIGH SCHOOL</div>
                <div className="school-sub">Mingora, Swat, Pakistan</div>
                <div style={{ fontSize: 9, color: 'rgba(245,197,24,0.7)', marginTop: 4 }}>{p.type === 'student' ? 'STUDENT ID CARD' : 'STAFF ID CARD'}</div>
              </div>
              <div className="id-card-body">
                <div className="id-card-photo">{p.type === 'student' ? '👤' : '👨‍💼'}</div>
                <div className="id-card-info">
                  <div className="name">{p.name}</div>
                  {p.type === 'student' ? (
                    <>
                      <div className="detail">📚 {p.cls}</div>
                      <div className="detail">🔢 Roll No: {p.roll}</div>
                      <div className="detail">📱 Emergency: {p.emg}</div>
                    </>
                  ) : (
                    <>
                      <div className="detail">💼 {p.desig}</div>
                      <div className="detail">🆔 {p.id}</div>
                      <div className="detail">📱 {p.emg}</div>
                    </>
                  )}
                </div>
              </div>
              <div className="id-card-footer">
                <div className="id-card-barcode">||| ||| || ||| || || |||</div>
                <div className="id-card-session">Session: {p.sess}</div>
              </div>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setIdPreviewOpen(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="page-header">
        <h1>ID Card Management</h1>
        <p>Generate and print student & staff ID cards</p>
      </div>
      <div className="card" style={{ maxWidth: 560 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>
          🪪 ID Card Generator
        </div>
        <Form.Group className="form-group">
          <Form.Label>Card Type</Form.Label>
          <Form.Select className="sms-control" value={cardType} onChange={(e) => setCardType(e.target.value)}>
            <option value="student">Student</option>
            <option value="staff">Staff</option>
          </Form.Select>
        </Form.Group>
        {cardType === 'student' && (
          <Form.Group className="form-group">
            <Form.Label>Select Student</Form.Label>
            <Form.Select className="sms-control" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              <option value="">-- Select --</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        )}
        {cardType === 'staff' && (
          <Form.Group className="form-group">
            <Form.Label>Select Staff</Form.Label>
            <Form.Select className="sms-control" value={staffId} onChange={(e) => setStaffId(e.target.value)}>
              <option value="">-- Select --</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        )}
        <Form.Group className="form-group">
          <Form.Label>Session Year</Form.Label>
          <Form.Control className="sms-control" value={session} onChange={(e) => setSession(e.target.value)} />
        </Form.Group>
        <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={() => setIdPreviewOpen(true)}>
            👁 Preview
          </Button>
          <Button className="btn-primary" onClick={() => printIDCard(cardType, stu, stf, session)}>
            🖨 Print / PDF
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ---- Staff ---- */
export function StaffPage() {
  const { staff, openModal, deleteStaff } = useSms()
  const [q, setQ] = useState('')
  const [rf, setRf] = useState('')
  const rows = useMemo(() => {
    return staff.filter((s) => {
      if (rf && s.role !== rf) return false
      const qq = q.toLowerCase()
      if (qq && !s.name.toLowerCase().includes(qq) && !(s.cnic || '').includes(q)) return false
      return true
    })
  }, [staff, q, rf])

  return (
    <div className={'page active'} id="page-staff">
      <div className="page-header">
        <h1>Staff Management</h1>
        <p>Manage all school staff profiles</p>
      </div>
      <div className="actions-bar">
        <div className="search-bar">
          <Form.Control className="sms-control" placeholder="🔍 Search staff..." value={q} onChange={(e) => setQ(e.target.value)} />
          <Form.Select className="sms-control" value={rf} onChange={(e) => setRf(e.target.value)}>
            <option value="">All Roles</option>
            <option>Teacher</option>
            <option>Admin</option>
            <option>Accountant</option>
            <option>Driver</option>
            <option>Peon</option>
            <option>Guard</option>
          </Form.Select>
        </div>
        <Button className="btn-primary" onClick={() => openModal('staff')}>
          + Add Staff
        </Button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Staff ID</th>
                <th>Name</th>
                <th>Role</th>
                <th>CNIC</th>
                <th>Contact</th>
                <th>Subjects</th>
                <th>Joining Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <span className="chip yellow">{s.id}</span>
                    </td>
                    <td>
                      <strong>{s.name}</strong>
                    </td>
                    <td>
                      <span className="chip">{s.role}</span>
                    </td>
                    <td>{s.cnic || '-'}</td>
                    <td>{s.contact || '-'}</td>
                    <td>{s.subjects || '-'}</td>
                    <td>{s.join || '-'}</td>
                    <td>
                      <Button size="sm" variant="danger" className="btn-sm" onClick={() => deleteStaff(s.id)}>
                        🗑
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <div className="emoji">👨‍🏫</div>
                      <p>No staff found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ---- Salary ---- */
export function SalaryPage() {
  const { salary, staff, markSalPaid, generateAllSlips, exportTableCSV, printSlipPDF } = useSms()
  const [tab, setTab] = useState('monthly')
  const [slipStaff, setSlipStaff] = useState('')
  const [slipMonth, setSlipMonth] = useState('April 2025')
  const [slipHtml, setSlipHtml] = useState('')
  const [slipOpen, setSlipOpen] = useState(false)

  const salPaid = salary.filter((s) => s.status === 'Paid')

  const showSlip = (staffId) => {
    const s = salary.find((x) => x.staffId === staffId)
    if (!s) return
    setSlipHtml(`<div class="salary-slip">
    <div class="salary-header"><div style="font-size:18px;font-weight:700">EduCore High School</div><div style="font-size:12px;color:#666">Salary Slip — ${s.month}</div></div>
    <div class="salary-body">
      <div class="salary-row"><span>Employee Name:</span><strong>${s.staffName}</strong></div>
      <div class="salary-row"><span>Staff ID:</span><strong>${s.staffId}</strong></div>
      <div class="salary-row"><span>Designation:</span><strong>${s.role}</strong></div>
      <div class="salary-row"><span>Month:</span><strong>${s.month}</strong></div>
      <div style="margin:12px 0;border-top:1px solid #ddd;padding-top:12px">
        <div class="salary-row"><span>Basic Salary:</span><span>₨ ${s.basic.toLocaleString()}</span></div>
        <div class="salary-row" style="color:green"><span>Bonus / Incentive:</span><span>+ ₨ ${s.bonus.toLocaleString()}</span></div>
        <div class="salary-row" style="color:red"><span>Deductions:</span><span>- ₨ ${s.deduction.toLocaleString()}</span></div>
      </div>
      <div class="salary-total"><span>Net Salary:</span><span>₨ ${s.net.toLocaleString()}</span></div>
      <div style="margin-top:16px;font-size:11px;color:#999;text-align:center">Status: ${s.status} ${s.paidOn ? 'on ' + s.paidOn : ''}</div>
    </div>
  </div>`)
    setSlipOpen(true)
  }

  return (
    <div className={'page active'} id="page-salary">
      <Modal show={slipOpen} onHide={() => setSlipOpen(false)} centered contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Salary Slip</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div dangerouslySetInnerHTML={{ __html: slipHtml }} />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setSlipOpen(false)}>
            Close
          </Button>
          <Button
            className="btn-primary"
            onClick={() => {
              printSlipPDF()
              setSlipOpen(false)
            }}
          >
            🖨 Print PDF
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="page-header">
        <h1>Salary Management</h1>
        <p>Manage staff salaries, slips and payroll</p>
      </div>
      <div className="tab-buttons">
        {[
          ['monthly', '💵 Monthly Payroll'],
          ['history', '📋 Salary History'],
          ['slips', '🖨 Salary Slips'],
        ].map(([id, label]) => (
          <button key={id} type="button" className={'tab-btn' + (tab === id ? ' active' : '')} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'monthly' && (
        <div>
          <div className="actions-bar">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Form.Select className="sms-control" style={{ maxWidth: 200 }} defaultValue="April 2025">
                <option>January 2025</option>
                <option>February 2025</option>
                <option>March 2025</option>
                <option>April 2025</option>
              </Form.Select>
              <Button variant="secondary" size="sm">
                Load
              </Button>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  exportTableCSV(
                    ['Staff ID', 'Name', 'Role', 'Basic', 'Bonus', 'Deduction', 'Net', 'Status'],
                    salary.map((s) => [s.staffId, s.staffName, s.role, s.basic, s.bonus, s.deduction, s.net, s.status]),
                    'payroll',
                  )
                }
              >
                ⬇ Export
              </Button>
              <Button className="btn-primary" onClick={generateAllSlips}>
                🖨 Generate All Slips
              </Button>
            </div>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Staff ID</th>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Basic Salary</th>
                    <th>Bonus</th>
                    <th>Deduction</th>
                    <th>Net Salary</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {salary.map((s) => (
                    <tr key={s.staffId}>
                      <td>
                        <span className="chip yellow">{s.staffId}</span>
                      </td>
                      <td>{s.staffName}</td>
                      <td>{s.role}</td>
                      <td>₨{s.basic.toLocaleString()}</td>
                      <td style={{ color: 'var(--success)' }}>+₨{s.bonus.toLocaleString()}</td>
                      <td style={{ color: 'var(--danger)' }}>-₨{s.deduction.toLocaleString()}</td>
                      <td>
                        <strong>₨{s.net.toLocaleString()}</strong>
                      </td>
                      <td>
                        <span className={'badge-status badge-' + (s.status === 'Paid' ? 'paid' : 'unpaid')}>{s.status}</span>
                      </td>
                      <td>
                        <div className="table-actions">
                          {s.status === 'Unpaid' && (
                            <Button size="sm" className="btn-success btn-sm" onClick={() => markSalPaid(s.staffId)}>
                              Pay
                            </Button>
                          )}
                          <Button size="sm" variant="secondary" className="btn-sm" onClick={() => showSlip(s.staffId)}>
                            🖨 Slip
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {tab === 'history' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Staff</th>
                  <th>Month</th>
                  <th>Basic</th>
                  <th>Bonus</th>
                  <th>Deduction</th>
                  <th>Net</th>
                  <th>Paid On</th>
                </tr>
              </thead>
              <tbody>
                {salPaid.map((s) => (
                  <tr key={s.staffId + s.month}>
                    <td>{s.staffName}</td>
                    <td>{s.month}</td>
                    <td>₨{s.basic.toLocaleString()}</td>
                    <td>₨{s.bonus.toLocaleString()}</td>
                    <td>₨{s.deduction.toLocaleString()}</td>
                    <td>
                      <strong>₨{s.net.toLocaleString()}</strong>
                    </td>
                    <td>{s.paidOn || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {tab === 'slips' && (
        <div>
          <div className="form-row" style={{ marginBottom: 20 }}>
            <Form.Group className="form-group">
              <Form.Label>Select Staff</Form.Label>
              <Form.Select className="sms-control" value={slipStaff} onChange={(e) => setSlipStaff(e.target.value)}>
                <option value="">-- Select Staff --</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Month</Form.Label>
              <Form.Select className="sms-control" value={slipMonth} onChange={(e) => setSlipMonth(e.target.value)}>
                <option>January 2025</option>
                <option>February 2025</option>
                <option>March 2025</option>
                <option>April 2025</option>
              </Form.Select>
            </Form.Group>
          </div>
          <Button
            className="btn-primary"
            onClick={() => {
              if (!slipStaff) return
              showSlip(slipStaff)
            }}
          >
            👁 Preview & Print Slip
          </Button>
        </div>
      )}
    </div>
  )
}

/* ---- Roll numbers ---- */
export function RollNumbersPage() {
  const { enrolledStudents, rollNumbers, generateRollNumbers, exportTableCSV, classes } = useSms()
  const [cls, setCls] = useState('')
  const [sort, setSort] = useState('name')

  const rows = useMemo(() => {
    let list = enrolledStudents.filter((s) => !cls || s.class === cls)
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [enrolledStudents, cls, sort])

  return (
    <div className={'page active'} id="page-roll-numbers">
      <div className="page-header">
        <h1>Roll Number Generator</h1>
        <p>Auto-generate and manage roll numbers per class</p>
      </div>
      <div className="actions-bar">
        <div className="search-bar">
          <Form.Select className="sms-control" value={cls} onChange={(e) => setCls(e.target.value)}>
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Form.Select>
          <Form.Select className="sms-control" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">Sort by Name</option>
            <option value="admission">Sort by Admission Order</option>
          </Form.Select>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportTableCSV(
                ['Roll No.', 'Student ID', 'Name', 'Class', 'Gender'],
                rows.map((s) => [rollNumbers[s.id]?.roll ?? '-', s.id, s.name, s.class, s.gender]),
                'rollnumbers',
              )
            }
          >
            ⬇ Export
          </Button>
          <Button className="btn-primary" onClick={() => generateRollNumbers(cls, sort)}>
            🔄 Generate Roll Numbers
          </Button>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Roll No.</th>
                <th>Student ID</th>
                <th>Name</th>
                <th>Class</th>
                <th>Gender</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <span className="chip yellow">{rollNumbers[s.id]?.roll ?? '-'}</span>
                    </td>
                    <td>{s.id}</td>
                    <td>{s.name}</td>
                    <td>{s.class}</td>
                    <td>{s.gender}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <div className="emoji">🔢</div>
                      <p>No students found — generate roll numbers first</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
