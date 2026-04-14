import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import { jsPDF } from 'jspdf'
import { DB, seedData } from '../db.js'

const SmsContext = createContext(null)

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  admissions: 'Admissions',
  accounts: 'Accounts & Fees',
  income: 'Income Report',
  expenditure: 'Expenditure',
  whatsapp: 'WhatsApp Service',
  certificates: 'Certificates',
  transport: 'Transport',
  struckoff: 'Struck Off',
  exams: 'Exam Management',
  idcards: 'ID Cards',
  staff: 'Staff Management',
  salary: 'Salary Management',
  'roll-numbers': 'Roll Numbers',
}

export const WA_TEMPLATES = {
  fee: "Dear Parent, this is a reminder that the monthly fee for your child is due. Kindly pay by the 10th of this month to avoid late charges. Thank you.\n— EduCore School Management",
  exam: "Dear Parent, the upcoming exam schedule is as follows. Please ensure your child is well-prepared. Timetable will be shared shortly.\n— EduCore School Management",
  result:
    "Dear Parent, the exam results for your child are now ready. Please visit the school office or check the school portal to view the result card.\n— EduCore School Management",
  attendance:
    "Dear Parent, we would like to inform you that your child's attendance has been below the required threshold. Please ensure regular attendance.\n— EduCore School Management",
  holiday:
    'Dear Parent, the school will remain closed on [DATE] due to [REASON]. Classes will resume on [DATE]. Regards,\n— EduCore School Management',
}

function buildSnapshot() {
  return {
    students: DB.get('students'),
    staff: DB.get('staff'),
    fees: DB.get('fees'),
    expenses: DB.get('expenses'),
    feeStructures: DB.get('feeStructures'),
    routes: DB.get('routes'),
    drivers: DB.get('drivers'),
    exams: DB.get('exams'),
    marks: DB.getObj('marks', {}),
    waLog: DB.get('waLog'),
    salary: DB.get('salary'),
    struckoff: DB.get('struckoff'),
    incomeExtra: DB.get('incomeExtra'),
    rollNumbers: DB.getObj('rollNumbers', {}),
  }
}

export function SmsProvider({ children }) {
  const [tick, setTick] = useState(0)
  const [loggedIn, setLoggedIn] = useState(false)
  const [userName, setUserName] = useState('')
  const [role, setRole] = useState('Admin')
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [modal, setModal] = useState(null)
  const [toasts, setToasts] = useState([])
  const [topbarDate, setTopbarDate] = useState('')

  const refresh = useCallback(() => setTick((t) => t + 1), [])

  const showToast = useCallback((msg, type = 'info') => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { id, msg, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3800)
  }, [])

  const login = useCallback(
    (username, password, loginRole) => {
      const creds = { admin: 'admin123', staff: 'staff123', teacher: 'teacher123' }
      if (!username || !password) {
        showToast('Please enter credentials', 'warning')
        return false
      }
      if (creds[username] && creds[username] === password) {
        seedData()
        setUserName(username.charAt(0).toUpperCase() + username.slice(1))
        setRole(loginRole)
        setLoggedIn(true)
        setTopbarDate(
          new Date().toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          }),
        )
        setActivePage('dashboard')
        refresh()
        showToast('Welcome back, ' + username + '! 👋', 'success')
        return true
      }
      showToast('Invalid credentials', 'error')
      return false
    },
    [refresh, showToast],
  )

  const logout = useCallback(() => {
    setLoggedIn(false)
    showToast('Logged out successfully', 'info')
  }, [showToast])

  const showPage = useCallback(
    (page) => {
      setActivePage(page)
      setSidebarOpen(false)
      refresh()
    },
    [refresh],
  )

  const openModal = useCallback((id) => setModal(id), [])
  const closeModal = useCallback(() => setModal(null), [])

  const snapshot = useMemo(() => buildSnapshot(), [tick])

  const enrolledStudents = useMemo(
    () => snapshot.students.filter((s) => !s.struckOff && s.status === 'Enrolled'),
    [snapshot.students],
  )

  const classes = useMemo(() => {
    const set = new Set(snapshot.students.filter((s) => !s.struckOff).map((s) => s.class))
    return [...set].sort()
  }, [snapshot.students])

  const saveAdmission = useCallback(
    (form) => {
      const name = form.name?.trim()
      if (!name) {
        showToast('Student name is required', 'error')
        return
      }
      const students = DB.get('students')
      const newId = 'STD-' + String(students.length + 1).padStart(3, '0')
      students.push({
        id: newId,
        name,
        dob: form.dob,
        gender: form.gender,
        class: form.class,
        father: form.father,
        mother: form.mother,
        phone: form.phone,
        phone2: form.phone2,
        address: form.address,
        cnic: form.cnic,
        occupation: form.occupation,
        prevSchool: form.prevSchool,
        religion: form.religion,
        status: 'Pending',
        appliedOn: new Date().toISOString().split('T')[0],
        struckOff: false,
      })
      DB.set('students', students)
      closeModal()
      refresh()
      showToast(`Student ${name} admitted. ID: ${newId}`, 'success')
    },
    [closeModal, refresh, showToast],
  )

  const changeAdmStatus = useCallback(
    (id, status) => {
      const students = DB.get('students')
      const s = students.find((x) => x.id === id)
      if (s) {
        s.status = status
        DB.set('students', students)
        refresh()
        showToast(`${s.name} status updated to ${status}`, 'success')
      }
    },
    [refresh, showToast],
  )

  const deleteStudent = useCallback(
    (id) => {
      if (!window.confirm('Delete this student?')) return
      DB.set(
        'students',
        DB.get('students').filter((s) => s.id !== id),
      )
      refresh()
      showToast('Student deleted', 'warning')
    },
    [refresh, showToast],
  )

  const collectFee = useCallback(
    (form) => {
      if (!form.studentId) {
        showToast('Select a student', 'error')
        return
      }
      const amount = parseFloat(form.amount)
      if (!amount || amount <= 0) {
        showToast('Enter valid amount', 'error')
        return
      }
      const students = DB.get('students')
      const stu = students.find((s) => s.id === form.studentId)
      const fees = DB.get('fees')
      const newId = 'FEE-' + String(fees.length + 1).padStart(3, '0')
      const recId = 'REC-' + String(fees.length + 1).padStart(3, '0')
      fees.push({
        id: newId,
        studentId: form.studentId,
        studentName: stu.name,
        class: stu.class,
        month: form.month,
        type: form.type,
        amount,
        method: form.method,
        date: form.payDate,
        status: 'Paid',
        receipt: recId,
        notes: form.notes,
      })
      DB.set('fees', fees)
      closeModal()
      refresh()
      showToast(`Fee collected! Receipt: ${recId}`, 'success')
    },
    [closeModal, refresh, showToast],
  )

  const markFeePaid = useCallback(
    (id) => {
      const fees = DB.get('fees')
      const f = fees.find((x) => x.id === id)
      if (f) {
        f.status = 'Paid'
        if (!f.receipt) f.receipt = 'REC-' + Date.now()
        DB.set('fees', fees)
        refresh()
        showToast('Fee marked as paid', 'success')
      }
    },
    [refresh, showToast],
  )

  const printFeeReceipt = useCallback(
    (id) => {
      const f = DB.get('fees').find((x) => x.id === id)
      if (!f) return
      const doc = new jsPDF({ unit: 'mm', format: [90, 140] })
      doc.setFillColor(10, 10, 10)
      doc.rect(0, 0, 90, 140, 'F')
      doc.setTextColor(245, 197, 24)
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text('EduCore School', 45, 15, { align: 'center' })
      doc.setTextColor(200, 200, 200)
      doc.setFontSize(8)
      doc.text('Fee Receipt', 45, 22, { align: 'center' })
      doc.setDrawColor(245, 197, 24)
      doc.line(10, 26, 80, 26)
      doc.setFontSize(9)
      doc.setTextColor(255, 255, 255)
      const rows = [
        ['Receipt:', f.receipt || 'N/A'],
        ['Student:', f.studentName],
        ['Class:', f.class],
        ['Month:', f.month],
        ['Fee Type:', f.type],
        ['Method:', f.method],
        ['Date:', f.date],
      ]
      let y = 34
      rows.forEach(([l, v]) => {
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(180, 180, 180)
        doc.text(l, 12, y)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(255, 255, 255)
        doc.text(String(v), 45, y)
        y += 10
      })
      doc.setDrawColor(245, 197, 24)
      doc.line(10, y, 80, y)
      y += 8
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(12)
      doc.setTextColor(245, 197, 24)
      doc.text('Amount: Rs. ' + f.amount.toLocaleString(), 12, y)
      doc.setFontSize(8)
      doc.setTextColor(100, 100, 100)
      doc.text('Thank you!', 45, 130, { align: 'center' })
      doc.save(`Receipt-${f.receipt || id}.pdf`)
      showToast('Receipt downloaded!', 'success')
    },
    [showToast],
  )

  const saveFeeStructure = useCallback(
    (form) => {
      const cls = form.className
      const data = DB.get('feeStructures')
      const idx = data.findIndex((f) => f.class === cls)
      const obj = {
        class: cls,
        monthly: +form.monthly || 0,
        admission: +form.admission || 0,
        exam: +form.exam || 0,
        transport: +form.transport || 0,
      }
      if (idx >= 0) data[idx] = obj
      else data.push(obj)
      DB.set('feeStructures', data)
      closeModal()
      refresh()
      showToast('Fee structure saved', 'success')
    },
    [closeModal, refresh, showToast],
  )

  const deleteFeeStr = useCallback(
    (cls) => {
      DB.set(
        'feeStructures',
        DB.get('feeStructures').filter((f) => f.class !== cls),
      )
      refresh()
      showToast('Deleted', 'warning')
    },
    [refresh, showToast],
  )

  const saveExpense = useCallback(
    (form) => {
      const amount = parseFloat(form.amount)
      if (!amount) {
        showToast('Enter amount', 'error')
        return
      }
      const expenses = DB.get('expenses')
      expenses.push({
        id: 'EXP-' + String(expenses.length + 1).padStart(3, '0'),
        category: form.category,
        desc: form.desc,
        amount,
        date: form.date,
        paidTo: form.paidTo,
      })
      DB.set('expenses', expenses)
      closeModal()
      refresh()
      showToast('Expense recorded', 'success')
    },
    [closeModal, refresh, showToast],
  )

  const deleteExpense = useCallback(
    (id) => {
      DB.set(
        'expenses',
        DB.get('expenses').filter((e) => e.id !== id),
      )
      refresh()
      showToast('Expense deleted', 'warning')
    },
    [refresh, showToast],
  )

  const sendWaMessage = useCallback(
    (msg, toKey) => {
      if (!msg) {
        showToast('Write a message first', 'error')
        return
      }
      const labels = {
        'all-parents': 'All Parents',
        class: 'Specific Class',
        individual: 'Individual Parent',
        staff: 'All Staff',
      }
      const log = DB.get('waLog')
      log.unshift({
        id: 'WA-' + String(log.length + 1).padStart(3, '0'),
        to: labels[toKey] || toKey,
        message: msg,
        time: new Date().toLocaleString(),
        status: 'sent',
      })
      DB.set('waLog', log)
      refresh()
      showToast(`Message sent to ${labels[toKey] || toKey}! ✅`, 'success')
    },
    [refresh, showToast],
  )

  const saveRoute = useCallback(
    (form) => {
      const name = form.name?.trim()
      if (!name) {
        showToast('Route name required', 'error')
        return
      }
      const stops = form.stopsText.split('\n').filter((s) => s.trim())
      const routes = DB.get('routes')
      routes.push({
        id: 'RTE-' + String(routes.length + 1).padStart(3, '0'),
        name,
        time: form.time,
        stops,
        fee: +form.fee || 0,
      })
      DB.set('routes', routes)
      closeModal()
      refresh()
      showToast('Route added', 'success')
    },
    [closeModal, refresh, showToast],
  )

  const deleteRoute = useCallback(
    (id) => {
      if (!window.confirm('Delete route?')) return
      DB.set(
        'routes',
        DB.get('routes').filter((x) => x.id !== id),
      )
      refresh()
      showToast('Route deleted', 'warning')
    },
    [refresh, showToast],
  )

  const saveDriver = useCallback(
    (form) => {
      const name = form.name?.trim()
      if (!name) {
        showToast('Driver name required', 'error')
        return
      }
      const drivers = DB.get('drivers')
      drivers.push({
        id: 'DRV-' + String(drivers.length + 1).padStart(3, '0'),
        name,
        cnic: form.cnic,
        contact: form.contact,
        vehicle: form.vehicle,
        route: form.route,
      })
      DB.set('drivers', drivers)
      closeModal()
      refresh()
      showToast('Driver added', 'success')
    },
    [closeModal, refresh, showToast],
  )

  const deleteDriver = useCallback(
    (id) => {
      DB.set(
        'drivers',
        DB.get('drivers').filter((x) => x.id !== id),
      )
      refresh()
      showToast('Driver deleted', 'warning')
    },
    [refresh, showToast],
  )

  const markStruckOff = useCallback(
    (form) => {
      if (!form.studentId) {
        showToast('Select a student', 'error')
        return
      }
      if (!form.reason?.trim()) {
        showToast('Reason required', 'error')
        return
      }
      const students = DB.get('students')
      const stu = students.find((s) => s.id === form.studentId)
      if (stu) {
        stu.struckOff = true
        stu.status = 'Struck Off'
        DB.set('students', students)
      }
      const so = DB.get('struckoff')
      so.push({
        studentId: form.studentId,
        studentName: stu?.name || 'Unknown',
        class: stu?.class || '',
        date: form.date,
        reason: form.reason,
        status: 'Struck Off',
      })
      DB.set('struckoff', so)
      closeModal()
      refresh()
      showToast(`${stu?.name} marked as struck off`, 'warning')
    },
    [closeModal, refresh, showToast],
  )

  const restoreStudent = useCallback(
    (id) => {
      const students = DB.get('students')
      const stu = students.find((s) => s.id === id)
      if (stu) {
        stu.struckOff = false
        stu.status = 'Enrolled'
        DB.set('students', students)
      }
      DB.set(
        'struckoff',
        DB.get('struckoff').filter((s) => s.studentId !== id),
      )
      refresh()
      showToast(`${stu?.name} restored successfully`, 'success')
    },
    [refresh, showToast],
  )

  const saveExam = useCallback(
    (form) => {
      if (!form.subject?.trim()) {
        showToast('Subject required', 'error')
        return
      }
      const exams = DB.get('exams')
      exams.push({
        id: 'EXM-' + String(exams.length + 1).padStart(3, '0'),
        type: form.type,
        class: form.className,
        subject: form.subject.trim(),
        date: form.date,
        total: +form.total || 100,
        passing: +form.passing || 33,
      })
      DB.set('exams', exams)
      closeModal()
      refresh()
      showToast('Exam scheduled', 'success')
    },
    [closeModal, refresh, showToast],
  )

  const deleteExam = useCallback(
    (id) => {
      DB.set(
        'exams',
        DB.get('exams').filter((e) => e.id !== id),
      )
      const marks = DB.getObj('marks', {})
      delete marks[id]
      DB.setObj('marks', marks)
      refresh()
      showToast('Exam deleted', 'warning')
    },
    [refresh, showToast],
  )

  const saveMarks = useCallback(
    (examId, rows) => {
      if (!examId) {
        showToast('Select an exam first', 'error')
        return
      }
      const marks = DB.getObj('marks', {})
      marks[examId] = rows
      DB.setObj('marks', marks)
      refresh()
      showToast('Marks saved successfully', 'success')
    },
    [refresh, showToast],
  )

  const saveStaff = useCallback(
    (form) => {
      const name = form.name?.trim()
      if (!name) {
        showToast('Name required', 'error')
        return
      }
      const staff = DB.get('staff')
      const newId = 'STF-' + String(staff.length + 1).padStart(3, '0')
      staff.push({
        id: newId,
        name,
        role: form.role,
        cnic: form.cnic,
        contact: form.contact,
        qual: form.qual,
        join: form.join,
        subjects: form.subjects,
        salary: +form.salary || 0,
        address: form.address,
      })
      DB.set('staff', staff)
      closeModal()
      refresh()
      showToast(`${name} added to staff`, 'success')
    },
    [closeModal, refresh, showToast],
  )

  const deleteStaff = useCallback(
    (id) => {
      if (!window.confirm('Delete this staff member?')) return
      DB.set(
        'staff',
        DB.get('staff').filter((s) => s.id !== id),
      )
      refresh()
      showToast('Staff deleted', 'warning')
    },
    [refresh, showToast],
  )

  const markSalPaid = useCallback(
    (id) => {
      const data = DB.get('salary')
      const s = data.find((x) => x.staffId === id)
      if (s) {
        s.status = 'Paid'
        s.paidOn = new Date().toISOString().split('T')[0]
        DB.set('salary', data)
        refresh()
        showToast('Salary marked as paid', 'success')
      }
    },
    [refresh, showToast],
  )

  const generateAllSlips = useCallback(() => {
    showToast('Generating salary slips for all staff...', 'info')
    setTimeout(() => showToast('All salary slips generated!', 'success'), 1500)
  }, [showToast])

  const generateRollNumbers = useCallback(
    (cls, sort) => {
      let students = DB.get('students').filter(
        (s) => !s.struckOff && s.status === 'Enrolled' && (!cls || s.class === cls),
      )
      if (sort === 'name') students = [...students].sort((a, b) => a.name.localeCompare(b.name))
      const data = DB.getObj('rollNumbers', {})
      students.forEach((s, i) => {
        data[s.id] = { roll: i + 1, class: s.class }
      })
      DB.setObj('rollNumbers', data)
      refresh()
      showToast('Roll numbers generated!', 'success')
    },
    [refresh, showToast],
  )

  const exportTableCSV = useCallback(
    (headers, rows, filename) => {
      const esc = (c) => '"' + String(c).replace(/"/g, '""') + '"'
      const csv = [headers.map(esc).join(',')]
        .concat(rows.map((r) => r.map(esc).join(',')))
        .join('\n')
      const a = document.createElement('a')
      a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
      a.download = filename + '.csv'
      a.click()
      showToast('Exported as CSV', 'success')
    },
    [showToast],
  )

  const exportChartData = useCallback(() => {
    showToast('Chart data exported!', 'success')
  }, [showToast])

  const downloadCert = useCallback(
    (type, stu, dateStr, principal) => {
      if (!stu) {
        showToast('Please select a student', 'error')
        return
      }
      const titles = {
        character: 'Character Certificate',
        leaving: 'Leaving Certificate',
        bonafide: 'Bonafide Certificate',
        achievement: 'Achievement Certificate',
      }
      const doc = new jsPDF()
      doc.setFillColor(10, 10, 10)
      doc.rect(0, 0, 210, 297, 'F')
      doc.setDrawColor(245, 197, 24)
      doc.setLineWidth(3)
      doc.rect(8, 8, 194, 281)
      doc.setLineWidth(1)
      doc.rect(11, 11, 188, 275)
      doc.setFontSize(20)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(245, 197, 24)
      doc.text('EDUCORE HIGH SCHOOL', 105, 30, { align: 'center' })
      doc.setFontSize(10)
      doc.setTextColor(180, 180, 180)
      doc.text('Excellence in Education Since 2000', 105, 38, { align: 'center' })
      doc.text('Mingora, Swat, Pakistan | Ph: 0946-123456', 105, 44, { align: 'center' })
      doc.setDrawColor(245, 197, 24)
      doc.setLineWidth(0.5)
      doc.line(20, 50, 190, 50)
      doc.setFontSize(22)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(255, 255, 255)
      doc.text((titles[type] || 'Certificate').toUpperCase(), 105, 68, { align: 'center' })
      doc.setFontSize(11)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(210, 210, 210)
      doc.text(`This is to certify that ${stu.name}, S/D of ${stu.father},`, 105, 90, { align: 'center' })
      doc.text(`Student ID: ${stu.id}, studying in ${stu.class},`, 105, 100, { align: 'center' })
      doc.text('has been a student of good character and excellent conduct.', 105, 110, { align: 'center' })
      doc.text(`Issue Date: ${dateStr || new Date().toISOString().split('T')[0]}`, 105, 125, { align: 'center' })
      doc.setDrawColor(180, 180, 180)
      doc.line(30, 250, 80, 250)
      doc.line(130, 250, 180, 250)
      doc.setFontSize(9)
      doc.setTextColor(200, 200, 200)
      doc.text(principal || 'Principal', 55, 257, { align: 'center' })
      doc.text('Class Teacher', 155, 257, { align: 'center' })
      doc.text('Principal', 55, 262, { align: 'center' })
      doc.text('Signature', 155, 262, { align: 'center' })
      doc.save(`${titles[type]}-${stu.name}.pdf`)
      showToast('Certificate downloaded!', 'success')
    },
    [showToast],
  )

  const printIDCard = useCallback(
    (type, stu, staff, session) => {
      let name,
        cls,
        roll,
        emg,
        id,
        desig
      if (type === 'student') {
        if (!stu) {
          showToast('Select a student', 'error')
          return
        }
        name = stu.name
        cls = stu.class
        id = stu.id
        emg = stu.phone
        roll = stu.id.replace('STD-', '')
      } else {
        if (!staff) {
          showToast('Select staff member', 'error')
          return
        }
        name = staff.name
        desig = staff.role
        id = staff.id
        emg = staff.contact
      }
      const doc = new jsPDF({ unit: 'mm', format: [85.6, 54] })
      doc.setFillColor(26, 26, 46)
      doc.rect(0, 0, 85.6, 54, 'F')
      doc.setFillColor(22, 33, 62)
      doc.rect(0, 0, 85.6, 16, 'F')
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(245, 197, 24)
      doc.text('EDUCORE HIGH SCHOOL', 42.8, 7, { align: 'center' })
      doc.setFontSize(6)
      doc.setTextColor(180, 180, 180)
      doc.text('Mingora, Swat, Pakistan', 42.8, 11, { align: 'center' })
      doc.setFontSize(5.5)
      doc.text(type === 'student' ? 'STUDENT ID CARD' : 'STAFF ID CARD', 42.8, 15, { align: 'center' })
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(255, 255, 255)
      doc.text(name, 28, 22)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(7)
      doc.setTextColor(200, 200, 200)
      if (type === 'student') {
        doc.text(`Class: ${cls}`, 28, 27)
        doc.text(`Roll No: ${roll}`, 28, 32)
        doc.text(`Emergency: ${emg}`, 28, 37)
      } else {
        doc.text(`Designation: ${desig || ''}`, 28, 27)
        doc.text(`ID: ${id}`, 28, 32)
        doc.text(`Contact: ${emg}`, 28, 37)
      }
      doc.setFontSize(6)
      doc.setTextColor(120, 120, 120)
      doc.text(`Session: ${session}`, 28, 47)
      doc.text('||| ||| || |||', 28, 51)
      doc.save(`IDCard-${name}.pdf`)
      showToast('ID card downloaded!', 'success')
    },
    [showToast],
  )

  const printResultCard = useCallback(
    (exam, marksData) => {
      if (!exam || !marksData?.length) return
      const doc = new jsPDF()
      doc.setFillColor(10, 10, 10)
      doc.rect(0, 0, 210, 297, 'F')
      doc.setFontSize(18)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(245, 197, 24)
      doc.text('EduCore High School', 105, 20, { align: 'center' })
      doc.setFontSize(10)
      doc.setTextColor(200, 200, 200)
      doc.text('Result Card', 105, 28, { align: 'center' })
      doc.setFontSize(9)
      doc.setTextColor(255, 255, 255)
      doc.text(
        `Exam: ${exam.type} | Class: ${exam.class} | Subject: ${exam.subject} | Date: ${exam.date}`,
        105,
        35,
        { align: 'center' },
      )
      doc.setDrawColor(245, 197, 24)
      doc.line(15, 40, 195, 40)
      let y = 50
      const getGrade = (pct) => {
        if (pct >= 90) return 'A+'
        if (pct >= 80) return 'A'
        if (pct >= 70) return 'B'
        if (pct >= 60) return 'C'
        if (pct >= 50) return 'D'
        return 'F'
      }
      ;['Student Name', 'Obtained', 'Total', '%', 'Grade', 'Result'].forEach((h, i) => {
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(245, 197, 24)
        doc.text(h, [15, 85, 110, 130, 150, 165][i], y)
      })
      y += 8
      marksData.forEach((m) => {
        const pct = ((m.obtained / (exam.total || 100)) * 100).toFixed(1)
        const pass = m.obtained >= (exam.passing || 33)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(220, 220, 220)
        doc.text(m.studentName.substring(0, 20), 15, y)
        doc.text(String(m.obtained), 85, y)
        doc.text(String(exam.total || 100), 110, y)
        doc.text(pct + '%', 130, y)
        doc.text(getGrade(+pct), 150, y)
        doc.setTextColor(pass ? 82 : 255, pass ? 196 : 77, pass ? 26 : 79)
        doc.text(pass ? 'Pass' : 'Fail', 165, y)
        y += 8
        if (y > 270) {
          doc.addPage()
          doc.setFillColor(10, 10, 10)
          doc.rect(0, 0, 210, 297, 'F')
          y = 20
        }
      })
      doc.save(`Result-Card-${exam.class}-${exam.subject}.pdf`)
      showToast('Result card PDF downloaded!', 'success')
    },
    [showToast],
  )

  const openSidebar = useCallback(() => setSidebarOpen(true), [])
  const closeSidebar = useCallback(() => setSidebarOpen(false), [])

  const printSlipPDF = useCallback(() => {
    const doc = new jsPDF({ unit: 'mm', format: 'a5' })
    doc.setFillColor(250, 250, 250)
    doc.rect(0, 0, 148, 210, 'F')
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(10, 10, 10)
    doc.text('EduCore High School', 74, 18, { align: 'center' })
    doc.setFontSize(10)
    doc.setTextColor(80, 80, 80)
    doc.text('SALARY SLIP', 74, 26, { align: 'center' })
    doc.setDrawColor(40, 40, 40)
    doc.line(10, 30, 138, 30)
    doc.save('Salary-Slip.pdf')
    showToast('Salary slip PDF downloaded!', 'success')
  }, [showToast])

  const value = useMemo(
    () => ({
      ...snapshot,
      enrolledStudents,
      classes,
      tick,
      refresh,
      loggedIn,
      userName,
      role,
      login,
      logout,
      activePage,
      showPage,
      pageTitle: PAGE_TITLES[activePage] || activePage,
      breadcrumb: 'Home / ' + (PAGE_TITLES[activePage] || activePage),
      sidebarOpen,
      setSidebarOpen,
      openSidebar,
      closeSidebar,
      modal,
      openModal,
      closeModal,
      toasts,
      showToast,
      topbarDate,
      saveAdmission,
      changeAdmStatus,
      deleteStudent,
      collectFee,
      markFeePaid,
      printFeeReceipt,
      saveFeeStructure,
      deleteFeeStr,
      saveExpense,
      deleteExpense,
      sendWaMessage,
      saveRoute,
      deleteRoute,
      saveDriver,
      deleteDriver,
      markStruckOff,
      restoreStudent,
      saveExam,
      deleteExam,
      saveMarks,
      saveStaff,
      deleteStaff,
      markSalPaid,
      generateAllSlips,
      generateRollNumbers,
      exportTableCSV,
      exportChartData,
      downloadCert,
      printIDCard,
      printResultCard,
      printSlipPDF,
    }),
    [
      snapshot,
      enrolledStudents,
      classes,
      tick,
      refresh,
      loggedIn,
      userName,
      role,
      login,
      logout,
      activePage,
      showPage,
      sidebarOpen,
      setSidebarOpen,
      openSidebar,
      closeSidebar,
      modal,
      openModal,
      closeModal,
      toasts,
      showToast,
      topbarDate,
      saveAdmission,
      changeAdmStatus,
      deleteStudent,
      collectFee,
      markFeePaid,
      printFeeReceipt,
      saveFeeStructure,
      deleteFeeStr,
      saveExpense,
      deleteExpense,
      sendWaMessage,
      saveRoute,
      deleteRoute,
      saveDriver,
      deleteDriver,
      markStruckOff,
      restoreStudent,
      saveExam,
      deleteExam,
      saveMarks,
      saveStaff,
      deleteStaff,
      markSalPaid,
      generateAllSlips,
      generateRollNumbers,
      exportTableCSV,
      exportChartData,
      downloadCert,
      printIDCard,
      printResultCard,
      printSlipPDF,
    ],
  )

  return <SmsContext.Provider value={value}>{children}</SmsContext.Provider>
}

export function useSms() {
  const ctx = useContext(SmsContext)
  if (!ctx) throw new Error('useSms must be used within SmsProvider')
  return ctx
}

export function getGrade(pct) {
  if (pct >= 90) return 'A+'
  if (pct >= 80) return 'A'
  if (pct >= 70) return 'B'
  if (pct >= 60) return 'C'
  if (pct >= 50) return 'D'
  return 'F'
}
