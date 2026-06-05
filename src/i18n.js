import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import thTranslation from './locales/th/translation.json';
import enTranslation from './locales/en/translation.json';

/**
 * i18n configuration
 * - อ่านภาษาจาก localStorage key 'i18nextLng' (NavBar.toggleLanguage บันทึกไว้)
 * - fallback: 'th' (ภาษาไทย)
 *
 * NOTE: ถ้า install i18next-browser-languagedetector แล้ว
 * สามารถเพิ่ม .use(LanguageDetector) และลบ lng: ... ออกได้
 * เพื่อให้ detect จาก localStorage อัตโนมัติ
 */
i18n
    .use(initReactI18next)
    .init({
        resources: {
            th: { translation: thTranslation },
            en: { translation: enTranslation },
        },
        // อ่านภาษาจาก localStorage ทุกครั้งที่โหลดหน้า
        lng: localStorage.getItem('i18nextLng') || 'th',
        fallbackLng: 'th',
        supportedLngs: ['th', 'en'],
        interpolation: {
            escapeValue: false, // React จัดการ XSS เองอยู่แล้ว
        },
    });

export default i18n;
