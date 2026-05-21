import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Plus,
  X,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Calendrier = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isProf = user?.role === 'professeur';
  const canEdit = isAdmin || isProf;

  const [currentDate, setCurrentDate] = useState(new Date());
  
  const [events, setEvents] = useState([
    { id: 1, date: new Date(2026, 4, 15), title: 'Examen', time: '08:30', room: 'Amphi A', color: 'bg-rose-500' },
    { id: 2, date: new Date(2026, 4, 18), title: 'Réunion Professeurs', time: '14:00', room: 'Salle 4', color: 'bg-indigo-500' },
    { id: 3, date: new Date(2026, 4, 22), title: 'Conseil de Classe', time: '16:30', room: 'Direction', color: 'bg-amber-500' },
    { id: 4, date: new Date(2026, 4, 22), title: 'Révision', time: '9:30', room: 'salle 9', color: 'bg-amber-500' },
     { id: 5, date: new Date(2026, 4, 22), title: 'sport', time: '11:30', room: 'terrain', color: 'bg-amber-500' },
  ]);

  const [weeklyTimetable] = useState([
     { day: 1, subject: 'Programmation Web', time: '08:30', color: 'border-l-4 border-teal-500 bg-teal-50/50' },
     { day: 2, subject: 'Mathématiques', time: '10:45', color: 'border-l-4 border-rose-500 bg-rose-50/50' },
     { day: 4, subject: 'Anglais Tech', time: '14:00', color: 'border-l-4 border-amber-500 bg-amber-50/50' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    room: '',
    type: 'bg-teal-600'
  });

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const monthNames = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  const days = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const newEvent = {
      id: Date.now(),
      title: formData.title,
      date: new Date(formData.date),
      time: formData.time,
      room: formData.room,
      color: formData.type
    };
    setEvents([...events, newEvent]);
    setIsModalOpen(false);
    setFormData({ title: '', date: '', time: '', room: '', type: 'bg-teal-600' });
  };

  const openAddModal = (dateStr?: string) => {
    if (!canEdit) return;
    setFormData({ ...formData, date: dateStr || '' });
    setIsModalOpen(true);
  };

  const renderDays = () => {
    const totalDays = daysInMonth(year, month);
    const firstDay = firstDayOfMonth(year, month);
    const blanks = Array(firstDay).fill(null);
    const dayCells = Array.from({ length: totalDays }, (_, i) => i + 1);

    return [...blanks, ...dayCells].map((day, index) => {
      if (day === null) return <div key={`blank-${index}`} className="h-24 border-b border-r border-slate-100 bg-slate-50/30"></div>;

      const dateObj = new Date(year, month, day);
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayEvents = events.filter(e => e.date.toDateString() === dateObj.toDateString());
      const isToday = today.toDateString() === dateObj.toDateString();
      const dayOfWeek = dateObj.getDay();

      return (
        <div key={day} className={`h-32 border-b border-r border-slate-100 p-2 transition-all hover:bg-slate-50 group relative`}>
          <span className={`inline-flex items-center justify-center w-7 h-7 text-xs font-bold rounded-full ${
            isToday ? 'bg-teal-600 text-white shadow-lg shadow-teal-200' : 'text-slate-500'
          }`}>
            {day}
          </span>
          
          <div className="mt-1 space-y-1 overflow-y-auto max-h-[70%] custom-scrollbar">
            {dayEvents.map(event => (
              <div key={event.id} className={`${event.color} text-white text-[9px] p-1 rounded-md font-bold truncate shadow-sm`}>
                {event.time} - {event.title}
              </div>
            ))}
            {weeklyTimetable.filter(t => t.day === dayOfWeek).map((t, i) => (
               <div key={`t-${i}`} className={`text-slate-700 text-[8px] p-1 rounded-sm font-bold truncate ${t.color}`}>
                  {t.time} - {t.subject}
               </div>
            ))}
          </div>

          {canEdit && (
            <button 
              onClick={() => openAddModal(dateString)}
              className="absolute bottom-2 right-2 p-1 bg-white border border-slate-100 rounded-lg text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:text-teal-600 active:scale-90"
            >
              <Plus size={14} />
            </button>
          )}
        </div>
      );
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <CalendarIcon className="text-teal-600" /> {t('calendrier_scolaire', 'Calendrier Scolaire')}
          </h1>
          <p className="text-slate-500 text-sm">{t('calendar_hint', 'Gérez les événements, examens et réunions.')}</p>
        </div>
        
        <div className="flex items-center bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
          <button onClick={prevMonth} className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-600">
            <ChevronLeft size={20} />
          </button>
          <div className="px-4 font-black text-slate-800 min-w-[150px] text-center">
            {monthNames[month]} {year}
          </div>
          <button onClick={nextMonth} className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-600">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
          <div className="grid grid-cols-7 bg-slate-900 text-white">
            {days.map(d => (
              <div key={d} className="py-4 text-center text-[10px] font-black uppercase tracking-widest opacity-60">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 border-l border-slate-100">
            {renderDays()}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-teal-600 p-6 rounded-[2rem] text-white shadow-xl shadow-teal-100">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Clock size={20} /> Prochains Événements
            </h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {events.sort((a,b) => a.date.getTime() - b.date.getTime()).filter(e => e.date >= new Date()).slice(0, 5).map(event => (
                <div key={event.id} className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10 group hover:bg-white/20 transition-all cursor-pointer">
                  <p className="text-[10px] font-black opacity-60 mb-1">{event.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</p>
                  <p className="font-bold text-sm mb-2">{event.title}</p>
                  <div className="flex items-center gap-3 text-[10px] opacity-80">
                    <span className="flex items-center gap-1"><Clock size={12} /> {event.time}</span>
                    <span className="flex items-center gap-1"><MapPin size={12} /> {event.room}</span>
                  </div>
                </div>
              ))}
            </div>
            {canEdit && (
              <button 
                onClick={() => openAddModal()}
                className="w-full mt-6 py-3 bg-white text-teal-600 rounded-xl font-bold text-xs shadow-lg active:scale-95 transition-all hover:bg-slate-50"
              >
                Ajouter un événement
              </button>
            )}
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
             <h3 className="font-bold text-slate-800 mb-4">Légende</h3>
             <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div> Examens
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
                  <div className="w-3 h-3 rounded-full bg-indigo-500"></div> Réunions
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div> Conseil
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
                  <div className="w-3 h-3 rounded-full bg-teal-600"></div> Aujourd'hui
                </div>
             </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Nouvel Événement</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 bg-slate-50 p-2 rounded-xl transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleAddEvent} className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Titre de l'événement</label>
                <input required type="text" className="w-full px-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:ring-2 focus:ring-teal-500 outline-none transition-all font-bold text-slate-700" 
                  placeholder="Ex: Examen de rattrapage" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Date</label>
                  <input required type="date" className="w-full px-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:ring-2 focus:ring-teal-500 outline-none transition-all text-sm font-bold text-slate-700"
                    value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Heure</label>
                  <input required type="time" className="w-full px-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:ring-2 focus:ring-teal-500 outline-none transition-all text-sm font-bold text-slate-700"
                    value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Lieu / Salle</label>
                <div className="relative">
                   <MapPin size={18} className="absolute left-4 top-3.5 text-slate-300" />
                   <input required type="text" className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:ring-2 focus:ring-teal-500 outline-none transition-all font-bold text-slate-700"
                    placeholder="Ex: Salle 12" value={formData.room} onChange={e => setFormData({...formData, room: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Type d'événement</label>
                <div className="flex gap-3 mt-2">
                  {[
                    { color: 'bg-rose-500', label: 'Examen' },
                    { color: 'bg-indigo-500', label: 'Réunion' },
                    { color: 'bg-amber-500', label: 'Conseil' },
                    { color: 'bg-teal-600', label: 'Autre' }
                  ].map(t => (
                    <button 
                      key={t.color}
                      type="button"
                      onClick={() => setFormData({...formData, type: t.color})}
                      className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all border-2 ${formData.type === t.color ? 'border-slate-800' : 'border-transparent opacity-60'}`}
                    >
                      <div className={`w-3 h-3 ${t.color} rounded-full mx-auto mb-1`}></div>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-4 bg-slate-50 text-slate-500 rounded-2xl font-bold hover:bg-slate-100 transition-all">
                  Annuler
                </button>
                <button type="submit" className="flex-1 px-4 py-4 bg-teal-600 text-white rounded-2xl font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2">
                  <Check size={18} /> Confirmer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendrier;
