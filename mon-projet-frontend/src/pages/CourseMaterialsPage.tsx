import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import { Loader2, BookOpen, Download, Upload, Trash2 } from 'lucide-react';

interface CourseMaterial {
  id: number;
  title: string;
  description: string | null;
  file_path: string;
  professor_id: number;
  classe_id: number;
  matiere_id: number;
  created_at: string;
  professor: { name: string };
  matiere: { nom_matiere: string };
}

interface Classe {
  id: number;
  nom_classe: string;
}

interface Matiere {
  id: number;
  nom_matiere: string;
}

const CourseMaterialsPage = () => {
  const { t } = useTranslation();
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [newMaterial, setNewMaterial] = useState({
    title: '',
    description: '',
    file: null as File | null,
    classe_id: '',
    matiere_id: '',
  });
  const [classes, setClasses] = useState<Classe[]>([]);
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [uploading, setUploading] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState(''); // To determine if professor or student

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const res = await api.get('/user');
        setCurrentUserRole(res.data.role);
      } catch (error) {
        console.error("Error fetching user role:", error);
      }
    };
    fetchUserRole();
  }, []);

  useEffect(() => {
    const fetchMaterials = async () => {
      setLoading(true);
      try {
        const res = await api.get('/course-materials');
        setMaterials(res.data.data);
      } catch (error) {
        console.error("Error fetching course materials:", error);
        alert(t('error_loading_materials', 'Erreur lors du chargement des supports de cours.'));
      } finally {
        setLoading(false);
      }
    };

    const fetchResources = async () => {
      try {
        const [classesRes, matieresRes] = await Promise.all([
          api.get('/classes'),
          api.get('/matieres'),
        ]);
        setClasses(classesRes.data.data || classesRes.data);
        setMatieres(matieresRes.data.data || matieresRes.data);
      } catch (error) {
        console.error("Error fetching resources:", error);
        alert(t('error_loading_resources', 'Erreur lors du chargement des ressources.'));
      }
    };

    fetchMaterials();
    fetchResources();
  }, [t, currentUserRole]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewMaterial({ ...newMaterial, file: e.target.files[0] });
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMaterial.file) {
      alert(t('no_file_selected', 'Veuillez sélectionner un fichier.'));
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('title', newMaterial.title);
    formData.append('description', newMaterial.description);
    formData.append('file', newMaterial.file);
    formData.append('classe_id', newMaterial.classe_id);
    formData.append('matiere_id', newMaterial.matiere_id);

    try {
      await api.post('/course-materials', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      alert(t('upload_success', 'Support de cours téléchargé avec succès !'));
      setUploadModalOpen(false);
      setNewMaterial({ title: '', description: '', file: null, classe_id: '', matiere_id: '' });
      // Re-fetch materials
      const res = await api.get('/course-materials');
      setMaterials(res.data.data);
    } catch (error) {
      console.error("Error uploading material:", error);
      alert(t('error_uploading_material', 'Erreur lors du téléchargement du support de cours.'));
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (materialId: number, fileName: string) => {
    try {
      console.log('Attempting to download material:', materialId, fileName);
      const response = await api.get(`/course-materials/${materialId}/download`, {
        responseType: 'blob', // Important for file downloads
      });
      console.log('Download response received:', response);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName); // Or use material.title + extension
      document.body.appendChild(link);
      link.click();
      link.remove();
      console.log('Download initiated successfully');
    } catch (error: any) {
      console.error("Error downloading material:", error);
      console.error("Error response:", error.response);
      console.error("Error status:", error.response?.status);
      console.error("Error data:", error.response?.data);
      alert(t('error_downloading_material', 'Erreur lors du téléchargement du fichier.'));
    }
  };

  const handleDelete = async (materialId: number) => {
    if (!window.confirm(t('delete_confirm', 'Supprimer cet élément ?'))) return;
    try {
      await api.delete(`/course-materials/${materialId}`);
      setMaterials(materials.filter(m => m.id !== materialId));
      alert(t('delete_success', 'Support de cours supprimé avec succès.'));
    } catch (error) {
      console.error("Error deleting material:", error);
      alert(t('error_deleting_material', 'Erreur lors de la suppression du support de cours.'));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="animate-spin text-emerald-600" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <BookOpen className="text-emerald-600" /> {t('course_materials')}
        </h1>
        {currentUserRole === 'professeur' && (
          <button
            onClick={() => setUploadModalOpen(true)}
            className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-200 active:scale-95 transition-all"
          >
            <Upload size={20} /> {t('upload_material')}
          </button>
        )}
      </div>

      {materials.length === 0 ? (
        <p className="text-slate-500 text-center py-10">{t('no_materials_found', 'Aucun support de cours trouvé.')}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.map((material) => (
            <div key={material.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative">
              <h3 className="font-bold text-slate-800 text-lg mb-2">{material.title}</h3>
              {material.description && <p className="text-sm text-slate-600 mb-3">{material.description}</p>}
              <div className="text-xs text-slate-500 space-y-1">
                <p><strong>{t('subject')}:</strong> {material.matiere?.nom_matiere}</p>
                <p><strong>{t('class')}:</strong> {classes.find(c => c.id === material.classe_id)?.nom_classe || 'N/A'}</p>
                <p><strong>{t('professor')}:</strong> {material.professor?.name}</p>
                <p><strong>{t('uploaded_on')}:</strong> {new Date(material.created_at).toLocaleDateString('fr-FR')}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleDownload(material.id, material.title)}
                  className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors"
                >
                  <Download size={16} /> {t('download')}
                </button>
                {currentUserRole === 'professeur' && (
                  <button
                    onClick={() => handleDelete(material.id)}
                    className="bg-red-500 text-white px-4 py-2 rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-red-600 transition-colors"
                  >
                    <Trash2 size={16} /> {t('delete')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in duration-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">{t('upload_material')}</h2>
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">{t('title')}</label>
                <input
                  type="text"
                  required
                  value={newMaterial.title}
                  onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
                  className="mt-1 block w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">{t('description')}</label>
                <textarea
                  value={newMaterial.description}
                  onChange={(e) => setNewMaterial({ ...newMaterial, description: e.target.value })}
                  rows={3}
                  className="mt-1 block w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">{t('class')}</label>
                <select
                  required
                  value={newMaterial.classe_id}
                  onChange={(e) => setNewMaterial({ ...newMaterial, classe_id: e.target.value })}
                  className="mt-1 block w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">{t('select_class_placeholder')}</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.nom_classe}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">{t('subject')}</label>
                <select
                  required
                  value={newMaterial.matiere_id}
                  onChange={(e) => setNewMaterial({ ...newMaterial, matiere_id: e.target.value })}
                  className="mt-1 block w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">{t('select_subject')}</option>
                  {matieres.map(m => <option key={m.id} value={m.id}>{m.nom_matiere}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">{t('file')}</label>
                <input
                  type="file"
                  required
                  onChange={handleFileChange}
                  className="mt-1 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                >
                  {uploading ? <Loader2 className="animate-spin mr-2" size={16} /> : <Upload size={16} className="mr-2" />}
                  {t('upload')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseMaterialsPage;
