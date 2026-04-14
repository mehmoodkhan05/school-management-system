/** LocalStorage persistence — same keys as original HTML app */
export const DB = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem('sms_' + k)) || []
    } catch {
      return []
    }
  },
  set(k, v) {
    localStorage.setItem('sms_' + k, JSON.stringify(v))
  },
  getObj(k, d = {}) {
    try {
      return JSON.parse(localStorage.getItem('sms_' + k)) || d
    } catch {
      return d
    }
  },
  setObj(k, v) {
    localStorage.setItem('sms_' + k, JSON.stringify(v))
  },
}

export function seedData() {
  if (DB.get('seeded').length) return
  const students = [
    {
      id: 'STD-001',
      name: 'Ahmad Ali Khan',
      dob: '2010-05-15',
      gender: 'Male',
      class: 'Class 5',
      father: 'Ali Khan',
      mother: 'Fatima',
      phone: '0312-3456789',
      phone2: '',
      address: 'House 12, Street 5, Mingora',
      cnic: '42101-1234567-1',
      occupation: 'Teacher',
      prevSchool: 'City Public School',
      religion: 'Islam',
      status: 'Enrolled',
      appliedOn: '2024-01-15',
      struckOff: false,
    },
    {
      id: 'STD-002',
      name: 'Sara Bibi',
      dob: '2011-03-22',
      gender: 'Female',
      class: 'Class 4',
      father: 'Nasir Mehmood',
      mother: 'Rashida',
      phone: '0333-9876543',
      phone2: '',
      address: 'Main Bazaar, Mingora',
      cnic: '42101-9876543-2',
      occupation: 'Shopkeeper',
      prevSchool: '',
      religion: 'Islam',
      status: 'Enrolled',
      appliedOn: '2024-01-18',
      struckOff: false,
    },
    {
      id: 'STD-003',
      name: 'Bilal Hassan',
      dob: '2009-11-08',
      gender: 'Male',
      class: 'Class 6',
      father: 'Hassan Shah',
      mother: 'Amina',
      phone: '0345-1112223',
      phone2: '',
      address: 'Model Town, Mingora',
      cnic: '42101-1112223-3',
      occupation: 'Engineer',
      prevSchool: 'Beacon House',
      religion: 'Islam',
      status: 'Enrolled',
      appliedOn: '2024-02-01',
      struckOff: false,
    },
    {
      id: 'STD-004',
      name: 'Ayesha Noor',
      dob: '2012-07-30',
      gender: 'Female',
      class: 'Class 3',
      father: 'Noor Zaman',
      mother: 'Kiran',
      phone: '0321-4445556',
      phone2: '',
      address: 'Gulshan Colony',
      cnic: '42101-4445556-4',
      occupation: 'Farmer',
      prevSchool: '',
      religion: 'Islam',
      status: 'Pending',
      appliedOn: '2025-03-10',
      struckOff: false,
    },
    {
      id: 'STD-005',
      name: 'Zain Ul Abidin',
      dob: '2010-09-14',
      gender: 'Male',
      class: 'Class 5',
      father: 'Abidin Ullah',
      mother: 'Zarghona',
      phone: '0313-7778889',
      phone2: '',
      address: 'Khwazakhela Road',
      cnic: '42101-7778889-5',
      occupation: 'Driver',
      prevSchool: 'Swat Academy',
      religion: 'Islam',
      status: 'Enrolled',
      appliedOn: '2024-01-20',
      struckOff: false,
    },
  ]
  const staff = [
    {
      id: 'STF-001',
      name: 'Mr. Asif Khan',
      role: 'Teacher',
      cnic: '42101-1111111-1',
      contact: '0312-1111111',
      qual: 'M.Ed',
      join: '2018-08-01',
      subjects: 'Math, Science',
      salary: 25000,
      address: 'Staff Colony',
    },
    {
      id: 'STF-002',
      name: 'Ms. Sana Gul',
      role: 'Teacher',
      cnic: '42101-2222222-2',
      contact: '0332-2222222',
      qual: 'B.Ed',
      join: '2019-04-15',
      subjects: 'English, Urdu',
      salary: 22000,
      address: 'Model Town',
    },
    {
      id: 'STF-003',
      name: 'Mr. Tariq Hussain',
      role: 'Admin',
      cnic: '42101-3333333-3',
      contact: '0345-3333333',
      qual: 'MBA',
      join: '2017-01-10',
      subjects: '',
      salary: 30000,
      address: 'Main Bazaar',
    },
    {
      id: 'STF-004',
      name: 'Mr. Rashid Ali',
      role: 'Driver',
      cnic: '42101-4444444-4',
      contact: '0321-4444444',
      qual: 'Matric',
      join: '2020-06-01',
      subjects: '',
      salary: 18000,
      address: 'Gulshan',
    },
  ]
  const fees = [
    {
      id: 'FEE-001',
      studentId: 'STD-001',
      studentName: 'Ahmad Ali Khan',
      class: 'Class 5',
      month: 'January 2025',
      type: 'Monthly Fee',
      amount: 2500,
      method: 'Cash',
      date: '2025-01-05',
      status: 'Paid',
      receipt: 'REC-001',
    },
    {
      id: 'FEE-002',
      studentId: 'STD-002',
      studentName: 'Sara Bibi',
      class: 'Class 4',
      month: 'January 2025',
      type: 'Monthly Fee',
      amount: 2200,
      method: 'JazzCash',
      date: '2025-01-07',
      status: 'Paid',
      receipt: 'REC-002',
    },
    {
      id: 'FEE-003',
      studentId: 'STD-003',
      studentName: 'Bilal Hassan',
      class: 'Class 6',
      month: 'January 2025',
      type: 'Monthly Fee',
      amount: 2800,
      method: 'Cash',
      date: '2025-01-10',
      status: 'Paid',
      receipt: 'REC-003',
    },
    {
      id: 'FEE-004',
      studentId: 'STD-005',
      studentName: 'Zain Ul Abidin',
      class: 'Class 5',
      month: 'February 2025',
      type: 'Monthly Fee',
      amount: 2500,
      method: 'Cash',
      date: '2025-02-06',
      status: 'Paid',
      receipt: 'REC-004',
    },
    {
      id: 'FEE-005',
      studentId: 'STD-001',
      studentName: 'Ahmad Ali Khan',
      class: 'Class 5',
      month: 'February 2025',
      type: 'Monthly Fee',
      amount: 2500,
      method: 'Bank Transfer',
      date: '2025-02-05',
      status: 'Paid',
      receipt: 'REC-005',
    },
    {
      id: 'FEE-006',
      studentId: 'STD-002',
      studentName: 'Sara Bibi',
      class: 'Class 4',
      month: 'March 2025',
      type: 'Monthly Fee',
      amount: 2200,
      method: 'Cash',
      date: '2025-03-04',
      status: 'Unpaid',
      receipt: '',
    },
  ]
  const expenses = [
    {
      id: 'EXP-001',
      category: 'Salaries',
      desc: 'April staff salaries',
      amount: 95000,
      date: '2025-04-01',
      paidTo: 'All Staff',
    },
    {
      id: 'EXP-002',
      category: 'Utilities',
      desc: 'WAPDA bill March',
      amount: 8500,
      date: '2025-03-28',
      paidTo: 'WAPDA',
    },
    {
      id: 'EXP-003',
      category: 'Maintenance',
      desc: 'Classroom renovation',
      amount: 15000,
      date: '2025-03-20',
      paidTo: 'Contractor',
    },
    {
      id: 'EXP-004',
      category: 'Supplies',
      desc: 'Stationery purchase',
      amount: 5500,
      date: '2025-04-02',
      paidTo: 'Stationery Shop',
    },
  ]
  const feeStructures = [
    { class: 'Class 1', monthly: 1500, admission: 5000, exam: 500, transport: 1000 },
    { class: 'Class 2', monthly: 1500, admission: 5000, exam: 500, transport: 1000 },
    { class: 'Class 3', monthly: 2000, admission: 6000, exam: 600, transport: 1200 },
    { class: 'Class 4', monthly: 2200, admission: 6000, exam: 600, transport: 1200 },
    { class: 'Class 5', monthly: 2500, admission: 7000, exam: 700, transport: 1500 },
    { class: 'Class 6', monthly: 2800, admission: 7000, exam: 700, transport: 1500 },
    { class: 'Class 7', monthly: 3000, admission: 8000, exam: 800, transport: 1500 },
    { class: 'Class 8', monthly: 3200, admission: 8000, exam: 800, transport: 1500 },
    { class: 'Class 9', monthly: 3500, admission: 10000, exam: 1000, transport: 2000 },
    { class: 'Class 10', monthly: 4000, admission: 10000, exam: 1000, transport: 2000 },
  ]
  const routes = [
    {
      id: 'RTE-001',
      name: 'Route A — North City',
      time: '07:30',
      stops: [
        'School — 7:30 AM',
        'Main Bazaar — 7:45 AM',
        'Model Town — 8:00 AM',
        'Gulshan Colony — 8:15 AM',
      ],
      fee: 1500,
    },
    {
      id: 'RTE-002',
      name: 'Route B — South City',
      time: '07:35',
      stops: ['School — 7:35 AM', 'Old Mingora — 7:50 AM', 'Khwazakhela Chowk — 8:05 AM'],
      fee: 1800,
    },
  ]
  const drivers = [
    {
      id: 'DRV-001',
      name: 'Mr. Rashid Ali',
      cnic: '42101-4444444-4',
      contact: '0321-4444444',
      vehicle: 'SWT-456',
      route: 'Route A — North City',
    },
    {
      id: 'DRV-002',
      name: 'Mr. Imran Khan',
      cnic: '42101-5555555-5',
      contact: '0311-5555555',
      vehicle: 'KPK-789',
      route: 'Route B — South City',
    },
  ]
  const exams = [
    {
      id: 'EXM-001',
      type: 'Monthly Test',
      class: 'Class 5',
      subject: 'Mathematics',
      date: '2025-04-15',
      total: 100,
      passing: 33,
    },
    {
      id: 'EXM-002',
      type: 'Monthly Test',
      class: 'Class 5',
      subject: 'English',
      date: '2025-04-16',
      total: 75,
      passing: 25,
    },
    {
      id: 'EXM-003',
      type: 'Term 1 Exam',
      class: 'Class 6',
      subject: 'Science',
      date: '2025-04-20',
      total: 100,
      passing: 33,
    },
  ]
  const marks = {
    'EXM-001': [
      { studentId: 'STD-001', studentName: 'Ahmad Ali Khan', obtained: 78 },
      { studentId: 'STD-005', studentName: 'Zain Ul Abidin', obtained: 65 },
    ],
    'EXM-002': [
      { studentId: 'STD-001', studentName: 'Ahmad Ali Khan', obtained: 55 },
      { studentId: 'STD-005', studentName: 'Zain Ul Abidin', obtained: 48 },
    ],
    'EXM-003': [{ studentId: 'STD-003', studentName: 'Bilal Hassan', obtained: 82 }],
  }
  const waLog = [
    {
      id: 'WA-001',
      to: 'All Parents',
      message:
        'Dear Parent, this is a reminder that monthly fee for March is due. Please pay by 10th. School Management.',
      time: '2025-04-01 09:00',
      status: 'sent',
    },
    {
      id: 'WA-002',
      to: 'Class 5 Parents',
      message: 'Exam schedule: Mathematics on 15 April, English on 16 April. Best of luck!',
      time: '2025-04-08 10:30',
      status: 'sent',
    },
  ]
  const salary = [
    {
      staffId: 'STF-001',
      staffName: 'Mr. Asif Khan',
      role: 'Teacher',
      basic: 25000,
      bonus: 2000,
      deduction: 0,
      net: 27000,
      month: 'April 2025',
      status: 'Paid',
      paidOn: '2025-04-01',
    },
    {
      staffId: 'STF-002',
      staffName: 'Ms. Sana Gul',
      role: 'Teacher',
      basic: 22000,
      bonus: 0,
      deduction: 500,
      net: 21500,
      month: 'April 2025',
      status: 'Unpaid',
      paidOn: '',
    },
    {
      staffId: 'STF-003',
      staffName: 'Mr. Tariq Hussain',
      role: 'Admin',
      basic: 30000,
      bonus: 3000,
      deduction: 0,
      net: 33000,
      month: 'April 2025',
      status: 'Paid',
      paidOn: '2025-04-01',
    },
    {
      staffId: 'STF-004',
      staffName: 'Mr. Rashid Ali',
      role: 'Driver',
      basic: 18000,
      bonus: 0,
      deduction: 1000,
      net: 17000,
      month: 'April 2025',
      status: 'Unpaid',
      paidOn: '',
    },
  ]
  DB.set('students', students)
  DB.set('staff', staff)
  DB.set('fees', fees)
  DB.set('expenses', expenses)
  DB.set('feeStructures', feeStructures)
  DB.set('routes', routes)
  DB.set('drivers', drivers)
  DB.set('exams', exams)
  DB.setObj('marks', marks)
  DB.set('waLog', waLog)
  DB.set('salary', salary)
  DB.set('struckoff', [])
  DB.set('incomeExtra', [
    { date: '2025-04-01', source: 'Donations', desc: 'Alumni donation', amount: 15000 },
    { date: '2025-04-03', source: 'Transport', desc: 'Transport fees collected', amount: 8500 },
  ])
  DB.set('seeded', ['yes'])
}
