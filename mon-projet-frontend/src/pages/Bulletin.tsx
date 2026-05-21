import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Printer, Loader2, AlertCircle } from 'lucide-react';
import api from '../api/axios';

interface BulletinData {
  eleve: { nom: string; prenom: string; classe: string; };
  results: { matiere: string; coefficient: number; note: number; points: number; }[];
  total_points: number;
  total_coefficients: number;
  moyenne: number;
  mention: string;
}

const Bulletin = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [data, setData] = useState<BulletinData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBulletin = async () => {
      try {
        const response = await api.get(`/bulletin/${id}`);
        setData(response.data.data);
      } catch (err) {
        setError(t('error_loading'));
      } finally {
        setLoading(false);
      }
    };
    fetchBulletin();
  }, [id, t]);

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;
  if (error || !data) return <div className="text-red-500 flex items-center gap-2 p-10"><AlertCircle /> {error}</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-4 md:p-8">
      <div className="flex justify-between items-center no-print">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition-colors font-bold">
          <ArrowLeft size={20} /> {t('back')}
        </button>
        <button onClick={() => window.print()} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all">
          <Printer size={20} /> {t('print')}
        </button>
      </div>

      <div className="bg-white p-10 rounded-3xl border border-slate-200 shadow-sm print:border-none print:shadow-none" id="bulletin-content">
        <div className="flex justify-between items-start border-b-2 border-indigo-600 pb-6 mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">{t('dossier')} Scolaire</h1>
            <p className="text-indigo-600 font-bold">{t('school_year')} : 2025-2026</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold text-slate-700">{data.eleve.prenom} {data.eleve.nom}</h2>
            <p className="text-slate-500 uppercase font-black text-xs">{data.eleve.classe}</p>
          </div>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-xs uppercase font-black">
              <th className="p-4 rounded-tl-xl">{t('subject_module')}</th>
              <th className="p-4">{t('coefficient')}</th>
              <th className="p-4">{t('grade')}</th>
              <th className="p-4 rounded-tr-xl text-right">{t('points')}</th>
            </tr>
          </thead>
          <tbody className="text-slate-700">
            {data.results.map((res, idx) => (
              <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                <td className="p-4 font-bold">{res.matiere}</td>
                <td className="p-4">{res.coefficient}</td>
                <td className="p-4 font-mono">{res.note.toFixed(2)}</td>
                <td className="p-4 text-right font-mono">{res.points.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-indigo-50/30">
              <td colSpan={2} className="p-4 font-black text-slate-800">{t('total')}</td>
              <td className="p-4 font-mono font-black">{data.total_coefficients}</td>
              <td className="p-4 text-right font-mono font-black text-indigo-600">{data.total_points.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-12 flex flex-wrap gap-6 justify-between items-center bg-slate-50 p-6 rounded-2xl border border-slate-100">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase font-black">{t('average')}</span>
            <span className="text-3xl font-black text-indigo-600">{data.moyenne.toFixed(2)} / 20</span>
          </div>
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-slate-400 uppercase font-black">{t('mention')}</span>
            <span className={`text-xl font-black ${data.moyenne >= 10 ? 'text-emerald-600' : 'text-red-500'}`}>
              {data.mention}
            </span>
          </div>
        </div>
        
        <div className="mt-16 grid grid-cols-2 gap-20 text-center">
            <div className="border-t pt-4">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Cachet de l'Etablissement</p>
            </div>
            <div className="border-t pt-4">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Signature du Directeur</p>
            </div>
        </div>
      </div>
    </div>
  );
};
export default Bulletin;
