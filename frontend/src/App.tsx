import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { PatientDashboard } from './pages/patient/PatientDashboard';
import { SymptomCheck } from './pages/patient/SymptomCheck';
import { HospitalSuggestions } from './pages/patient/HospitalSuggestions';
import { PatientRecords } from './pages/patient/PatientRecords';
import { HospitalDashboard } from './pages/hospital/HospitalDashboard';
import { RegisterPatient } from './pages/hospital/RegisterPatient';
import { TriageQueue } from './pages/hospital/TriageQueue';
import { HospitalPatientRecords } from './pages/hospital/HospitalPatientRecords';
import { TransferCenter } from './pages/hospital/TransferCenter';
import { ClimateManagerDashboard } from './pages/climate/ClimateManagerDashboard';
import { Layout } from './components/Layout';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* Patient Routes */}
          <Route path="/patient/*" element={
            <Layout>
              <Routes>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="login" element={<div>Patient Login (Placeholder)</div>} />
                <Route path="dashboard" element={<PatientDashboard />} />
                <Route path="symptom-check" element={<SymptomCheck />} />
                <Route path="hospitals" element={<HospitalSuggestions />} />
                <Route path="records" element={<PatientRecords />} />
              </Routes>
            </Layout>
          } />

          {/* Hospital Routes */}
          <Route path="/hospital/*" element={
            <Layout>
              <Routes>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="login" element={<div>Hospital Login (Placeholder)</div>} />
                <Route path="dashboard" element={<HospitalDashboard />} />
                <Route path="register" element={<RegisterPatient />} />
                <Route path="triage" element={<TriageQueue />} />
                <Route path="records" element={<HospitalPatientRecords />} />
                <Route path="transfers" element={<TransferCenter />} />
              </Routes>
            </Layout>
          } />

          {/* Climate Routes */}
          <Route path="/climate/*" element={
            <Layout>
              <Routes>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<ClimateManagerDashboard />} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
