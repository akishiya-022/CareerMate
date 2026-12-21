
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'

export default function MainLayout() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-[#080d19] dark:text-slate-100">
            <Sidebar />

            <div className="min-h-screen lg:pl-[300px]">
                <Header />

                <main className="mx-auto max-w-[1500px] p-5 md:p-8">
                    <Outlet />
                </main>

                <footer className="border-t border-slate-200 px-8 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
                    © 2026 CareerMate. Discover your potential. Build your future.
                </footer>
            </div>
        </div>
    )
}
