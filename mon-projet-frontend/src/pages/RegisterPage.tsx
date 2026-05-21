import React, { useState, useEffect } from 'react';
import { GraduationCap, User, Lock, Mail, ArrowRight, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';

const RegisterPage = () => {
  const { t, i18n } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validation simple
    if (formData.password !== formData.password_confirmation) {
      setError(t('passwords_not_matching', 'Les mots de passe ne correspondent pas'));
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/register', formData);

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 3000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t('error_loading'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4 font-sans relative">
      
      {/* LANGUAGE SWITCHER - Floating */}
      <div className="absolute top-6 right-6 flex items-center gap-2 bg-white/80 backdrop-blur shadow-sm p-1.5 rounded-2xl border border-slate-200">
        <button 
          onClick={() => i18n.changeLanguage('fr')}
          className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${i18n.language === 'fr' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
        >
          FR
        </button>
        <button 
          onClick={() => i18n.changeLanguage('en')}
          className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${i18n.language === 'en' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
        >
          EN
        </button>
        <button 
          onClick={() => i18n.changeLanguage('ar')}
          className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${i18n.language === 'ar' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
        >
          AR
        </button>
      </div>

      <div className="max-w-md w-full">
        
        {/* LOGO & RETOUR */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/login" className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-emerald-600 transition-colors">
            <ArrowLeft size={24} className={i18n.language === 'ar' ? 'rotate-180' : ''} />
          </Link>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900">
              Scolar<span className="text-emerald-600">X</span>
            </h1>
            <div className="bg-emerald-600 p-1.5 rounded-lg shadow-lg shadow-emerald-100">
              <GraduationCap className="text-white" size={20} />
            </div>
          </div>
          <div className="w-10"></div> {/* Spacer pour centrage */}
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 p-10 border border-slate-100">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-800">{t('create_account_title', 'Créer un compte')}</h2>
            <p className="text-slate-500 text-sm mt-1">{t('join_community', 'Rejoignez la communauté académique')}</p>
          </div>

          {success ? (
            <div className="py-8 text-center animate-in fade-in zoom-in duration-300">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={40} className="text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">{t('registration_success', 'Inscription réussie !')}</h3>
              <p className="text-slate-500 mt-2">{t('welcome_redirect', 'Bienvenue sur ScolarX. Vous allez être redirigé vers la page de connexion.')}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-center bg-red-50 border border-red-100 p-4 rounded-2xl text-red-700 text-sm font-medium">
                  <AlertCircle size={18} className={`${i18n.language === 'ar' ? 'ml-2' : 'mr-2'} flex-shrink-0`} />
                  {error}
                </div>
              )}

              {/* NOM COMPLET */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2">{t('full_name', 'Nom Complet')}</label>
                <div className="relative group">
                  <User className={`absolute ${i18n.language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors`} size={20} />
                  <input
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Ahmed El Amrani"
                    className={`w-full ${i18n.language === 'ar' ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4'} py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 transition-all text-slate-700`}
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2">{t('institutional_email', 'Email Institutionnel')}</label>
                <div className="relative group">
                  <Mail className={`absolute ${i18n.language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors`} size={20} />
                  <input
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="votre.nom@ofppt-edu.ma"
                    className={`w-full ${i18n.language === 'ar' ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4'} py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 transition-all text-slate-700`}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2">{t('password_label')}</label>
                <div className="relative group">
                  <Lock className={`absolute ${i18n.language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors`} size={20} />
                  <input
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••••••"
                    className={`w-full ${i18n.language === 'ar' ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4'} py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 transition-all text-slate-700`}
                  />
                </div>
              </div>

              {/* CONFIRMATION PASSWORD */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2">{t('confirm_password', 'Confirmer le mot de passe')}</label>
                <div className="relative group">
                  <Lock className={`absolute ${i18n.language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors`} size={20} />
                  <input
                    name="password_confirmation"
                    type="password"
                    required
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    placeholder="••••••••••••"
                    className={`w-full ${i18n.language === 'ar' ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4'} py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 transition-all text-slate-700`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-200 transition-all active:scale-[0.98] flex items-center justify-center disabled:opacity-70 group mt-4"
              >
                {loading ? (
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    {t('create_my_account', 'Créer mon compte')}
                    <ArrowRight className={`${i18n.language === 'ar' ? 'mr-2 rotate-180 group-hover:-translate-x-1' : 'ml-2 group-hover:translate-x-1'} transition-transform`} size={20} />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <p className="text-center mt-8 text-slate-400 text-sm">
          {t('already_registered', 'Déjà inscrit ?')}{' '}
          <Link to="/login" className="text-emerald-600 font-bold hover:underline">
            {t('login_button')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;