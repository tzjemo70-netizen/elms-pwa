import { supabase, handleResponse } from '../lib/supabase';
import { auditApi } from './audit';
import type { Document, ApiResponse } from '../types';

export const documentsApi = {
  async list(employeeId: string): Promise<Document[]> {
    const { data } = await handleResponse(
      supabase.from('documents').select('*').eq('employee_id', employeeId).order('uploaded_at', { ascending: false })
    );
    return data || [];
  },

  async upload(data: { employeeId: string; name: string; fileType?: string; fileSize?: string; fileData: string }): Promise<ApiResponse> {
    const { error } = await handleResponse(
      supabase.from('documents').insert({
        employee_id: data.employeeId,
        name: data.name,
        file_type: data.fileType || null,
        file_size: data.fileSize || null,
        file_data: data.fileData,
      })
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Document Uploaded', `Uploaded document: ${data.name}`);
    return { success: true, message: 'Document uploaded successfully' };
  },

  async delete(id: string): Promise<ApiResponse> {
    const { data: doc } = await handleResponse<Document>(
      supabase.from('documents').select('name').eq('id', id).single()
    );

    const { error } = await handleResponse(
      supabase.from('documents').delete().eq('id', id)
    );

    if (error) {
      return { success: false, message: error };
    }

    await auditApi.log('Document Deleted', `Deleted document: ${doc?.name || id}`);
    return { success: true, message: 'Document deleted successfully' };
  },
};
