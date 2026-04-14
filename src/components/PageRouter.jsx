import { useSms } from '../context/SmsContext.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import {
  AccountsPage,
  AdmissionsPage,
  CertificatesPage,
  ExamsPage,
  ExpenditurePage,
  IDCardsPage,
  IncomePage,
  RollNumbersPage,
  SalaryPage,
  StaffPage,
  StruckOffPage,
  TransportPage,
  WhatsAppPage,
} from '../pages/OtherPages.jsx'

export default function PageRouter() {
  const { activePage } = useSms()

  switch (activePage) {
    case 'dashboard':
      return <DashboardPage />
    case 'admissions':
      return <AdmissionsPage />
    case 'accounts':
      return <AccountsPage />
    case 'income':
      return <IncomePage />
    case 'expenditure':
      return <ExpenditurePage />
    case 'whatsapp':
      return <WhatsAppPage />
    case 'certificates':
      return <CertificatesPage />
    case 'transport':
      return <TransportPage />
    case 'struckoff':
      return <StruckOffPage />
    case 'exams':
      return <ExamsPage />
    case 'idcards':
      return <IDCardsPage />
    case 'staff':
      return <StaffPage />
    case 'salary':
      return <SalaryPage />
    case 'roll-numbers':
      return <RollNumbersPage />
    default:
      return <DashboardPage />
  }
}
