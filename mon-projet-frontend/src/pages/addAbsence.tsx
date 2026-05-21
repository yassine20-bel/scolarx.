import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import { AxiosError } from 'axios';
import { Save, User, Calendar, LayoutGrid, Loader2, Plus, X, ClipboardX, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DIRECTION_EMAIL = import.meta.env.VITE_DIRECTION_EMAIL ?? 'direction@ecole.local';

const AddAbsence = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  
  // Vérifier si l'utilisateur peut modifier les absences
  const canModifyAbsences = user?.role === 'admin' || user?.role === 'professeur';
  const canViewAbsences = user?.role === 'eleve' || user?.role === 'parent' || canModifyAbsences;
  const [formData, setFormData] = useState({
    eleve_id: '',
    classe_id: '',
    matiere_id: '',
    date: new Date().toISOString().split('T')[0],
    statut: 'present'
  });

  const [loading, setLoading] = useState(false);
  const [absences, setAbsences] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [resourcesLoading, setResourcesLoading] = useState(true);
  const [classes, setClasses] = useState<any[]>([]);
  const [matieres, setMatieres] = useState<any[]>([]);
  const [eleves, setEleves] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resClasses, resMatieres, resEleves, resAbsences] = await Promise.allSettled([
          api.get('/classes'),
          api.get('/matieres'),
          api.get('/eleves'),
          api.get('/absences').catch(_ => ({ data: { data: [] } }))
        ]);
      

        setClasses(resClasses.status === 'fulfilled' ? (resClasses.value.data.data || resClasses.value.data) : []);
        setMatieres(resMatieres.status === 'fulfilled' ? (resMatieres.value.data.data || resMatieres.value.data) : []);
        setEleves(resEleves.status === 'fulfilled' ? (resEleves.value.data.data || resEleves.value.data) : []);
        setAbsences(resAbsences.status === 'fulfilled' ? (resAbsences.value.data.data || resAbsences.value.data) : []);

        if (resAbsences.status === 'rejected') {
          console.error("Absence API Error:", resAbsences.reason);
        }
      } catch (error) {
        console.error("Erreur ressources:", error);
      } finally {
        setResourcesLoading(false);
      }
    };
    fetchData();
  }, [t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        classe_id: Number(formData.classe_id),
        matiere_id: Number(formData.matiere_id),
        date: `${formData.date} ${new Date().toLocaleTimeString('fr-FR', { hour12: false })}`,
        appel: [
          { eleve_id: Number(formData.eleve_id), statut: formData.statut }
        ]
      };
      await api.post('/presences/bulk-store', payload);
      alert(t('success_saving'));
      setFormData({ ...formData, eleve_id: '' });
      setIsModalOpen(false);
      // Recharger la liste
      const res = await api.get('/absences');
      setAbsences(res.data.data || res.data);
    } catch (error) {
      const err = error as AxiosError<{message?: string}>;
      console.error("Erreur détails:", err.response?.data); // Cette ligne affiche la réponse détaillée du serveur
      alert(err.response?.data?.message || t('error_saving', 'Erreur lors de l\'enregistrement'));
    } finally {
      setLoading(false);
    }
  };

  const getDirectionEmailBody = () => {
    const absents = (Array.isArray(absences) ? absences : []).filter((a: any) => a.statut === 'absent');
    const now = new Date();
    const header = [
      `Bonjour à la direction,`,
      ``,
      `Veuillez trouver ci-dessous la liste des élèves absents :`,
      ``,
    ];

    const rows = absents.map((absence: any) => {
      const studentName = `${absence.eleve?.prenom || ''} ${absence.eleve?.nom || ''}`.trim();
      const date = absence.date ? new Date(absence.date).toLocaleDateString('fr-FR') : formData.date;
      const time = absence.date ? new Date(absence.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      const subject = absence.matiere?.nom_matiere || 'Matière non précisée';
      const cls = absence.classe?.nom_classe || 'Classe non précisée';
      const teacher = user?.name || 'Professeur';
      return `- ${studentName} | ${subject} | ${cls} | Professeur : ${teacher} | ${date} à ${time}`;
    });

    return [
      ...header,
      ...rows,
      ``,
      `Cordialement,`,
      `${user?.name || 'Le professeur'}`,
      `Date et heure d'envoi : ${now.toLocaleString('fr-FR')}`
    ].join('\n');
  };

  const sendEmailToDirection = () => {
    const absents = (Array.isArray(absences) ? absences : []).filter((a: any) => a.statut === 'absent');
    if (!absents.length) {
      alert('Aucun élève absent à exporter vers la direction.');
      return;
    }

    const subject = encodeURIComponent(`Signalement des absences du ${new Date().toLocaleDateString('fr-FR')}`);
    const body = encodeURIComponent(getDirectionEmailBody());

    window.location.href = `mailto:${DIRECTION_EMAIL}?subject=${subject}&body=${body}`;
  };

  const filteredAbsences = Array.isArray(absences) ? absences.filter(a => 
    a.eleve?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.eleve?.prenom?.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  if (resourcesLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-emerald-600" size={40} /></div>;

  if (!canViewAbsences) {
    return (
      <div className="flex justify-center p-20">
        <div className="text-center">
          <ClipboardX className="mx-auto text-slate-400 mb-4" size={48} />
          <h2 className="text-xl font-bold text-slate-600 mb-2">Accès refusé</h2>
          <p className="text-slate-500">Vous n'avez pas les permissions pour consulter cette page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header identique aux autres pages */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ClipboardX className="text-emerald-600"/> {t('absences')}
        </h1>
        {canModifyAbsences ? (
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button 
              onClick={() => setIsModalOpen(true)} 
              className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-200 active:scale-95 transition-all"
            >
              <Plus size={20}/> {t('save_absence')}
            </button>
            <button
              onClick={sendEmailToDirection}
              className="bg-slate-900 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-slate-500/20 hover:bg-slate-800 transition-all active:scale-95"
            >
              <User size={20}/> Email direction
            </button>
          </div>
        ) : (
          <div className="text-sm text-slate-500 bg-slate-50 px-4 py-2 rounded-xl">
            Mode consultation uniquement - Vous pouvez voir vos absences
          </div>
        )}
      </div>

      {/* Barre de recherche */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input 
          type="text" 
          placeholder={t('search_placeholder')} 
          value={searchTerm} 
          onChange={e => setSearchTerm(e.target.value)} 
          className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white" 
        />
      </div>

      {/* Liste des absences (structure grid comme Eleves.tsx) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAbsences.map((a: any) => (
          <div key={a.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative group">
            <div className="flex items-center gap-4 mb-4">
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center font-bold ${a.statut === 'absent' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                {a.eleve?.nom?.[0]}{a.eleve?.prenom?.[0]}
              </div>
              <div>
                <h3 className="font-bold text-slate-800">{a.eleve?.prenom} {a.eleve?.nom}</h3>
                <p className="text-xs text-slate-500">{a.matiere?.nom_matiere}</p>
              </div>
              <span className={`ml-auto px-3 py-1 rounded-full text-[10px] font-black uppercase ${a.statut === 'absent' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                {t(a.statut)}
              </span>
            </div>
            <div className="space-y-2 text-sm text-slate-600 border-t pt-4">
              <div className="flex items-center gap-2"><Calendar size={14} className="text-slate-400"/> {new Date(a.date).toLocaleDateString('fr-FR')}</div>
              <div className="flex items-center gap-2"><LayoutGrid size={14} className="text-slate-400"/> {a.classe?.nom_classe}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal identique à Eleves.tsx */}
      {isModalOpen && canModifyAbsences && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">{t('save_absence')}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400"><X/></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('level')}</label>
                <select required className="w-full p-3 rounded-xl border bg-slate-50 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.classe_id} onChange={(e) => setFormData({...formData, classe_id: e.target.value, eleve_id: ''})}>
                  <option value="">{t('select_class_placeholder')}</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.nom_classe}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('subject_module')}</label>
                <select required className="w-full p-3 rounded-xl border bg-slate-50 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.matiere_id} onChange={(e) => setFormData({...formData, matiere_id: e.target.value})}>
                  <option value="">{t('select_subject')}</option>
                  {matieres.map(m => <option key={m.id} value={m.id}>{m.nom_matiere}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('select_student')}</label>
                <select required className="w-full p-3 rounded-xl border bg-slate-50 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.eleve_id} onChange={(e) => setFormData({...formData, eleve_id: e.target.value})}>
                  <option value="">{t('select_student')}</option>
                  {eleves.filter(e => !formData.classe_id || e.classe_id === Number(formData.classe_id))
                    .map(e => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('absence_date')}</label>
                <input required type="date" className="w-full p-3 rounded-xl border bg-slate-50 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2">
                {['present', 'absent', 'retard'].map((s) => (
                  <button key={s} type="button" onClick={() => setFormData({...formData, statut: s})}
                    className={`py-2 px-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                      formData.statut === s ? 'bg-emerald-500 text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}>{t(s)}</button>
                ))}
              </div>

              <button type="submit" disabled={loading}
                className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-200 mt-4 flex items-center justify-center gap-2">
                {loading ? <Loader2 className="animate-spin" size={20}/> : <><Save size={20}/> {t('save')}</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddAbsence;


