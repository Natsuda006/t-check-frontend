import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "react-hot-toast";

// ── DOM helper ──────────────────────────────────────────────────────────────
const applyThemeToDom = (isDark) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = isDark ? "dark" : "light";
  root.classList.toggle("dark", isDark);
};

/**
 * Zustand store สำหรับจัดการ Theme (Dark / Light)
 *
 * Flow:
 * 1. index.html inline script อ่าน localStorage ('theme-storage') หรือ system preference
 *    แล้ว set .dark class + data-theme บน <html> ก่อน React mount
 * 2. Store อ่าน isDark จาก DOM ที่ถูก set ไว้แล้ว → ทำให้ store sync กับ DOM ทันที
 * 3. persist middleware hydrate จาก localStorage → onRehydrateStorage sync DOM อีกครั้ง
 *    (สำคัญ: ต้องใช้ค่าจาก store ที่ hydrate แล้ว ไม่ใช่ค่า initial)
 */
const useThemeStore = create(
  persist(
    (set) => ({
      /**
       * อ่านจาก DOM ที่ index.html script set ไว้แล้วก่อน React mount
       * ทำให้ store sync กับ system preference ตั้งแต่แรก
       */
      isDark:
        typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark"),

      /** สลับ dark/light */
      toggleTheme: () => {
        set((state) => {
          const newDark = !state.isDark;
          applyThemeToDom(newDark);
          toast.success(newDark ? "เปลี่ยนเป็นธีมมืด" : "เปลี่ยนเป็นธีมสว่าง", {
            duration: 2000,
            style: {
              background: newDark ? "#1f2937" : "#ffffff",
              color: newDark ? "#f3f4f6" : "#374151",
            },
          });
          return { isDark: newDark };
        });
      },

      /** ตั้งค่า theme โดยตรง */
      setTheme: (dark) => {
        set({ isDark: dark });
        applyThemeToDom(dark);
      },
    }),
    {
      name: "theme-storage",
      partialize: (state) => ({ isDark: state.isDark }),
      /**
       * หลัง persist hydrate จาก localStorage:
       * - ถ้ามีค่าใน localStorage → sync DOM ตาม (user เคยเลือกไว้)
       * - ถ้าไม่มีค่า → ไม่ทำอะไร (index.html script จัดการ system preference แล้ว)
       */
      onRehydrateStorage: () => (state, error) => {
        if (!error && state != null) {
          applyThemeToDom(state.isDark);
        }
      },
    },
  ),
);

export default useThemeStore;
