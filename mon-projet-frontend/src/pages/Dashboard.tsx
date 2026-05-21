import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  FileSpreadsheet,
  TrendingUp,
  Calendar as CalendarIcon,
  Clock,
  Loader2,
  Circle, 
  ClipboardX,
  ShieldCheck,
  UserCheck,
  FileDown,
  BookOpenCheck

} from 'lucide-react';
import api from '../api/axios';

const Dashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  const [counts, setCounts] = useState({
    students: 0,
    classes: 0,
    subjects: 0,
    grades: 0,
    professeurs: 0,
    absences: 0, // Ajout du compteur absences
    courseMaterials: 0 // New: Course Materials count
  });
  
  const [loading, setLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);
  const [showOnline, setShowOnline] = useState(false);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [serverTime, setServerTime] = useState<any>(null);
  const [currentDate] = useState(new Date());

  // Logique Mini-Calendrier
  const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthDays = Array.from({ length: daysInMonth(currentDate.getFullYear(), currentDate.getMonth()) }, (_, i) => i + 1);
  const blanks = Array(firstDay).fill(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [statsRes, usersRes, notesRes, matieresRes] = await Promise.allSettled([
          api.get('/view/all-stats'),
          api.get('/online-users'),
          api.get('/notes'),
          api.get('/matieres')
        ]);

        const statsData = statsRes.status === 'fulfilled' && statsRes.value?.data?.stats ? statsRes.value.data.stats : null;
        const usersData = usersRes.status === 'fulfilled' && usersRes.value?.data ? usersRes.value.data : null;
        const notesData = notesRes.status === 'fulfilled' && notesRes.value?.data ? notesRes.value.data.data || notesRes.value.data : [];
        const matieresData = matieresRes.status === 'fulfilled' && matieresRes.value?.data ? matieresRes.value.data.data || matieresRes.value.data : [];

        const subjectsList = Array.isArray(matieresData) ? matieresData : [];
        const notesList = Array.isArray(notesData) ? notesData : [];
        const colors = ['bg-emerald-500', 'bg-indigo-500', 'bg-rose-500', 'bg-amber-500', 'bg-teal-500', 'bg-blue-500'];

        const dynamicPerf = subjectsList.map((m: any, index: number) => {
          const subjectNotes = notesList.filter((n: any) => n.matiere_id === m.id);
          const avg = subjectNotes.length > 0 ? subjectNotes.reduce((sum: number, n: any) => sum + parseFloat(n.note), 0) / subjectNotes.length : 0;
          return { subject: m.nom_matiere, rate: Math.round((avg / 20) * 100), color: colors[index % colors.length], height: `h-[${Math.round((avg / 20) * 100)}%]` };
        }).filter((p: any) => p.rate > 0);

        let totalProfesseurs = statsData?.total_professeurs ?? null;
        let totalAbsences = statsData?.total_absences ?? null;
        let totalCourseMaterials = statsData?.total_materiels ?? null;

        if (totalProfesseurs === null || totalAbsences === null || totalCourseMaterials === null) {
          const [profsRes, presencesRes, courseMaterialsRes] = await Promise.allSettled([
            api.get('/professeurs'),
            api.get('/presences'),
            api.get('/course-materials')
          ]);

          if (totalProfesseurs === null && profsRes.status === 'fulfilled' && Array.isArray(profsRes.value.data.data || profsRes.value.data)) {
            const profs = profsRes.value.data.data || profsRes.value.data;
            totalProfesseurs = profs.length;
          }

          if (totalAbsences === null && presencesRes.status === 'fulfilled' && Array.isArray(presencesRes.value.data.data || presencesRes.value.data)) {
            const presences = presencesRes.value.data.data || presencesRes.value.data;
            totalAbsences = presences.filter((p: any) => p.statut === 'absent').length;
          }

          if (totalCourseMaterials === null && courseMaterialsRes.status === 'fulfilled' && Array.isArray(courseMaterialsRes.value.data.data || courseMaterialsRes.value.data)) {
            const courseMaterials = courseMaterialsRes.value.data.data || courseMaterialsRes.value.data;
            totalCourseMaterials = courseMaterials.length;
          }
        }

        setPerformanceData(dynamicPerf);
        setCounts({
          students: statsData?.total_eleves ?? 0,
          classes: statsData?.total_classes ?? 0,
          subjects: statsData?.total_matieres ?? 0,
          grades: notesList.length,
          professeurs: totalProfesseurs ?? 0,
          absences: totalAbsences ?? 0,
          courseMaterials: totalCourseMaterials ?? 0
        });

        setOnlineUsers(usersData?.users || []);
        setServerTime(usersData?.server_time);
      } catch (error) {
        setCounts({ students: 0, classes: 0, subjects: 0, grades: 0, professeurs: 0, absences: 0 ,courseMaterials: 0});
        console.error('Erreur stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const downloadStudentsPDF = async () => {
    try {
      const response = await api.get('/export/eleves-pdf', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'liste_eleves.pdf');
      document.body.appendChild(link);
      link.click();
    } catch (e) { alert("Erreur lors du téléchargement du PDF"); }
  };

  // Configuration des cartes de statistiques
  const stats = [
    { label: t('stagiaires'), value: counts.students, icon: Users, color: 'bg-teal-500', shadow: 'shadow-teal-200', path: '/eleves' },
    { label: t('classes'), value: counts.classes, icon: BookOpen, color: 'bg-emerald-500', shadow: 'shadow-emerald-200', path: '/classes' },
    { label: t('professeurs'), value: counts.professeurs, icon: GraduationCap, color: 'bg-indigo-600', shadow: 'shadow-indigo-200', path: '/professeurs' },
    { label: t('matieres'), value: counts.subjects, icon: FileSpreadsheet, color: 'bg-amber-500', shadow: 'shadow-amber-200', path: '/matieres' },
    { label: t('absences'), value: counts.absences, icon: ClipboardX, color: 'bg-red-500', shadow: 'shadow-red-200', path: '/absences' },
    { label: t('course_materials'), value: counts.courseMaterials, icon: BookOpenCheck, color: 'bg-purple-500', shadow: 'shadow-purple-200', path: '/course-materials' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-teal-600" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('dashboard')}</h1>
          <p className="text-slate-500 text-sm mt-1">{t('welcome_back', 'Bienvenue dans votre espace de gestion.')}</p>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={() => navigate('/absences')}
            className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-95 text-sm"
          >
            <ClipboardX size={18} />
            <span>{t('absences')}</span>
          </button>
          <button 
            onClick={downloadStudentsPDF}
            className="bg-rose-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-rose-700 transition-all flex items-center gap-2 shadow-lg shadow-rose-600/20 active:scale-95 text-sm"
          >
            <FileDown size={18} />
            <span>Exporter Élèves (PDF)</span>
          </button>
        </div>
        
        {serverTime && (
          <div className="bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{serverTime.day} {serverTime.date}</span>
              <span className="text-lg font-black text-teal-600 leading-none">{serverTime.time}</span>
            </div>
            <Clock className="text-slate-300" size={24} />
          </div>
        )}
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            onClick={() => navigate(stat.path, { state: { openAddModal: true } })}
            className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group cursor-pointer active:scale-95"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center text-white shadow-lg ${stat.shadow} transform group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <div className="bg-slate-50 p-2 rounded-lg">
                <TrendingUp size={16} className="text-emerald-500" />
              </div>
            </div>
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
              <p className="text-3xl font-black text-slate-800 mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* PROFESSEURS & ABSENCES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-slate-800">{t('professeurs')} & {t('absences')}</h3>
            <p className="text-slate-500 text-sm mt-1">{t('professeurs_absences_desc', 'Vue d’ensemble des professeurs et des absences enregistrées pour aujourd’hui.')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <GraduationCap className="text-indigo-600" size={24} />
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">{t('professeurs')}</p>
                  <p className="text-3xl font-black text-slate-800">{counts.professeurs}</p>
                </div>
              </div>
              <p className="text-sm text-slate-500">{t('professeurs_dashboard_info', 'Nombre total de professeurs actifs.')}</p>
            </div>
            <div className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <ClipboardX className="text-rose-600" size={24} />
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">{t('absences')}</p>
                  <p className="text-3xl font-black text-slate-800">{counts.absences}</p>
                </div>
              </div>
              <p className="text-sm text-slate-500">{t('absences_dashboard_info', 'Total des absences enregistrées aujourd’hui.')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* GRAPHS & MINI-CALENDAR */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Analyse de Performance */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50 relative overflow-hidden">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="font-bold text-slate-800 text-xl flex items-center gap-2">
                <TrendingUp className="text-emerald-600" size={24} /> 
                {t('performance_analytics', 'Analyse de Performance')}
              </h3>
              <p className="text-slate-400 text-xs font-medium mt-1">{t('success_rate_desc', 'Taux de réussite moyen par module')}</p>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
               <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest px-2">Live Data</span>
            </div>
          </div>
          
          <div className="flex items-end justify-around h-64 gap-4 mt-4">
            {performanceData.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center gap-4 flex-1 group">
                <div className="relative w-full flex justify-center items-end h-full">
                  <div className="absolute -top-10 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {item.rate}%
                  </div>
                  <div className={`w-12 ${item.height} ${item.color} rounded-t-2xl rounded-b-lg shadow-lg opacity-80 group-hover:opacity-100 transition-all transform group-hover:scale-x-110`}></div>
                </div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter truncate w-full text-center">{item.subject}</span>
              </div>
            ))}
          </div>
        </div>

        {/* MINI CALENDRIER */}
        <div className="bg-[#0f172a] p-8 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden flex flex-col">
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold uppercase tracking-tight text-teal-400">
                  {currentDate.toLocaleString('fr-FR', { month: 'long', year: 'numeric' })}
                </h3>
                <CalendarIcon size={20} className="text-slate-500" />
              </div>

              <div className="grid grid-cols-7 mb-2">
                {['D','L','M','M','J','V','S'].map((d, i) => (
                  <div key={`header-${d}-${i}`} className="text-center text-[10px] font-black text-slate-500">{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {blanks.map((_, i) => <div key={`b-${i}`} className="h-8"></div>)}
                {monthDays.map(day => {
                  const isToday = day === currentDate.getDate();
                  return (
                    <div key={day} className={`h-8 flex items-center justify-center text-xs font-bold rounded-lg transition-all ${
                      isToday ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/50' : 'hover:bg-white/10 text-slate-300'
                    }`}>
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>
            
            <button 
              onClick={() => navigate('/calendrier')}
              className="mt-auto relative z-10 w-full py-4 bg-teal-600 text-white rounded-2xl font-bold text-xs shadow-lg shadow-teal-900/40 active:scale-95 transition-all hover:bg-teal-500"
            >
                {t('open_full_calendar', 'Ouvrir le calendrier complet')}
            </button>
        </div>
      </div>

      {/* SECTION UTILISATEURS EN LIGNE */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <UserCheck className="text-teal-600" />
              {t('online_status', 'Statut de Connexion')}
            </h3>
            <p className="text-slate-500 text-sm mt-1">{t('view_connected_users', 'Voir qui est actuellement sur la plateforme.')}</p>
          </div>
          
          <button 
            onClick={() => setShowOnline(!showOnline)}
            className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-lg hover:bg-slate-800 transition-all flex items-center gap-2 active:scale-95"
          >
            <Circle size={12} className={showOnline ? 'text-red-500 fill-current' : 'text-emerald-500 fill-current animate-pulse'} />
            {showOnline ? t('hide_users', 'Masquer la liste') : t('show_online_users', 'Afficher les utilisateurs')}
          </button>
        </div>

        {showOnline && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {onlineUsers.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:shadow-md transition-all">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-sm ${
                      u.role === 'admin' ? 'bg-rose-500' : u.role === 'professeur' ? 'bg-indigo-500' : 'bg-teal-500'
                    }`}>
                      {u.name.charAt(0)}
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${u.is_online ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 leading-tight">{u.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{u.role}</p>
                  </div>
                </div>
                {u.role === 'admin' && <ShieldCheck size={16} className="text-rose-400" />}
              </div>
            ))}
          </div>
        )}
      </div>
          </div>
  );
};

export default Dashboard;

