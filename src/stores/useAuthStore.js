import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import authService from '../services/authService';

/**
 * Zustand Auth Store — เชื่อมกับ T-Check Backend
 *
 * Auth mechanism: HttpOnly Cookie (JWT)
 *   - Backend set/clear cookie อัตโนมัติผ่าน signIn / signOut
 *   - Store เก็บแค่ข้อมูล user สำหรับแสดงผล UI (ไม่ใช่ token)
 *   - persist: เซฟ userInfo ลง sessionStorage เพื่อให้ NavBar ยังแสดงชื่อ
 *     หลัง refresh โดยไม่ต้อง call API ใหม่ (แต่ถ้า cookie หมดอายุก็จะ logout)
 *
 * User schema (จาก backend):
 *   _id, user_name, user_email, user_role, remaining_tokens
 */
const useAuthStore = create(
    persist(
        (set, get) => ({
            /** ข้อมูลผู้ใช้ที่ login อยู่ (null = ไม่ได้ login) */
            userInfo: null,

            /** กำลัง loading อยู่ไหม */
            isLoading: false,

            /** Error message ล่าสุด */
            error: null,

            /**
             * ตรวจสอบว่า fetchProfile() ถูกเรียกครั้งแรกเสร็จแล้วหรือยัง
             * ใช้โดย GuestRoute เพื่อป้องกัน flash redirect ก่อน session restore
             */
            isInitialized: false,

            // ── Computed ─────────────────────────────────────────────────
            /** ตรวจสอบว่า login อยู่ไหม */
            isLoggedIn: () => !!get().userInfo,

            // ── Helpers ──────────────────────────────────────────────────
            /** แปลง backend user object → frontend userInfo format */
            _mapUser: (backendUser) => ({
                id: backendUser._id || backendUser.id,
                username: backendUser.user_name,
                email: backendUser.user_email,
                role: backendUser.user_role || 'user-free',
                remainingTokens: backendUser.remaining_tokens ?? null,
            }),

            // ── Actions ───────────────────────────────────────────────────

            /**
             * สมัครสมาชิก
             * @param {{ username, email, password }} data
             * @throws error จาก axios (caller รับ handle)
             */
            signUp: async ({ username, email, password }) => {
                set({ isLoading: true, error: null });
                try {
                    // response: { message, user_name, user_role, user_email }
                    const data = await authService.signUp({ username, email, password });
                    const userInfo = {
                        id: null, // backend ไม่ส่ง _id ตอน signup
                        username: data.user_name,
                        email: data.user_email,
                        role: data.user_role || 'user-free',
                        remainingTokens: null,
                    };
                    set({ userInfo, isLoading: false });
                    return data;
                } catch (error) {
                    set({ isLoading: false, error: error?.response?.data?.message || 'Sign up failed' });
                    throw error;
                }
            },

            /**
             * เข้าสู่ระบบ (email หรือ username ก็ได้)
             * @param {{ identity, password }} data
             * @throws error จาก axios (caller รับ handle)
             */
            signIn: async ({ identity, password }) => {
                set({ isLoading: true, error: null });
                try {
                    // response: { message, user_name, user_role, user_email }
                    const data = await authService.signIn({ identity, password });
                    const userInfo = {
                        id: null, // backend ไม่ส่ง _id ตอน signin
                        username: data.user_name,
                        email: data.user_email,
                        role: data.user_role || 'user-free',
                        remainingTokens: null,
                    };
                    set({ userInfo, isLoading: false });
                    return data;
                } catch (error) {
                    set({ isLoading: false, error: error?.response?.data?.message || 'Sign in failed' });
                    throw error;
                }
            },

            /**
             * ออกจากระบบ
             */
            signOut: async () => {
                set({ isLoading: true, error: null });
                try {
                    await authService.signOut();
                } catch {
                    // ล้างข้อมูล local แม้ backend error
                } finally {
                    set({ userInfo: null, isLoading: false });
                }
            },

            /**
             * โหลด profile ปัจจุบันจาก backend
             * ใช้ตอน mount App เพื่อ restore session จาก cookie
             * @returns {boolean} true = มี session, false = ไม่มี
             */
            fetchProfile: async () => {
                set({ isLoading: true, error: null });
                try {
                    // response: { user: { _id, user_name, user_email, user_role, remaining_tokens } }
                    const data = await authService.getProfile();
                    const userInfo = get()._mapUser(data.user);
                    set({ userInfo, isLoading: false, isInitialized: true });
                    return true;
                } catch {
                    // cookie หมดอายุหรือไม่มี session
                    set({ userInfo: null, isLoading: false, isInitialized: true });
                    return false;
                }
            },

            /**
             * อัปเดต remaining tokens หลัง grammar check
             * @param {number} newCount
             */
            updateTokens: (newCount) => {
                const curr = get().userInfo;
                if (curr) set({ userInfo: { ...curr, remainingTokens: newCount } });
            },

            /**
             * Direct set (fallback / testing)
             */
            setUserInfo: (userData) => set({ userInfo: userData }),

            /** ล้างข้อมูล (ไม่ call API) */
            clearUserInfo: () => set({ userInfo: null, error: null }),
        }),
        {
            name: 'auth-storage',
            // เซฟเฉพาะ userInfo (ไม่ใช่ loading/error states)
            partialize: (state) => ({ userInfo: state.userInfo }),
        }
    )
);

export default useAuthStore;
