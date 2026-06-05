import api from '../utils/api';

/**
 * Grammar Service — ตรวจสอบไวยากรณ์และปรับโทนภาษา
 */
export const grammarService = {
    /**
     * ตรวจสอบไวยากรณ์ / ปรับโทน
     * @param {string} content - ข้อความที่ต้องการตรวจ
     * @param {string} mode - 'normal' | 'strict' | 'casual'
     */
    checkGrammar: (content, mode = 'normal') =>
        api.post('/api/grammar/check', { text: content, mode }),
};

export default grammarService;
