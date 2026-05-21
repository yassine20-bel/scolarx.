import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Trash2, Edit2, X, Loader2, User, Phone, Calendar, FileText } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface Eleve {
  id: number;
  nom: string;
  prenom: string;
  date_naissance: string;
  sexe: 'M' | 'F';
  telephone: string;
  adresse?: string;
  classe_id: number;
  classe?: { nom_classe: string };
}

const Eleves = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'professeur';

  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [classes, setClasses] = useState<{id: number, nom_classe: string}[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nom: '', prenom: '', date_naissance: '', sexe: 'M', telephone: '', adresse: '', classe_id: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resEleves, resClasses] = await Promise.all([api.get('/eleves'), api.get('/classes')]);
      setEleves(resEleves.data.data || []);
      setClasses(resClasses.data.data || []);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/eleves/${editingId}`, formData);
      else await api.post('/eleves', formData);
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || t('error_saving'));
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm(t('delete_confirm'))) {
      try {
        await api.delete(`/eleves/${id}`);
        setEleves(eleves.filter(e => e.id !== id));
      } catch (error) { alert(t('error_deleting')); }
    }
  };

  const filtered = eleves.filter(e => `${e.nom} ${e.prenom}`.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><User className="text-indigo-600"/> {t('gestion_eleves')}</h1>
        {canManage && (
          <button onClick={() => { setEditingId(null); setFormData({nom:'', prenom:'', date_naissance:'', sexe:'M', telephone:'', adresse:'', classe_id:''}); setIsModalOpen(true); }} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg"><Plus size={20}/> {t('new_student')}</button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input type="text" placeholder={t('search_placeholder')} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
      </div>

      {loading ? <Loader2 className="mx-auto animate-spin text-indigo-600" size={40}/> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((eleve) => (
            <div key={eleve.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative group">
              {canManage && (
                <div className="absolute top-4 right-4 flex gap-1">
                  <button 
                    onClick={() => navigate(`/bulletin/${eleve.id}`)} 
                    title={t('view_bulletin')}
                    className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                  >
                    <FileText size={16}/>
                  </button>
                  <button onClick={() => { 
                    setEditingId(eleve.id); 
                    setFormData({ ...eleve, classe_id: eleve.classe_id.toString(), adresse: eleve.adresse || '' }); 
                    setIsModalOpen(true); 
                  }} className="p-2 text-slate-400 hover:text-indigo-600"><Edit2 size={16}/></button>
                  <button onClick={() => handleDelete(eleve.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={16}/></button>
                </div>
              )}
              <div className="flex items-center gap-4 mb-4">
                <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">{eleve.nom[0]}{eleve.prenom[0]}</div>
                <div>
                  <h3 className="font-bold text-slate-800">{eleve.prenom} {eleve.nom}</h3>
                  <p className="text-xs text-slate-500">{eleve.classe?.nom_classe || 'Sans classe'}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2"><Phone size={14}/> {eleve.telephone}</div>
                <div className="flex items-center gap-2"><Calendar size={14}/> {eleve.date_naissance}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{editingId ? t('edit_student') : t('add_student')}</h2>
              <button onClick={() => setIsModalOpen(false)}><X/></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <input required placeholder={t('first_name')} value={formData.prenom} onChange={e=>setFormData({...formData, prenom:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50" />
              <input required placeholder={t('last_name')} value={formData.nom} onChange={e=>setFormData({...formData, nom:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50" />
              <input required type="date" value={formData.date_naissance} onChange={e=>setFormData({...formData, date_naissance:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50" />
              <select value={formData.sexe} onChange={e=>setFormData({...formData, sexe:e.target.value as 'M'|'F'})} className="w-full p-2.5 rounded-xl border bg-slate-50">
                <option value="M">{t('male')}</option>
                <option value="F">{t('female')}</option>
              </select>
              <input required placeholder={t('phone')} value={formData.telephone} onChange={e=>setFormData({...formData, telephone:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50" />
              <select required value={formData.classe_id} onChange={e=>setFormData({...formData, classe_id:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50">
                <option value="">{t('select_class_placeholder')}</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.nom_classe}</option>)}
              </select>
              <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-2xl font-bold">{t('save')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Eleves;