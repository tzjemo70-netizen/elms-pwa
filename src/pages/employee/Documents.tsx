import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { documentsApi } from '../../api/documents';
import { Upload, File, Trash2, Download } from 'lucide-react';
import { formatDateTime, formatDate } from '../../utils/date';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import type { Document } from '../../types';

export default function EmployeeDocuments() {
  const { session } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });

  useEffect(() => {
    if (session?.userId) {
      loadDocuments();
    }
  }, [session?.userId]);

  const loadDocuments = async () => {
    setLoading(true);
    const data = await documentsApi.list(session?.userId || '');
    setDocuments(data);
    setLoading(false);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const result = await documentsApi.upload({
        employeeId: session?.userId || '',
        name: file.name,
        fileType: file.type,
        fileSize: `${(file.size / 1024).toFixed(2)} KB`,
        fileData: reader.result as string,
      });

      if (result.success) {
        loadDocuments();
      }

      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async () => {
    if (!deleteConfirm.id) return;
    await documentsApi.delete(deleteConfirm.id);
    setDeleteConfirm({ open: false, id: null });
    loadDocuments();
  };

  const handleDownload = (doc: Document) => {
    if (doc.file_data) {
      const link = document.createElement('a');
      link.href = doc.file_data;
      link.download = doc.name;
      link.click();
    }
  };

  const FILE_ICONS: Record<string, string> = {
    'application/pdf': '📄',
    'image/': '🖼️',
    'application/': '📁',
  };

  const getFileIcon = (type: string | null) => {
    if (!type) return '📄';
    if (type.includes('pdf')) return '📄';
    if (type.includes('image')) return '🖼️';
    if (type.includes('spreadsheet') || type.includes('excel')) return '📊';
    if (type.includes('document') || type.includes('word')) return '📝';
    return '📁';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Documents</h1>
        <label className="flex items-center gap-2 px-4 py-2.5 bg-[#3F51B5] text-white text-sm font-semibold rounded-xl hover:opacity-90 cursor-pointer">
          <Upload size={18} />
          {uploading ? 'Uploading...' : 'Upload Document'}
          <input type="file" onChange={handleUpload} disabled={uploading} className="hidden" />
        </label>
      </div>

      {documents.length === 0 ? (
        <EmptyState icon={File} title="No documents" description="Upload your documents here for easy access." action={{ label: 'Upload Document', onClick: () => document.querySelector('input[type="file"]')?.click() }} />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="divide-y divide-gray-100">
            {documents.map(doc => (
              <div key={doc.id} className="p-4 flex items-center gap-4 hover:bg-gray-50">
                <div className="text-2xl">{getFileIcon(doc.file_type)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                  <p className="text-xs text-gray-500">
                    {doc.file_size} - Uploaded {formatDate(doc.uploaded_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleDownload(doc)} className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 hover:text-blue-700">
                    <Download size={18} />
                  </button>
                  <button onClick={() => setDeleteConfirm({ open: true, id: doc.id })} className="p-2 hover:bg-red-50 rounded-lg text-red-600 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteConfirm.open}
        title="Delete Document"
        message="Are you sure you want to delete this document? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm({ open: false, id: null })}
        variant="danger"
      />
    </div>
  );
}
