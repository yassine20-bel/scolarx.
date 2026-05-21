import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  LogOut, 
  BookOpen, 
  FileSpreadsheet,
  Heart,
  Calendar,
  ClipboardX
} from 'lucide-react';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Fonction pour définir le titre du Header dynamiquement
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard': return t('dashboard');
      case '/classes': return t('gestion_classes');
      case '/eleves': return t('gestion_stagiaires');
      case '/matieres': return t('gestion_matieres');
      case '/notes': return t('saisie_notes');
      case '/parents': return t('parents_interface');
      case '/course-materials': return t('course_materials');
      case '/calendrier': return t('calendrier_scolaire', 'Calendrier Scolaire');
      default: return 'ScolarX';
    }
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  // Helper pour le style des liens actifs
  const linkStyle = (path: string) => 
    `flex items-center gap-3 p-3 rounded-lg transition-all ${
      location.pathname === path 
        ? 'bg-teal-600 shadow-lg shadow-teal-900/20 text-white' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <div className="flex h-screen bg-[#f3f4f6]">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0f172a] text-white flex flex-col shadow-xl">
        <div className="p-6 text-xl font-bold border-b border-slate-700 flex items-center gap-2">
          <GraduationCap className="text-teal-400" size={28} /> 
          <span className="tracking-tight">ScolarX</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <Link to="/dashboard" className={linkStyle('/dashboard')}>
            <LayoutDashboard size={20} /> {t('dashboard')}
          </Link>

          <Link to="/calendrier" className={linkStyle('/calendrier')}>
            <Calendar size={20} /> {t('calendrier', 'Calendrier')}
          </Link>

          {/* Menu conditionnel selon rôle */}
          {(user?.role === 'admin' || user?.role === 'professeur' || user?.role === 'eleve') && (
            <>
              <Link to="/classes" className={linkStyle('/classes')}>
                <BookOpen size={20} /> {t('classes')}
              </Link>
              <Link to="/eleves" className={linkStyle('/eleves')}>
                <Users size={20} /> {t('stagiaires')}
              </Link>
              <Link to="/matieres" className={linkStyle('/matieres')}>
                <FileSpreadsheet size={20} /> {t('matieres')}
              </Link>
              {user?.role === 'professeur' && (
                <Link to="/course-materials" className={linkStyle('/course-materials')}>
                  <BookOpen size={20} /> {t('course_materials')}
                </Link>
              )}
              <Link to="/notes" className={linkStyle('/notes')}>
                <GraduationCap size={20} /> {t('notes')}
              </Link>
              <Link to="/absences" className={linkStyle('/absences')}>
                <ClipboardX size={20} /> {t('absences')}
              </Link>
            </>
          )}

          {/* Section Parents */}
          {user?.role === 'parent' && (
            <>
              <Link to="/parents" className={linkStyle('/parents')}>
                <Heart size={20} /> {t('parents_interface')}
              </Link>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-700">
           <button 
            onClick={handleLogout}
            className="w-full p-3 flex items-center gap-3 text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
           >
            <LogOut size={20} /> {t('logout')}
          </button>
        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 shadow-sm">
          <h2 className="font-bold text-gray-800 text-lg">{getPageTitle()}</h2>
          
          <div className="flex items-center gap-6">
            {/* Language Switcher */}
            <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
              <button 
                onClick={() => changeLanguage('fr')}
                className={`px-2 py-1 text-xs font-bold rounded ${i18n.language === 'fr' ? 'bg-white shadow text-teal-600' : 'text-gray-500'}`}
              >
                FR
              </button>
              <button 
                onClick={() => changeLanguage('en')}
                className={`px-2 py-1 text-xs font-bold rounded ${i18n.language === 'en' ? 'bg-white shadow text-teal-600' : 'text-gray-500'}`}
              >
                EN
              </button>
              <button 
                onClick={() => changeLanguage('ar')}
                className={`px-2 py-1 text-xs font-bold rounded ${i18n.language === 'ar' ? 'bg-white shadow text-teal-600' : 'text-gray-500'}`}
              >
                AR
              </button>
            </div>

            <div className="flex items-center gap-4 border-l pl-6">
              <div className={`text-right hidden sm:block ${i18n.language === 'ar' ? 'order-2' : ''}`}>
                <p className="text-sm font-bold text-gray-700">{user?.name || 'Utilisateur'}</p>
                <p className="text-xs text-gray-400 uppercase">{user?.role || t('admin')}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold shadow-md shadow-teal-100">
                {user?.name ? user.name.substring(0, 2).toUpperCase() : 'YB'}
              </div>
            </div>
          </div>
        </header>

        {/* Zone de défilement (Outlet) */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50/50">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;