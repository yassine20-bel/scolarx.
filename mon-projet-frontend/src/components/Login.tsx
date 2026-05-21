import React, { useState, useEffect } from 'react';
import { GraduationCap, User, Users, Lock, ArrowRight, AlertCircle, UserPlus } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { t, i18n } = useTranslation();
  const { login, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [userRole, setUserRole] = useState<'student' | 'parent'>('student');
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  // Si déjà connecté, rediriger
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ email, password, role: userRole });
      navigate('/dashboard');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || t('error_loading');
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-4 font-sans relative">
      
      {/* LANGUAGE SWITCHER - Floating */}
      <div className="absolute top-6 right-6 flex items-center gap-2 bg-white/80 backdrop-blur shadow-sm p-1.5 rounded-2xl border border-slate-200">
        <button 
          onClick={() => changeLanguage('fr')}
          className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${i18n.language === 'fr' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
        >
          FR
        </button>
        <button 
          onClick={() => changeLanguage('en')}
          className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${i18n.language === 'en' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
        >
          EN
        </button>
        <button 
          onClick={() => changeLanguage('ar')}
          className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${i18n.language === 'ar' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
        >
          AR
        </button>
      </div>

      <div className="max-w-md w-full">
        {/* LOGO & TITRE */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-200 mb-4 transform -rotate-3 border-4 border-white">
            <GraduationCap className="text-white rotate-3" size={40} />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Scolar<span className="text-emerald-600">X</span>
          </h1>
          <p className="text-slate-500 font-medium mt-2">{t('login_title')}</p>
        </div>

        {/* CARTE DE CONNEXION */}
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 p-10 border border-slate-100">
          
          {/* SÉLECTION DU PORTAIL - NOUVEAU */}
          <div className="flex gap-4 mb-8">
            <div 
              onClick={() => setUserRole('student')}
              className={`flex-1 p-4 rounded-2xl flex flex-col items-center gap-2 cursor-pointer transition-all group ${
                userRole === 'student' 
                ? 'bg-emerald-50 border-2 border-emerald-500 shadow-md' 
                : 'bg-slate-50 border border-slate-100 hover:border-emerald-200 hover:bg-white'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                userRole === 'student'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 scale-110'
                : 'bg-white text-slate-400 border border-slate-200 group-hover:text-emerald-600 group-hover:border-emerald-200'
              }`}>
                <GraduationCap size={24} />
              </div>
              <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
                userRole === 'student' ? 'text-emerald-700' : 'text-slate-500 group-hover:text-emerald-700'
              }`}>
                {t('eleves', 'Élève')}
              </span>
            </div>
            
            <div 
              onClick={() => setUserRole('parent')}
              className={`flex-1 p-4 rounded-2xl flex flex-col items-center gap-2 cursor-pointer transition-all group ${
                userRole === 'parent' 
                ? 'bg-emerald-50 border-2 border-emerald-500 shadow-md' 
                : 'bg-slate-50 border border-slate-100 hover:border-emerald-200 hover:bg-white'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                userRole === 'parent'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 scale-110'
                : 'bg-white text-slate-400 border border-slate-200 group-hover:text-emerald-600 group-hover:border-emerald-200'
              }`}>
                <Users size={24} />
              </div>
              <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${
                userRole === 'parent' ? 'text-emerald-700' : 'text-slate-500 group-hover:text-emerald-700'
              }`}>
                {t('parents', 'Parent')}
              </span>
            </div>
          </div>

          {error && (
            <div className="mb-6 flex items-center bg-red-50 border border-red-100 p-4 rounded-2xl text-red-700 text-sm font-medium animate-shake">
              <AlertCircle size={18} className={`${i18n.language === 'ar' ? 'ml-2' : 'mr-2'} flex-shrink-0`} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* EMAIL */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2">
                {t('email_label')}
              </label>
              <div className="relative group">
                <User className={`absolute ${i18n.language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors`} size={20} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@ofppt-edu.ma"
                  className={`w-full ${i18n.language === 'ar' ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4'} py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 transition-all text-slate-700`}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <div className="flex justify-between items-center ml-1 mb-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {t('password_label')}
                </label>
                <Link 
                  to="/forgot-password" 
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors hover:underline underline-offset-4"
                >
                  {t('forgot_password')}
                </Link>
              </div>
              <div className="relative group">
                <Lock className={`absolute ${i18n.language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors`} size={20} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className={`w-full ${i18n.language === 'ar' ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4'} py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 transition-all text-slate-700`}
                />
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-200 transition-all active:scale-[0.98] flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed group"
            >
              {loading ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {t('login_button')}
                  <ArrowRight className={`${i18n.language === 'ar' ? 'mr-2 rotate-180 group-hover:-translate-x-1' : 'ml-2 group-hover:translate-x-1'} transition-transform`} size={20} />
                </>
              )}
            </button>
          </form>

          {/* CRÉER UN COMPTE */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex flex-col items-center space-y-3">
              <p className="text-slate-500 text-sm font-medium">
                {t('new_here')}
              </p>
              <Link 
                to="/register" 
                className="inline-flex items-center text-emerald-600 font-bold hover:text-emerald-700 transition-colors px-4 py-2 bg-emerald-50 rounded-xl text-sm hover:bg-emerald-100 group"
              >
                <UserPlus size={18} className={`${i18n.language === 'ar' ? 'ml-2' : 'mr-2'}`} />
                {t('create_account')}
              </Link>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <p className="text-center mt-8 text-slate-400 text-sm">
          &copy; 2026 ScolarX • {t('footer_text')}
          <br />
          <span className="font-semibold text-slate-500">{t('drif')}</span>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;