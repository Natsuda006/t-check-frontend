import { Outlet } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "../components/common/NavBar";

const MainLayout = () => {
    return (
        <>
            <Toaster
                position="top-center"
                toastOptions={{
                    duration: 1500,
                    style: {
                        borderRadius: '12px',
                        padding: '12px 16px',
                        fontSize: '14px',
                        fontFamily: 'var(--font-sans)',
                        background: 'var(--toast-bg)',
                        color: 'var(--toast-color)',
                        border: '1px solid var(--toast-border)',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
                    },
                }}
            />
            <Navbar />

            <main>
                <Outlet />
            </main>
        </>
    );
};

export default MainLayout;