import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { Plus, Search, Trash2, Edit2, X, UserCheck, Mail, BookOpen } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface Professeur {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  specialite?: string;
}

const Professeurs = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [profs, setProfs] = useState<Professeur[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ nom: '', prenom: '', email: '', specialite: '' });

  const fetchProfs = async () => {
    try {
      const res = await api.get('/professeurs');
      setProfs(res.data.data || []);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { 
    fetchProfs(); 
    if (location.state?.openAddModal && isAdmin) {
      setEditingId(null);
      setFormData({ nom: '', prenom: '', email: '', specialite: '' });
      setIsModalOpen(true);
    }
  }, [location.state, isAdmin]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/professeurs/${editingId}`, formData);
      else await api.post('/professeurs', formData);
      setIsModalOpen(false);
      fetchProfs();
    } catch (error: any) { 
      const errorData = error.response?.data;
      alert(errorData?.message || t('error_saving')); 
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm(t('delete_confirm'))) {
      try {
        await api.delete(`/professeurs/${id}`);
        setProfs(profs.filter(p => p.id !== id));
      } catch (error) { alert(t('error_deleting')); }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><UserCheck className="text-indigo-600"/> {t('gestion_professeurs')}</h1>
        {isAdmin && (
          <button onClick={() => { setEditingId(null); setFormData({nom:'', prenom:'', email:'', specialite: ''}); setIsModalOpen(true); }} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg hover:bg-indigo-700 transition-all active:scale-95"><Plus size={20}/> {t('new_professor')}</button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input type="text" placeholder={t('search_placeholder')} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {profs.filter(p => `${p.nom} ${p.prenom}`.toLowerCase().includes(searchTerm.toLowerCase())).map((prof) => (
          <div key={prof.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative">
            {isAdmin && (
              <div className="absolute top-4 right-4 flex gap-1">
                <button onClick={() => { setEditingId(prof.id); setFormData({...prof, specialite: prof.specialite || ''}); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-indigo-600"><Edit2 size={16}/></button>
                <button onClick={() => handleDelete(prof.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={16}/></button>
              </div>
            )}
            <div className="flex items-center gap-4 mb-4">
              <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">{prof.prenom[0]}{prof.nom[0]}</div>
              <div>
                <h3 className="font-bold text-slate-800">{prof.prenom} {prof.nom}</h3>
                <div className="flex items-center gap-1 text-xs text-slate-500"><Mail size={12}/> {prof.email}</div>
                {prof.specialite && <div className="flex items-center gap-1 text-xs text-indigo-500 font-medium mt-1"><BookOpen size={12}/> {prof.specialite}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{editingId ? t('edit_teacher') : t('add_professor')}</h2>
              <button onClick={() => setIsModalOpen(false)}><X/></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <input required placeholder={t('first_name')} value={formData.prenom} onChange={e=>setFormData({...formData, prenom:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500" />
              <input required placeholder={t('last_name')} value={formData.nom} onChange={e=>setFormData({...formData, nom:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500" />
              <input required type="email" placeholder={t('professional_email')} value={formData.email} onChange={e=>setFormData({...formData, email:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500" />
              <input placeholder={t('specialty')} value={formData.specialite} onChange={e=>setFormData({...formData, specialite:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500" />
              <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-2xl font-bold">{t('save')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Professeurs;
