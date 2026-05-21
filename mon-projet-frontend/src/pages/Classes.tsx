import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { 
  Plus, 
  Users, 
  Search, 
  Trash2, 
  Edit2, 
  X, 
  Loader2, 
  AlertCircle,
  GraduationCap,
  Calendar,
  ChevronRight,
  LayoutGrid
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface Classe {
  id: number;
  nom_classe: string;
  niveau: string;
  annee_scolaire: string;
  eleves_count?: number;
}

const Classes = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isProf = user?.role === 'professeur';
  const canManage = isAdmin || isProf;
  
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ nom_classe: '', niveau: '', annee_scolaire: '2025-2026' });

  const cardStyle = "group relative bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300";

  const fetchClasses = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const response = await api.get('/classes');
      const data = response.data.data || response.data;
      setClasses(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error("Erreur chargement:", error);
      setErrorMsg(t('error_loading'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
    if (location.state?.openAddModal && canManage) {
      openAddModal();
    }
  }, [location.state, isAdmin]);

  const openAddModal = () => {
    if (!canManage) return;
    setEditingId(null);
    setFormData({ nom_classe: '', niveau: '', annee_scolaire: '2025-2026' });
    setIsModalOpen(true);
  };

  const openEditModal = (classe: Classe) => {
    if (!canManage) return;
    setEditingId(classe.id);
    setFormData({
      nom_classe: classe.nom_classe,
      niveau: classe.niveau,
      annee_scolaire: classe.annee_scolaire
    });
    setIsModalOpen(true);
  };

  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    try {
      if (editingId) {
        await api.put(`/classes/${editingId}`, formData);
      } else {
        await api.post('/classes', formData);
      }
      setIsModalOpen(false);
      fetchClasses();
    } catch (error) {
      const errorData = (error as any).response?.data;
      alert(errorData?.message || t('error_saving', 'Erreur lors de l\'enregistrement. Vérifiez les données ou la connexion.'));
    }
  };

  const deleteClass = async (id: number) => {
    if (!canManage) return;
    if (confirm(t('delete_confirm'))) {
      try {
        await api.delete(`/classes/${id}`);
        setClasses(classes.filter(c => c.id !== id));
      } catch (error) {
        alert(t('error_deleting'));
      }
    }
  };

  const filteredClasses = classes.filter(c => 
    c.nom_classe.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.niveau.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <LayoutGrid className="text-indigo-600" /> {t('gestion_classes')}
          </h1>
          <p className="text-slate-500 text-sm">{t('organize_classes_hint', 'Organisez vos groupes d\'élèves et niveaux scolaires.')}</p>
        </div>
        
        {canManage && (
          <button 
            onClick={openAddModal}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20 active:scale-95"
          >
            <Plus size={20} />
            <span>{t('new_class')}</span>
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder={t('search_placeholder')} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all bg-white"
          />
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg border border-red-100 animate-pulse">
            <AlertCircle size={18} />
            <span className="text-sm font-medium">{errorMsg}</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="text-indigo-600 animate-spin" size={40} />
          <p className="text-slate-500 animate-pulse">{t('loading')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClasses.map((classe) => (
            <div key={classe.id} className={cardStyle}>
              {canManage && (
                <div className="absolute top-4 right-4 flex gap-1">
                  <button 
                    onClick={() => openEditModal(classe)}
                    className="p-2 text-slate-400 hover:text-indigo-600 transition-all"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => deleteClass(classe.id)}
                    className="p-2 text-slate-400 hover:text-red-500 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}

              <div className="mb-4">
                <span className="bg-slate-100 text-slate-600 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider border border-slate-200">
                  {classe.niveau}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-800 mb-6 group-hover:text-indigo-600 transition-colors h-12 flex items-center">
                {classe.nom_classe}
              </h3>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <Users size={18} className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold">{t('effectif')}</p>
                    <p className="text-sm font-black text-slate-700">{classe.eleves_count || 0} {t('eleves')}</p>
                  </div>
                </div>

                <div className="text-right">
                    <p className="text-[10px] text-slate-400 uppercase font-bold text-right">{t('school_year')}</p>
                    <p className="text-xs font-bold text-slate-500 italic">{classe.annee_scolaire}</p>
                </div>
              </div>

              <button className="mt-4 w-full flex items-center justify-center gap-1 text-indigo-600 text-xs font-bold py-2 rounded-lg bg-indigo-50/50 hover:bg-indigo-50 transition-colors uppercase">
                {t('manage_class')} <ChevronRight size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200 border border-white/20">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">{editingId ? t('edit_class') : t('add_class')}</h2>
                <p className="text-slate-500 text-sm">{t('add_class_hint', 'Créez une nouvelle section pour l\'école.')}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 bg-slate-50 p-2 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSaveClass} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('class_name')}</label>
                <div className="relative">
                   <GraduationCap size={18} className="absolute left-3 top-3 text-slate-400" />
                   <input required type="text" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-slate-50" 
                     placeholder="ex: 3ème Année Info"
                     value={formData.nom_classe}
                     onChange={e => setFormData({...formData, nom_classe: e.target.value})} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('level')}</label>
                <div className="relative">
                   <LayoutGrid size={18} className="absolute left-3 top-3 text-slate-400" />
                   <input required type="text" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-slate-50"
                     placeholder="ex: Licence 3"
                     value={formData.niveau}
                     onChange={e => setFormData({...formData, niveau: e.target.value})} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('school_year')}</label>
                <div className="relative">
                   <Calendar size={18} className="absolute left-3 top-3 text-slate-400" />
                   <input required type="text" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-slate-50"
                     placeholder="ex: 2024-2025"
                     value={formData.annee_scolaire}
                     onChange={e => setFormData({...formData, annee_scolaire: e.target.value})} />
                </div>
              </div>

              <div className="flex gap-4 pt-6 mt-2 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all active:scale-95"
                >
                  {t('cancel')}
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/30 active:scale-95"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Classes;