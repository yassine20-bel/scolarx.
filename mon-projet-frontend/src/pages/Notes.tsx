import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { 
  Plus, 
  GraduationCap, 
  BookOpen, 
  Search, 
  Trash2, 
  X, 
  ClipboardCheck,
  User,
  Star,
  Pencil,
  ChevronRight,
  Loader2
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface Note {
  id: number;
  eleve_id: number;
  matiere_id: number;
  note: number;
  eleve?: {
    nom: string;
    prenom: string;
  };
  matiere?: {
    nom_matiere: string;
  };
}

const Notes = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isProf = user?.role === 'professeur';
  const isReadOnly = user?.role === 'eleve' || user?.role === 'parent';

  const [notes, setNotes] = useState<Note[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ eleve_id: '', matiere_id: '', note: '' });

  const cardStyle = "bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-teal-200 transition-all group relative";

  useEffect(() => {
    fetchNotes();
    if (location.state?.openAddModal && (isAdmin || isProf)) {
      setIsModalOpen(true);
    }
  }, [location.state, isAdmin, isProf]);

  useEffect(() => {
    if (isModalOpen && !isReadOnly) {
      const fetchResources = async () => {
        try {
          const [stRes, subRes] = await Promise.all([api.get('/eleves'), api.get('/matieres')]);
          setStudents(stRes.data.data || stRes.data);
          setSubjects(subRes.data.data || subRes.data);
        } catch (e) { console.error("Erreur ressources:", e); }
      };
      fetchResources();
    }
  }, [isModalOpen, isReadOnly]);

  const openEditModal = (note: Note) => {
    setEditingId(note.id);
    setFormData({
      eleve_id: note.eleve_id.toString(),
      matiere_id: note.matiere_id.toString(),
      note: note.note.toString()
    });
    setIsModalOpen(true);
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notes');
      const data = response.data.data || response.data;
      setNotes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erreur chargement notes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    try {
      const payload = {
        eleve_id: Number(formData.eleve_id),
        matiere_id: Number(formData.matiere_id),
        note: Number(formData.note)
      };

      if (editingId) {
        await api.put(`/notes/${editingId}`, payload);
      } else {
        await api.post('/notes', payload);
      }

      setFormData({ eleve_id: '', matiere_id: '', note: '' });
      setEditingId(null);
      setIsModalOpen(false);
      fetchNotes();
    } catch (error) {
      const errorData = (error as any).response?.data;
      alert(errorData?.message || t('error_adding'));
    }
  };

  const deleteNote = async (id: number) => {
    if (isReadOnly) return;
    if (confirm(t('delete_confirm'))) {
      try {
        await api.delete(`/notes/${id}`);
        setNotes(notes.filter(n => n.id !== id));
      } catch (error) {
        alert(t('error_deleting'));
      }
    }
  };

  const filteredNotes = notes.filter(n => {
    const studentName = n.eleve ? `${n.eleve.prenom} ${n.eleve.nom}` : `Étudiant #${n.eleve_id}`;
    const subjectName = n.matiere ? n.matiere.nom_matiere : `Matière #${n.matiere_id}`;
    
    return studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
           subjectName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <ClipboardCheck className="text-teal-600" /> {t('saisie_notes')}
          </h1>
          <p className="text-slate-500 text-sm">{t('notes_hint', 'Enregistrez et suivez les performances scolaires.')}</p>
        </div>
        
        {(isAdmin || isProf) && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-teal-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-teal-700 transition-all flex items-center gap-2 shadow-lg shadow-teal-600/20 active:scale-95"
          >
            <Plus size={20} />
            <span>{t('add_note', 'Ajouter une Note')}</span>
          </button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input 
          type="text" 
          placeholder={t('search_note', 'Rechercher un élève ou une matière...')} 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all bg-white"
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-teal-600">
           <Loader2 className="animate-spin" size={40} />
           <p className="font-medium">{t('loading')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((n) => (
            <div key={n.id} className={cardStyle}>
              {!isReadOnly && (
                <div className="absolute top-4 right-4 flex gap-1">
                  <button 
                    onClick={() => openEditModal(n)}
                    className="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                    title={t('edit', 'Modifier')}
                  >
                    <Pencil size={16} />
                  </button>
                  <button 
                    onClick={() => deleteNote(n.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-teal-50 rounded-lg text-teal-600">
                  <User size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 leading-tight">
                    {n.eleve ? `${n.eleve.prenom} ${n.eleve.nom}` : `${t('eleves')} #${n.eleve_id}`}
                  </h3>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{t('student_id', 'ID Élève')}: {n.eleve_id}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-600 mb-6 bg-slate-50 p-2 rounded-lg">
                <BookOpen size={14} className="text-teal-500" />
                <span className="font-medium">{n.matiere ? n.matiere.nom_matiere : `${t('matieres')} #${n.matiere_id}`}</span>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <div className="flex items-center gap-2">
                  <Star size={16} className={`${n.note >= 10 ? 'text-yellow-500' : 'text-red-400'}`} fill="currentColor" />
                  <span className={`text-2xl font-black ${n.note >= 10 ? 'text-slate-800' : 'text-red-600'}`}>
                    {Number(n.note).toFixed(2)}
                  </span>
                  <span className="text-slate-400 text-xs mt-1">/ 20</span>
                </div>

                <button className="text-teal-600 hover:bg-teal-50 p-1.5 rounded-lg transition-colors">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">{t('enter_grade', 'Saisir une Note')}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleAddNote} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('select_student', 'Sélectionner le Stagiaire')}</label>
                <div className="relative">
                  <User size={18} className="absolute left-3 top-3 text-slate-400" />
                  <select required className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none bg-slate-50 appearance-none"
                    value={formData.eleve_id} onChange={e => setFormData({...formData, eleve_id: e.target.value})}>
                    <option value="">{t('choose_student', 'Choisir un élève')}</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.prenom} {s.nom}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('subject_module', 'Matière / Module')}</label>
                <div className="relative">
                  <BookOpen size={18} className="absolute left-3 top-3 text-slate-400" />
                  <select required className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none bg-slate-50 appearance-none"
                    value={formData.matiere_id} onChange={e => setFormData({...formData, matiere_id: e.target.value})}>
                    <option value="">{t('choose_subject', 'Choisir une matière')}</option>
                    {subjects.map(m => (
                      <option key={m.id} value={m.id}>{m.nom_matiere}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">{t('grade_range', 'Note (0 - 20)')}</label>
                <div className="relative">
                  <GraduationCap size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input required type="number" step="0.25" min="0" max="20" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none bg-slate-50 font-bold text-lg"
                    placeholder="20.00"
                    value={formData.note}
                    onChange={e => setFormData({...formData, note: e.target.value})} />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all">
                  {t('cancel')}
                </button>
                <button type="submit" className="flex-1 px-4 py-3 bg-teal-600 text-white rounded-2xl font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/30">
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

export default Notes;
