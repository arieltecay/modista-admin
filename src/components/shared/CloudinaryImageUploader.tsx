import type { FC } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import { apiClient } from '@/services/config/apiClient';
import { 
  HiCloudUpload,
  HiCollection,
  HiOutlinePhotograph, 
  HiTrash, 
  HiSparkles, 
  HiRefresh, 
  HiChevronDown,
  HiChevronUp,
  HiArrowsExpand,
  HiInformationCircle
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import { MediaLibraryModal } from './MediaLibraryModal';

type AspectRatio = 'original' | '1:1' | '16:9' | '4:5' | '9:16';

interface UploadResponse {
  imageUrl: string;
  publicId: string;
}

interface CloudinaryImageUploaderProps {
  selectedImage: string;
  onImageSelect: (imageUrl: string, publicId: string) => void;
  /** Texto guía contextual (ej: "4:5 · 1200×1500" para cursos) */
  recommendedHint?: string;
}

const CloudinaryImageUploader: FC<CloudinaryImageUploaderProps> = ({ 
  selectedImage, 
  onImageSelect,
  recommendedHint 
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [removeBackgroundOnUpload, setRemoveBackgroundOnUpload] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('original');
  const [isSmartCropping, setIsSmartCropping] = useState(false);
  const [originalUrl, setOriginalUrl] = useState<string>('');

  // Sincronizar originalUrl cuando cambia selectedImage (ej: al editar un curso existente)
  useEffect(() => {
    if (selectedImage && !isUploading) {
      setOriginalUrl(selectedImage);
    }
  }, [selectedImage, isUploading]);

  const transformedUrl = useMemo(() => {
    const sourceUrl = originalUrl || selectedImage;
    if (!sourceUrl || !sourceUrl.includes('cloudinary.com')) return sourceUrl;
    
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'ddfee9hht';
    const baseUrl = `https://res.cloudinary.com/${cloudName}/image/upload`;
    const urlParts = sourceUrl.split('/upload/');
    if (urlParts.length < 2) return sourceUrl;
    
    const pathAfterUpload = urlParts[1];
    const pathParts = pathAfterUpload.split('/');
    // Saltar segmento de versión (v1234567890)
    if (pathParts[0].startsWith('v') && !isNaN(Number(pathParts[0].substring(1)))) {
      pathParts.shift();
    }
    // Robustez: quedarse solo con la ruta final (carpeta/archivo.ext) 
    // para ignorar cualquier transformación previa guardada en la URL
    const fileName = pathParts.slice(-2).join('/'); // ej: "modista_app/imagen.jpg"
    
    const transformations: string[] = ['f_auto,q_auto'];
    if (aspectRatio !== 'original') {
      const arMap = { '1:1': '1.0', '16:9': '1.77', '4:5': '0.8', '9:16': '0.56' };
      transformations.push(`ar_${arMap[aspectRatio]},c_pad,b_gen_fill`);
    }
    if (isSmartCropping && aspectRatio === 'original') transformations.push('c_fill,g_auto');
    
    return `${baseUrl}/${transformations.join('/')}/${fileName}`;
  }, [originalUrl, selectedImage, aspectRatio, isSmartCropping]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleUpload(file);
  };

  /** La URL original pasa a ser la fuente del preview y del formulario, igual que tras una subida. */
  const applyImage = (imageUrl: string, publicId: string) => {
    setOriginalUrl(imageUrl);
    onImageSelect(imageUrl, publicId);
    setAspectRatio('original');
    setIsSmartCropping(false);
  };

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append('removeBackground', String(removeBackgroundOnUpload));
    formData.append('image', file);
    try {
      // El interceptor de apiClient ya devuelve el cuerpo de la respuesta.
      const { imageUrl, publicId } = (await apiClient.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })) as UploadResponse;
      applyImage(imageUrl, publicId);
      toast.success('Imagen lista y optimizada');
    } catch {
      toast.error('Error al subir la imagen');
    } finally { setIsUploading(false); }
  };

  // Solo saca la imagen del formulario: queda en Cloudinary porque otro curso o el carrusel pueden usarla.
  // Se borra a mano desde la biblioteca.
  const handleClear = () => {
    onImageSelect('', '');
    setOriginalUrl('');
  };

  // Solo actualiza el preview, NO persiste en el formulario
  const applyChanges = () => { 
    toast.success('Vista aplicada al preview — los recortes se generan automáticamente en la web según el contexto'); 
  };
  
  const resetChanges = () => { 
    setAspectRatio('original'); 
    setIsSmartCropping(false); 
  };

  return (
    <div className="space-y-6 p-6 bg-white border border-gray-100 rounded-3xl shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-50 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600"><HiSparkles size={24} /></div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 tracking-tight">Cargador Inteligente</h3>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Optimización Automática Activa</p>
          </div>
        </div>
        <label className="flex items-center space-x-3 cursor-pointer group bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100 hover:border-indigo-200 transition-all">
          <span className="text-xs font-bold text-gray-600 uppercase tracking-tight">Quitar fondo</span>
          <div className="relative">
            <input type="checkbox" className="sr-only" checked={removeBackgroundOnUpload} onChange={(e) => setRemoveBackgroundOnUpload(e.target.checked)} />
            <div className={`w-10 h-5 rounded-full transition-colors ${removeBackgroundOnUpload ? 'bg-indigo-600' : 'bg-gray-300'}`}></div>
            <div className={`absolute left-1 top-1 bg-white w-3 h-3 rounded-full transition-transform ${removeBackgroundOnUpload ? 'translate-x-5' : 'translate-x-0'}`}></div>
          </div>
        </label>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="relative">
            <input type="file" id="image-upload" className="hidden" accept="image/*" onChange={handleFileChange} disabled={isUploading} />
            <label htmlFor="image-upload" className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-[2rem] transition-all cursor-pointer ${isUploading ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'hover:bg-indigo-50/30 hover:border-indigo-300 border-gray-200'}`}>
              {isUploading ? <div className="animate-spin w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full"></div> : <div className="text-center p-6"><HiCloudUpload size={40} className="mx-auto text-indigo-400 mb-2" /><p className="text-sm font-bold text-gray-800">Cargar Foto</p></div>}
            </label>
          </div>
          <button
            type="button"
            onClick={() => setIsLibraryOpen(true)}
            disabled={isUploading}
            className="w-full flex items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white py-3 text-sm font-bold text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/30 disabled:opacity-50"
          >
            <HiCollection size={20} />
            Elegir de la biblioteca
          </button>
          { (originalUrl || selectedImage) && (
            <div className="bg-gray-50/50 rounded-3xl border border-gray-100 overflow-hidden">
              <button type="button" onClick={() => setShowTools(!showTools)} className="w-full flex items-center justify-between p-4 hover:bg-gray-50">
                <div className="flex items-center space-x-2 text-indigo-600">
                  <HiArrowsExpand size={20} />
                  <span className="text-sm font-bold uppercase">Adaptar Tamaño (solo preview)</span>
                </div>
                {showTools ? <HiChevronUp size={20} /> : <HiChevronDown size={20} />}
              </button>
              {showTools && (
                <div className="p-5 pt-0 space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Ratio de aspecto</label>
                    <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)} className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                      <option value="original">Original</option>
                      <option value="1:1">1:1 (Cuadrado)</option>
                      <option value="4:5">4:5 (Curso · Retrato)</option>
                      <option value="16:9">16:9 (Banner · Panorámico)</option>
                      <option value="9:16">9:16 (Stories · Vertical)</option>
                    </select>
                  </div>
                  <div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={isSmartCropping} onChange={(e) => setIsSmartCropping(e.target.checked)} className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                      <span className="text-sm font-medium text-gray-700">Recorte inteligente (g_auto) — centra el sujeto automáticamente</span>
                    </label>
                  </div>
                  {recommendedHint && (
                    <div className="flex items-center gap-2 text-xs text-indigo-600 bg-indigo-50 px-3 py-2 rounded-xl border border-indigo-100">
                      <HiInformationCircle size={16} />
                      <span className="font-medium">Recomendado:</span> <span className="font-mono">{recommendedHint}</span>
                    </div>
                  )}
                  <div className="flex space-x-3 pt-2">
                    <button type="button" onClick={applyChanges} className="flex-1 bg-indigo-600 text-white py-2 rounded-xl text-sm font-bold" disabled={aspectRatio === 'original' && !isSmartCropping}>
                      Aplicar al preview
                    </button>
                    <button type="button" onClick={resetChanges} aria-label="Restablecer vista" className="px-4 bg-white border border-gray-200 rounded-xl">
                      <HiRefresh size={20} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="relative group rounded-[2.5rem] overflow-hidden border border-gray-100 bg-gray-50 aspect-video flex items-center justify-center shadow-inner">
          { (originalUrl || selectedImage) ? (
            <>
              <img src={transformedUrl} alt="Vista previa" className="max-w-full max-h-full object-contain" />
              <button type="button" onClick={handleClear} aria-label="Quitar imagen" title="Quitar imagen (queda en la biblioteca)" className="absolute top-4 right-4 bg-white/90 text-red-600 p-2 rounded-2xl"><HiTrash size={20} /></button>
            </>
          ) : (
            <HiOutlinePhotograph size={64} className="opacity-20" />
          )}
        </div>
      </div>
      <MediaLibraryModal isOpen={isLibraryOpen} selectedImage={originalUrl || selectedImage} onSelect={applyImage} onClose={() => setIsLibraryOpen(false)} />
    </div>
  );
};

export default CloudinaryImageUploader;