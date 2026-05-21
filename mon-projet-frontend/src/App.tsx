import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/Login';
import Layout from './components/Layout';
import RegisterPage from './pages/RegisterPage';
import ForgotPassword from './pages/ForgotPassword';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';

// 1. IMPORTATIONS DES PAGES OFFICIELLES
import Dashboard from './pages/Dashboard';
import Classes from './pages/Classes'; 
import Eleves from './pages/Eleves';
import Matieres from './pages/Matieres';
import Notes from './pages/Notes'; 
import Professeurs from './pages/Professeurs';
import Parents from './pages/Parents';
import Calendrier from './pages/Calendrier'
import AddAbsence from './pages/addAbsence'; // Correction: Ajout de la route pour AddAbsence
import CourseMaterialsPage from './pages/CourseMaterialsPage';
import Bulletin from './pages/Bulletin'; // Correction: Ajout de la route pour Bulletin

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          {/* Routes Protégées */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/classes" element={<Classes />} />
              <Route path="/eleves" element={<Eleves />} />
              <Route path="/matieres" element={<Matieres />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/professeurs" element={<Professeurs />} />
              <Route path="/parents" element={<Parents />} />
              <Route path="/course-materials" element={<CourseMaterialsPage />} />
              <Route path="/calendrier" element={<Calendrier />} />
              <Route path="/absences" element={<AddAbsence />} />
              <Route path="/bulletin/:id" element={<Bulletin />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;