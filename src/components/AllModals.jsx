import { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Modal from 'react-bootstrap/Modal'
import { useSms } from '../context/SmsContext.jsx'

export default function AllModals() {
  const {
    modal,
    closeModal,
    enrolledStudents,
    students,
    routes,
    saveAdmission,
    collectFee,
    saveFeeStructure,
    saveExpense,
    saveStaff,
    saveRoute,
    saveDriver,
    markStruckOff,
    saveExam,
  } = useSms()

  const today = () => new Date().toISOString().split('T')[0]

  const [adm, setAdm] = useState({})
  const [fee, setFee] = useState({ payDate: today() })
  const [feestr, setFeestr] = useState({})
  const [exp, setExp] = useState({ date: today() })
  const [st, setSt] = useState({})
  const [route, setRoute] = useState({ time: '07:30', stopsText: '', fee: '' })
  const [drv, setDrv] = useState({ route: '' })
  const [so, setSo] = useState({ date: today() })
  const [exam, setExam] = useState({ total: 100, passing: 33 })

  useEffect(() => {
    if (modal === 'fee') setFee((f) => ({ ...f, payDate: today() }))
    if (modal === 'exp') setExp((f) => ({ ...f, date: today() }))
    if (modal === 'so') setSo((f) => ({ ...f, date: today() }))
  }, [modal])

  const feeStudentOptions = enrolledStudents

  return (
    <>
      <Modal show={modal === 'adm'} onHide={closeModal} centered scrollable contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>New Student Admission</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Full Name *</Form.Label>
              <Form.Control className="sms-control" value={adm.name || ''} onChange={(e) => setAdm({ ...adm, name: e.target.value })} placeholder="Student full name" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Date of Birth *</Form.Label>
              <Form.Control className="sms-control" type="date" value={adm.dob || ''} onChange={(e) => setAdm({ ...adm, dob: e.target.value })} />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Gender</Form.Label>
              <Form.Select className="sms-control" value={adm.gender || 'Male'} onChange={(e) => setAdm({ ...adm, gender: e.target.value })}>
                <option>Male</option>
                <option>Female</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Religion</Form.Label>
              <Form.Control className="sms-control" value={adm.religion || ''} onChange={(e) => setAdm({ ...adm, religion: e.target.value })} placeholder="Islam, Christianity..." />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Class Applying For *</Form.Label>
              <Form.Select className="sms-control" value={adm.class || 'Class 5'} onChange={(e) => setAdm({ ...adm, class: e.target.value })}>
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i}>{`Class ${i + 1}`}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Previous School</Form.Label>
              <Form.Control className="sms-control" value={adm.prevSchool || ''} onChange={(e) => setAdm({ ...adm, prevSchool: e.target.value })} placeholder="Previous school name" />
            </Form.Group>
          </div>
          <div className="divider" />
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Father&apos;s Name *</Form.Label>
              <Form.Control className="sms-control" value={adm.father || ''} onChange={(e) => setAdm({ ...adm, father: e.target.value })} placeholder="Father's name" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Mother&apos;s Name</Form.Label>
              <Form.Control className="sms-control" value={adm.mother || ''} onChange={(e) => setAdm({ ...adm, mother: e.target.value })} placeholder="Mother's name" />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Guardian Phone *</Form.Label>
              <Form.Control className="sms-control" value={adm.phone || ''} onChange={(e) => setAdm({ ...adm, phone: e.target.value })} placeholder="03xx-xxxxxxx" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Alternate Phone</Form.Label>
              <Form.Control className="sms-control" value={adm.phone2 || ''} onChange={(e) => setAdm({ ...adm, phone2: e.target.value })} placeholder="Optional" />
            </Form.Group>
          </div>
          <Form.Group className="form-group">
            <Form.Label>Home Address</Form.Label>
            <Form.Control className="sms-control" as="textarea" rows={2} value={adm.address || ''} onChange={(e) => setAdm({ ...adm, address: e.target.value })} placeholder="Full home address" />
          </Form.Group>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Father&apos;s CNIC</Form.Label>
              <Form.Control className="sms-control" value={adm.cnic || ''} onChange={(e) => setAdm({ ...adm, cnic: e.target.value })} placeholder="xxxxx-xxxxxxx-x" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Father&apos;s Occupation</Form.Label>
              <Form.Control className="sms-control" value={adm.occupation || ''} onChange={(e) => setAdm({ ...adm, occupation: e.target.value })} placeholder="e.g. Teacher, Farmer" />
            </Form.Group>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button className="btn-primary" onClick={() => saveAdmission(adm)}>
            Submit Admission
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modal === 'fee'} onHide={closeModal} centered contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Collect Fee</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Student *</Form.Label>
              <Form.Select className="sms-control" value={fee.studentId || ''} onChange={(e) => setFee({ ...fee, studentId: e.target.value })}>
                <option value="">-- Select Student --</option>
                {feeStudentOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name} ({s.class})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Month *</Form.Label>
              <Form.Select className="sms-control" value={fee.month || 'April 2025'} onChange={(e) => setFee({ ...fee, month: e.target.value })}>
                <option>January 2025</option>
                <option>February 2025</option>
                <option>March 2025</option>
                <option>April 2025</option>
                <option>May 2025</option>
              </Form.Select>
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Fee Type</Form.Label>
              <Form.Select className="sms-control" value={fee.type || 'Monthly Fee'} onChange={(e) => setFee({ ...fee, type: e.target.value })}>
                <option>Monthly Fee</option>
                <option>Admission Fee</option>
                <option>Exam Fee</option>
                <option>Transport Fee</option>
                <option>Other</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Amount (₨) *</Form.Label>
              <Form.Control className="sms-control" type="number" value={fee.amount || ''} onChange={(e) => setFee({ ...fee, amount: e.target.value })} placeholder="0" />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Payment Method</Form.Label>
              <Form.Select className="sms-control" value={fee.method || 'Cash'} onChange={(e) => setFee({ ...fee, method: e.target.value })}>
                <option>Cash</option>
                <option>Bank Transfer</option>
                <option>JazzCash</option>
                <option>Easypaisa</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Payment Date</Form.Label>
              <Form.Control className="sms-control" type="date" value={fee.payDate || today()} onChange={(e) => setFee({ ...fee, payDate: e.target.value })} />
            </Form.Group>
          </div>
          <Form.Group className="form-group">
            <Form.Label>Notes</Form.Label>
            <Form.Control className="sms-control" value={fee.notes || ''} onChange={(e) => setFee({ ...fee, notes: e.target.value })} placeholder="Optional notes" />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button className="btn-success" onClick={() => collectFee(fee)}>
            ✓ Collect & Generate Receipt
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modal === 'feestr'} onHide={closeModal} centered contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Fee Structure</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Class *</Form.Label>
              <Form.Select className="sms-control" value={feestr.className || 'Class 1'} onChange={(e) => setFeestr({ ...feestr, className: e.target.value })}>
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i}>{`Class ${i + 1}`}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Monthly Fee (₨)</Form.Label>
              <Form.Control className="sms-control" type="number" value={feestr.monthly || ''} onChange={(e) => setFeestr({ ...feestr, monthly: e.target.value })} placeholder="0" />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Admission Fee (₨)</Form.Label>
              <Form.Control className="sms-control" type="number" value={feestr.admission || ''} onChange={(e) => setFeestr({ ...feestr, admission: e.target.value })} placeholder="0" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Exam Fee (₨)</Form.Label>
              <Form.Control className="sms-control" type="number" value={feestr.exam || ''} onChange={(e) => setFeestr({ ...feestr, exam: e.target.value })} placeholder="0" />
            </Form.Group>
          </div>
          <Form.Group className="form-group">
            <Form.Label>Transport Fee (₨)</Form.Label>
            <Form.Control className="sms-control" type="number" value={feestr.transport || ''} onChange={(e) => setFeestr({ ...feestr, transport: e.target.value })} placeholder="0" />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button className="btn-primary" onClick={() => saveFeeStructure(feestr)}>
            Save Structure
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modal === 'exp'} onHide={closeModal} centered contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Add Expense</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Category *</Form.Label>
              <Form.Select className="sms-control" value={exp.category || 'Salaries'} onChange={(e) => setExp({ ...exp, category: e.target.value })}>
                <option>Salaries</option>
                <option>Utilities</option>
                <option>Maintenance</option>
                <option>Supplies</option>
                <option>Transport</option>
                <option>Marketing</option>
                <option>Other</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Amount (₨) *</Form.Label>
              <Form.Control className="sms-control" type="number" value={exp.amount || ''} onChange={(e) => setExp({ ...exp, amount: e.target.value })} placeholder="0" />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Date *</Form.Label>
              <Form.Control className="sms-control" type="date" value={exp.date || today()} onChange={(e) => setExp({ ...exp, date: e.target.value })} />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Paid To</Form.Label>
              <Form.Control className="sms-control" value={exp.paidTo || ''} onChange={(e) => setExp({ ...exp, paidTo: e.target.value })} placeholder="Vendor / Person" />
            </Form.Group>
          </div>
          <Form.Group className="form-group">
            <Form.Label>Description</Form.Label>
            <Form.Control className="sms-control" as="textarea" rows={2} value={exp.desc || ''} onChange={(e) => setExp({ ...exp, desc: e.target.value })} placeholder="Expense details..." />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button className="btn-primary" onClick={() => saveExpense(exp)}>
            Save Expense
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modal === 'staff'} onHide={closeModal} centered scrollable contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Add Staff Member</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Full Name *</Form.Label>
              <Form.Control className="sms-control" value={st.name || ''} onChange={(e) => setSt({ ...st, name: e.target.value })} placeholder="Staff full name" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Role *</Form.Label>
              <Form.Select className="sms-control" value={st.role || 'Teacher'} onChange={(e) => setSt({ ...st, role: e.target.value })}>
                <option>Teacher</option>
                <option>Admin</option>
                <option>Accountant</option>
                <option>Driver</option>
                <option>Peon</option>
                <option>Guard</option>
              </Form.Select>
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>CNIC *</Form.Label>
              <Form.Control className="sms-control" value={st.cnic || ''} onChange={(e) => setSt({ ...st, cnic: e.target.value })} placeholder="xxxxx-xxxxxxx-x" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Contact *</Form.Label>
              <Form.Control className="sms-control" value={st.contact || ''} onChange={(e) => setSt({ ...st, contact: e.target.value })} placeholder="03xx-xxxxxxx" />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Qualification</Form.Label>
              <Form.Control className="sms-control" value={st.qual || ''} onChange={(e) => setSt({ ...st, qual: e.target.value })} placeholder="e.g. B.Ed, M.Sc" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Joining Date</Form.Label>
              <Form.Control className="sms-control" type="date" value={st.join || ''} onChange={(e) => setSt({ ...st, join: e.target.value })} />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Subjects (comma-sep)</Form.Label>
              <Form.Control className="sms-control" value={st.subjects || ''} onChange={(e) => setSt({ ...st, subjects: e.target.value })} placeholder="Math, Science" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Monthly Salary (₨)</Form.Label>
              <Form.Control className="sms-control" type="number" value={st.salary || ''} onChange={(e) => setSt({ ...st, salary: e.target.value })} placeholder="0" />
            </Form.Group>
          </div>
          <Form.Group className="form-group">
            <Form.Label>Address</Form.Label>
            <Form.Control className="sms-control" as="textarea" rows={2} value={st.address || ''} onChange={(e) => setSt({ ...st, address: e.target.value })} placeholder="Home address" />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button className="btn-primary" onClick={() => saveStaff(st)}>
            Save Staff
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modal === 'route'} onHide={closeModal} centered contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Add Bus Route</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Route Name *</Form.Label>
              <Form.Control className="sms-control" value={route.name || ''} onChange={(e) => setRoute({ ...route, name: e.target.value })} placeholder="e.g. Route A - North City" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Departure Time</Form.Label>
              <Form.Control className="sms-control" type="time" value={route.time || '07:30'} onChange={(e) => setRoute({ ...route, time: e.target.value })} />
            </Form.Group>
          </div>
          <Form.Group className="form-group">
            <Form.Label>Stops (one per line) *</Form.Label>
            <Form.Control
              className="sms-control"
              as="textarea"
              rows={4}
              value={route.stopsText}
              onChange={(e) => setRoute({ ...route, stopsText: e.target.value })}
              placeholder={'School\nStop 1 — Main Bazaar (7:45 AM)\nStop 2 — Model Town (8:00 AM)'}
            />
          </Form.Group>
          <Form.Group className="form-group">
            <Form.Label>Monthly Transport Fee (₨)</Form.Label>
            <Form.Control className="sms-control" type="number" value={route.fee || ''} onChange={(e) => setRoute({ ...route, fee: e.target.value })} placeholder="0" />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button className="btn-primary" onClick={() => saveRoute(route)}>
            Save Route
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modal === 'driver'} onHide={closeModal} centered contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Add Driver & Vehicle</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Driver Name *</Form.Label>
              <Form.Control className="sms-control" value={drv.name || ''} onChange={(e) => setDrv({ ...drv, name: e.target.value })} placeholder="Full name" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>CNIC</Form.Label>
              <Form.Control className="sms-control" value={drv.cnic || ''} onChange={(e) => setDrv({ ...drv, cnic: e.target.value })} placeholder="xxxxx-xxxxxxx-x" />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Contact *</Form.Label>
              <Form.Control className="sms-control" value={drv.contact || ''} onChange={(e) => setDrv({ ...drv, contact: e.target.value })} placeholder="03xx-xxxxxxx" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Vehicle Number</Form.Label>
              <Form.Control className="sms-control" value={drv.vehicle || ''} onChange={(e) => setDrv({ ...drv, vehicle: e.target.value })} placeholder="ABC-123" />
            </Form.Group>
          </div>
          <Form.Group className="form-group">
            <Form.Label>Assigned Route</Form.Label>
            <Form.Select className="sms-control" value={drv.route || ''} onChange={(e) => setDrv({ ...drv, route: e.target.value })}>
              <option value="">-- Select Route --</option>
              {routes.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button className="btn-primary" onClick={() => saveDriver(drv)}>
            Save Driver
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modal === 'so'} onHide={closeModal} centered contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Mark Student as Struck Off</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="form-group">
            <Form.Label>Select Student *</Form.Label>
            <Form.Select className="sms-control" value={so.studentId || ''} onChange={(e) => setSo({ ...so, studentId: e.target.value })}>
              <option value="">-- Select --</option>
              {students
                .filter((s) => !s.struckOff)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name} ({s.class})
                  </option>
                ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="form-group">
            <Form.Label>Date *</Form.Label>
            <Form.Control className="sms-control" type="date" value={so.date || today()} onChange={(e) => setSo({ ...so, date: e.target.value })} />
          </Form.Group>
          <Form.Group className="form-group">
            <Form.Label>Reason *</Form.Label>
            <Form.Control className="sms-control" as="textarea" rows={3} value={so.reason || ''} onChange={(e) => setSo({ ...so, reason: e.target.value })} placeholder="Reason for striking off..." />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => markStruckOff(so)}>
            ❌ Mark Struck Off
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={modal === 'exam'} onHide={closeModal} centered contentClassName="border-secondary">
        <Modal.Header closeButton closeVariant="white">
          <Modal.Title>Schedule Exam</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Exam Type *</Form.Label>
              <Form.Select className="sms-control" value={exam.type || 'Weekly Test'} onChange={(e) => setExam({ ...exam, type: e.target.value })}>
                <option>Weekly Test</option>
                <option>Monthly Test</option>
                <option>Term 1 Exam</option>
                <option>Term 2 Exam</option>
                <option>Final Term Exam</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Class *</Form.Label>
              <Form.Select className="sms-control" value={exam.className || 'Class 5'} onChange={(e) => setExam({ ...exam, className: e.target.value })}>
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i}>{`Class ${i + 1}`}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Subject *</Form.Label>
              <Form.Control className="sms-control" value={exam.subject || ''} onChange={(e) => setExam({ ...exam, subject: e.target.value })} placeholder="e.g. Mathematics" />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Date *</Form.Label>
              <Form.Control className="sms-control" type="date" value={exam.date || ''} onChange={(e) => setExam({ ...exam, date: e.target.value })} />
            </Form.Group>
          </div>
          <div className="form-row">
            <Form.Group className="form-group">
              <Form.Label>Total Marks *</Form.Label>
              <Form.Control className="sms-control" type="number" value={exam.total} onChange={(e) => setExam({ ...exam, total: e.target.value })} />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Passing Marks</Form.Label>
              <Form.Control className="sms-control" type="number" value={exam.passing} onChange={(e) => setExam({ ...exam, passing: e.target.value })} />
            </Form.Group>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button className="btn-primary" onClick={() => saveExam(exam)}>
            Schedule Exam
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}
