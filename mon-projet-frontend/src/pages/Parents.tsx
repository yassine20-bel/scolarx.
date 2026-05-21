import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Users, 
  MessageSquare, 
  Bell, 
  ChevronRight, 
  Loader2,
  AlertTriangle,
  Send,
  User as UserIcon,
  BookOpen
} from 'lucide-react';
import api from '../api/axios';

interface Child {
  id: number;
  nom: string;
  prenom: string;
  moyenne_generale: number;
  alerte_performance: boolean;
  classe?: {
    nom_classe: string;
  };
  notes: Array<{
    id: number;
    note: number;
    matiere: {
      nom_matiere: string;
    };
  }>;
}

const Parents = () => {
  const { t, i18n } = useTranslation();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const response = await api.get('/parent/enfants');
      setChildren(response.data.data);
    } catch (error) {
      console.error("Erreur chargement enfants:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleContactTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChild || !message) return;

    try {
      setSending(true);
      await api.post('/parent/contact-teacher', {
        child_id: selectedChild.id,
        teacher_id: 1, // Simulation
        message: message
      });
      alert(t('message_sent', 'Message envoyé avec succès !'));
      setIsModalOpen(false);
      setMessage("");
    } catch (error) {
      alert(t('error_sending'));
    } finally {
      setSending(false);
    }
  };

  const cardStyle = "bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group";

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-teal-600">
        <Loader2 size={40} className="animate-spin mb-4" />
        <p className="font-medium">{t('loading')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <Users className="text-teal-600" /> {t('parents_interface')}
          </h1>
          <p className="text-slate-500 text-sm mt-1">{t('my_children')}</p>
        </div>
        <div className="relative">
            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400">
                <Bell size={20} />
                {children.some(c => c.alerte_performance) && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>
                )}
            </div>
        </div>
      </div>

      {children.length === 0 ? (
        <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] py-20 text-center">
          <p className="text-slate-400 font-medium">{t('no_children_found')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {children.map((child) => (
            <div key={child.id} className={cardStyle}>
              {/* Alerte Baisse de Niveau */}
              {child.alerte_performance && (
                <div className="mb-6 flex items-center gap-3 bg-red-50 text-red-600 p-4 rounded-2xl border border-red-100 animate-pulse">
                  <AlertTriangle size={20} />
                  <span className="text-sm font-bold">{t('level_drop_alert')}</span>
                </div>
              )}

              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center text-teal-600 border border-teal-100">
                    <UserIcon size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">{child.prenom} {child.nom}</h3>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">{child.classe?.nom_classe}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-slate-400 text-[10px] font-bold uppercase mb-1">{t('average_grade')}</p>
                  <div className="flex items-center gap-2 justify-end">
                    <span className={`text-3xl font-black ${child.moyenne_generale >= 10 ? 'text-slate-800' : 'text-red-600'}`}>
                        {child.moyenne_generale || 'N/A'}
                    </span>
                    <span className="text-slate-300 text-sm font-bold">/ 20</span>
                  </div>
                </div>
              </div>

              {/* Liste des dernières notes */}
              <div className="space-y-3 mb-8">
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest ml-1">{t('performance_tracking')}</p>
                {child.notes.slice(0, 3).map((n) => (
                  <div key={n.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:border-teal-100 transition-all">
                    <div className="flex items-center gap-3">
                      <BookOpen size={16} className="text-teal-500" />
                      <span className="text-sm font-bold text-slate-700">{n.matiere.nom_matiere}</span>
                    </div>
                    <span className={`font-black ${n.note >= 10 ? 'text-teal-600' : 'text-red-500'}`}>{n.note}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <button 
                   onClick={() => { setSelectedChild(child); setIsModalOpen(true); }}
                   className="flex-1 flex items-center justify-center gap-2 py-3 bg-teal-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-teal-900/20 hover:bg-teal-700 transition-all active:scale-95"
                >
                  <MessageSquare size={18} /> {t('contact_teacher')}
                </button>
                <button className="w-12 h-12 flex items-center justify-center bg-slate-50 text-slate-400 rounded-2xl hover:bg-teal-50 hover:text-teal-600 transition-all">
                  <ChevronRight size={20} className={i18n.language === 'ar' ? 'rotate-180' : ''} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL CONTACT ENSEIGNANT */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">{t('contact_teacher')}</h2>
            <p className="text-slate-500 text-sm mb-8">
                {t('child_profile')}: <span className="font-bold text-teal-600">{selectedChild?.prenom} {selectedChild?.nom}</span>
            </p>

            <form onSubmit={handleContactTeacher} className="space-y-6">
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('message_placeholder')}
                rows={5}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:border-teal-500 focus:ring-4 focus:ring-teal-50 transition-all text-slate-700 resize-none"
              ></textarea>

              <div className="flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="flex-1 px-4 py-4 border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all"
                >
                  {t('cancel')}
                </button>
                <button 
                  type="submit" 
                  disabled={sending}
                  className="flex-1 px-4 py-4 bg-teal-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-teal-900/20 hover:bg-teal-700 transition-all disabled:opacity-50"
                >
                  {sending ? <Loader2 className="animate-spin" size={20} /> : <><Send size={18} /> {t('send_message')}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Parents;
