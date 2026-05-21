import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

const Dashboard = () => {
    const { t } = useTranslation();
    const [user, setUser] = useState(null);
    const [classes, setClasses] = useState([]);
    const [selectedClasse, setSelectedClasse] = useState('');
    const [absences, setAbsences] = useState([]);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initDashboard = async () => {
            try {
                const userRes = await axios.get('/api/user');
                setUser(userRes.data);

                if (userRes.data.role === 'admin' || userRes.data.role === 'professeur') {
                    const classesRes = await axios.get('/api/classes');
                    setClasses(classesRes.data);
                }

                if (userRes.data.role === 'admin') {
                    const msgRes = await axios.get('/api/admin/messages');
                    setMessages(msgRes.data.data);
                }
            } catch (err) {
                console.error("Erreur chargement profil", err);
            } finally {
                setLoading(false);
            }
        };
        initDashboard();
    }, []);

    const fetchAbsences = async (classeId) => {
        setSelectedClasse(classeId);
        if (!classeId) return;
        try {
            const res = await axios.get(`/api/presences?classe_id=${classeId}`);
            setAbsences(res.data.data);
        } catch (err) {
            console.error("Erreur chargement absences", err);
        }
    };

    if (loading) return <div className="p-10 text-center">{t('loading')}</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">{t('welcome')}, {user?.name}</h1>
                <p className="text-slate-500">{t('welcome_back')}</p>
            </header>

            {(user?.role === 'admin' || user?.role === 'professeur') && (
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <label className="block text-sm font-medium mb-2">{t('select_class')}</label>
                        <select 
                            className="w-full p-3 rounded-xl border-slate-200"
                            onChange={(e) => fetchAbsences(e.target.value)}
                            value={selectedClasse}
                        >
                            <option value="">-- {t('select_class_placeholder')} --</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.nom_classe}</option>)}
                        </select>
                    </div>

                    {selectedClasse && (
                        <div className="card-stat">
                            <h2 className="text-xl font-bold mb-4">{t('absences')}</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-slate-400 text-sm uppercase">
                                            <th className="pb-3">{t('stagiaires')}</th>
                                            <th className="pb-3">{t('matiere')}</th>
                                            <th className="pb-3">{t('absence_status')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {absences.map(abs => (
                                            <tr key={abs.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="py-4 font-medium">{abs.eleve.nom} {abs.eleve.prenom}</td>
                                                <td className="py-4">{abs.matiere?.nom_matiere || 'N/A'}</td>
                                                <td className="py-4 font-bold text-red-600">{abs.statut}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {user?.role === 'admin' && messages.length > 0 && (
                        <div className="card-stat mt-8">
                            <h2 className="text-xl font-bold mb-4">💬 Messages Récents (Surveillance)</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-slate-400 text-sm uppercase">
                                            <th className="pb-3">Expéditeur</th>
                                            <th className="pb-3">Destinataire (Prof)</th>
                                            <th className="pb-3">Message</th>
                                            <th className="pb-3">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {messages.map(msg => (
                                            <tr key={msg.id} className="hover:bg-slate-50">
                                                <td className="py-4 font-medium">{msg.sender_name}</td>
                                                <td className="py-4">{msg.teacher_name}</td>
                                                <td className="py-4 italic">"{msg.content}"</td>
                                                <td className="py-4 text-sm text-slate-500">{new Date(msg.created_at).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
export default Dashboard;
