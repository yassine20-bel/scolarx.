import React, { useState } from 'react';
import { Mail, Phone, ArrowRight, ArrowLeft, GraduationCap, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';

const ForgotPassword = () => {
  const { t, i18n } = useTranslation();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Simulation ou appel API réel pour la récupération
      const response = await api.post('/forgot-password', { email, phone });
      
      if (response.data.success) {
        setSuccess(true);
      }
    } catch (err: any) {
      // Pour l'instant, on simule le succès si l'API n'est pas encore prête
      // ou on affiche une erreur si le backend refuse
      setError(err.response?.data?.message || t('recovery_error', 'Une erreur est survenue lors de la demande de récupération.'));
      
      // Simulation pour démo (à retirer une fois l'API prête)
      if (!err.response) {
         // setSuccess(true); // Décommentez pour tester l'UI sans backend
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-4 font-sans relative">
      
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
          <div className="w-10"></div>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 p-10 border border-slate-100">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-800">{t('forgot_password_title', 'Mot de passe oublié')}</h2>
            <p className="text-slate-500 text-sm mt-1">
              {t('recovery_hint', 'Entrez vos informations pour récupérer votre compte')}
            </p>
          </div>

          {success ? (
            <div className="py-8 text-center animate-in fade-in zoom-in duration-300">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={40} className="text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">{t('request_sent', 'Demande envoyée !')}</h3>
              <p className="text-slate-500 mt-2">
                {t('recovery_email_sent', 'Si ces informations correspondent à un compte, vous recevrez un lien de réinitialisation par email.')}
              </p>
              <button
                onClick={() => navigate('/login')}
                className="mt-8 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-4 rounded-2xl transition-all"
              >
                {t('back_to_login', 'Retour à la connexion')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="flex items-center bg-red-50 border border-red-100 p-4 rounded-2xl text-red-700 text-sm font-medium animate-shake">
                  <AlertCircle size={18} className={`${i18n.language === 'ar' ? 'ml-2' : 'mr-2'} flex-shrink-0`} />
                  {error}
                </div>
              )}

              {/* EMAIL */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2">
                  {t('email_label')}
                </label>
                <div className="relative group">
                  <Mail className={`absolute ${i18n.language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors`} size={20} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre.email@ofppt-edu.ma"
                    className={`w-full ${i18n.language === 'ar' ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4'} py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 transition-all text-slate-700`}
                  />
                </div>
              </div>

              {/* TÉLÉPHONE */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2">
                  {t('phone_label', 'Numéro de téléphone')}
                </label>
                <div className="relative group">
                  <Phone className={`absolute ${i18n.language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors`} size={20} />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="06 12 34 56 78"
                    className={`w-full ${i18n.language === 'ar' ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4'} py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 transition-all text-slate-700`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-200 transition-all active:scale-[0.98] flex items-center justify-center disabled:opacity-70 group"
              >
                {loading ? (
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    {t('send_recovery_link', 'Envoyer le lien')}
                    <ArrowRight className={`${i18n.language === 'ar' ? 'mr-2 rotate-180 group-hover:-translate-x-1' : 'ml-2 group-hover:translate-x-1'} transition-transform`} size={20} />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
