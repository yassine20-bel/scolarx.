import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Trash2, Edit2, X, BookOpen, Star } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface Matiere {
  id: number;
  nom_matiere: string;
  code_matiere: string;
  coefficient: number;
}

const Matieres = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'professeur';

  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ nom_matiere: '', code_matiere: '', coefficient: 1 });

  const fetchMatieres = async () => {
    try {
      const res = await api.get('/matieres');
      setMatieres(res.data.data || []);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchMatieres(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/matieres/${editingId}`, formData);
      else await api.post('/matieres', formData);
      setIsModalOpen(false);
      fetchMatieres();
    } catch (error: any) { 
      const errorData = error.response?.data;
      alert(errorData?.message || t('error_saving')); 
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm(t('delete_confirm'))) {
      try {
        await api.delete(`/matieres/${id}`);
        setMatieres(matieres.filter(m => m.id !== id));
      } catch (error) { alert(t('error_deleting')); }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><BookOpen className="text-indigo-600"/> {t('gestion_matieres')}</h1>
        {canManage && (
          <button onClick={() => { setEditingId(null); setFormData({nom_matiere:'', code_matiere:'', coefficient:1}); setIsModalOpen(true); }} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2"><Plus size={20}/> {t('new_subject')}</button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input type="text" placeholder={t('search_placeholder')} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {matieres.filter(m => m.nom_matiere.toLowerCase().includes(searchTerm.toLowerCase())).map((matiere) => (
          <div key={matiere.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative">
            {canManage && (
              <div className="absolute top-4 right-4 flex gap-1">
                <button onClick={() => { setEditingId(matiere.id); setFormData(matiere); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-indigo-600"><Edit2 size={16}/></button>
                <button onClick={() => handleDelete(matiere.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={16}/></button>
              </div>
            )}
            <div className="mb-4 text-xs font-bold text-indigo-600 uppercase bg-indigo-50 px-2 py-1 rounded w-fit">{matiere.code_matiere}</div>
            <h3 className="text-lg font-bold text-slate-800">{matiere.nom_matiere}</h3>
            <div className="mt-4 flex items-center gap-2 text-slate-500 text-sm"><Star size={14}/> Coeff: {matiere.coefficient}</div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{editingId ? t('edit_subject') : t('add_subject')}</h2>
              <button onClick={() => setIsModalOpen(false)}><X/></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <input required placeholder="Nom de la matière" value={formData.nom_matiere} onChange={e=>setFormData({...formData, nom_matiere:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50" />
              <input required placeholder="Code (ex: MATH101)" value={formData.code_matiere} onChange={e=>setFormData({...formData, code_matiere:e.target.value})} className="w-full p-2.5 rounded-xl border bg-slate-50" />
              <input required type="number" min="1" placeholder="Coefficient" value={formData.coefficient} onChange={e=>setFormData({...formData, coefficient:parseInt(e.target.value)})} className="w-full p-2.5 rounded-xl border bg-slate-50" />
              <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-2xl font-bold">{t('save')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Matieres;