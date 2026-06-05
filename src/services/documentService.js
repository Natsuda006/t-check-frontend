import api from '../utils/api';

/**
 * Document Service — จัดการ CRUD สำหรับเอกสาร
 */
export const documentService = {
    /** ดึงรายการเอกสารทั้งหมดของผู้ใช้ */
    getDocuments: () => api.get('/api/docs'),

    /** ดึงเอกสารตาม id */
    getDocument: (id) => api.get(`/api/docs/${id}`),

    /** สร้างเอกสารใหม่ */
    createDocument: (data) => api.post('/api/docs', data),

    /** อัปเดตเอกสาร */
    updateDocument: (id, data) => api.patch(`/api/docs/${id}`, data),

    /** ลบเอกสาร */
    deleteDocument: (id) => api.delete(`/api/docs/${id}`),
};

export default documentService;
