import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-blue-50/50 via-white to-sky-50/30">
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-5xl text-center space-y-12">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700 ring-1 ring-blue-700/10 animate-fade-in">
            <span className="flex h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
            Productivity Reimagined
          </div>

          {/* Headline */}
          <div className="space-y-6 max-w-3xl mx-auto">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
              Kelola Tugas Anda dengan <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">TugasPro</span>
            </h1>
            <p className="text-lg text-slate-600 sm:text-xl leading-relaxed">
              Platform manajemen tugas minimalis, cepat, dan aman. Atur aktivitas harian Anda, tingkatkan produktivitas, dan capai tujuan dengan lebih mudah.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl bg-blue-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-200 hover:bg-blue-500 hover:shadow-xl hover:shadow-blue-200 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-98"
            >
              Mulai Sekarang — Gratis
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl bg-white border border-slate-200 px-8 py-4 text-base font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-98"
            >
              Sudah Punya Akun? Login
            </Link>
          </div>

          {/* Premium Preview Component (Non-functional CSS Card) */}
          <div className="relative mx-auto max-w-4xl rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-xl shadow-slate-100 backdrop-blur-sm sm:p-6 lg:p-8 animate-fade-in-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-yellow-400" />
                <span className="h-3 w-3 rounded-full bg-green-400" />
                <span className="ml-2 text-sm font-semibold text-slate-500">TugasPro Workspace</span>
              </div>
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                Fitur Aktif
              </span>
            </div>

            {/* Task Lists Mockup */}
            <div className="grid gap-4 sm:grid-cols-3 text-left">
              {/* Card 1 */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Backlog</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">3</span>
                </div>
                <div className="space-y-2">
                  <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
                    <p className="text-sm font-semibold text-slate-800">Riset Supabase Auth</p>
                    <div className="mt-2 h-1.5 w-12 rounded-full bg-blue-500" />
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
                    <p className="text-sm font-semibold text-slate-800">Desain Landing Page</p>
                    <div className="mt-2 h-1.5 w-16 rounded-full bg-blue-500" />
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-500">Dalam Proses</span>
                  <span className="rounded bg-blue-50 px-1.5 py-0.5 text-xs font-semibold text-blue-600">1</span>
                </div>
                <div className="space-y-2">
                  <div className="rounded-lg border border-blue-100 bg-blue-50/30 p-3">
                    <p className="text-sm font-semibold text-slate-800">Integrasi Middleware Auth</p>
                    <div className="mt-2 flex gap-1">
                      <div className="h-1.5 w-8 rounded-full bg-yellow-500" />
                      <div className="h-1.5 w-8 rounded-full bg-slate-200" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-green-500">Selesai</span>
                  <span className="rounded bg-green-50 px-1.5 py-0.5 text-xs font-semibold text-green-600">4</span>
                </div>
                <div className="space-y-2">
                  <div className="rounded-lg border border-green-100 bg-green-50/30 p-3 opacity-75">
                    <p className="text-sm font-semibold text-slate-800 line-through">Inisialisasi Project Next.js</p>
                    <div className="mt-2 h-1.5 w-16 rounded-full bg-green-500" />
                  </div>
                  <div className="rounded-lg border border-green-100 bg-green-50/30 p-3 opacity-75">
                    <p className="text-sm font-semibold text-slate-800 line-through">Instalasi Tailwind CSS</p>
                    <div className="mt-2 h-1.5 w-16 rounded-full bg-green-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/50 py-8 text-center text-sm text-slate-500">
        <p>&copy; {new Date().getFullYear()} TugasPro. Hak Cipta Dilindungi.</p>
      </footer>
    </div>
  );
}
