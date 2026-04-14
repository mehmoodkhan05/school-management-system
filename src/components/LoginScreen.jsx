import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import { useSms } from '../context/SmsContext.jsx'

const ROLE_DEFAULTS = { Admin: 'admin', Staff: 'staff', Teacher: 'teacher' }

export default function LoginScreen() {
  const { login } = useSms()
  const [role, setRole] = useState('Admin')
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')

  const setRoleTab = (r) => {
    setRole(r)
    setUsername(ROLE_DEFAULTS[r] || 'admin')
  }

  return (
    <div id="login-screen">
      <div className="login-box">
        <div className="login-logo">
          <div className="icon">🏫</div>
          <h1>EduCore SMS</h1>
          <p>School Management System</p>
        </div>
        <div className="role-tabs">
          {['Admin', 'Staff', 'Teacher'].map((r) => (
            <div
              key={r}
              className={'role-tab' + (role === r ? ' active' : '')}
              onClick={() => setRoleTab(r)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setRoleTab(r)}
            >
              {r}
            </div>
          ))}
        </div>
        <Form
          onSubmit={(e) => {
            e.preventDefault()
            login(username.toLowerCase().trim(), password, role)
          }}
        >
          <Form.Group className="form-group" controlId="login-user">
            <Form.Label>Username</Form.Label>
            <Form.Control
              className="sms-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              autoComplete="username"
            />
          </Form.Group>
          <Form.Group className="form-group" controlId="login-pass">
            <Form.Label>Password</Form.Label>
            <Form.Control
              className="sms-control"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </Form.Group>
          <Button type="submit" className="btn btn-primary btn-full">
            Sign In →
          </Button>
        </Form>
        <p
          style={{
            textAlign: 'center',
            marginTop: 12,
            fontSize: 12,
            color: 'var(--text3)',
          }}
        >
          Demo: admin / admin123
        </p>
      </div>
    </div>
  )
}
