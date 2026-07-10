"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // State untuk Form Input Tugas Baru
  const [namaTugas, setNamaTugas] = useState<string>("");
  const [deadline, setDeadline] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    async function getSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      setUser(session.user);
      setLoading(false);
    }

    getSession();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const handleKirimTugas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaTugas) {
      alert("Nama atau Judul Tugas wajib diisi!");
      return;
    }

    try {
      setSubmitting(true);
      let publicUrl = null;

      if (file) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `bahan-tugas/${user?.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("tugas")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from("tugas").getPublicUrl(filePath);

        publicUrl = data.publicUrl;
      }

      const { error: insertError } = await supabase.from("tasks").insert([
        {
          nama_tugas: namaTugas,
          deadline: deadline || null,
          file_url: publicUrl,
          status: "pending",
          user_id: user?.id,
        },
      ]);

      if (insertError) throw insertError;

      alert("Tugas dan Berkas Baru Berhasil Dikirim!");
      setNamaTugas("");
      setDeadline("");
      setFile(null);

      const fileInput = document.getElementById(
        "file-input",
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (error: any) {
      alert(`Gagal mengirim tugas: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-slate-950 text-slate-200">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
          <p className="text-xs font-semibold text-slate-400">
            Memuat ruang kerja gelap...
          </p>
        </div>
      </div>
    );
  }

  const isAdmin = user?.email === "kevinsihite159@gmail.com";
  const isPekerja = user?.email === "pekerja15@gmail.com";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* NAVIGATION BAR - Hitam Kabus Transparan */}
      <header className="bg-slate-900/80 backdrop-blur-md shadow-xl border-b border-slate-800 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="bg-emerald-500 text-slate-950 p-2 rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M6.267 3.455a.75.75 0 00-.708.522L4.047 8.5H7a1 1 0 010 2H3.5l1.66 4.98a.75.75 0 00.709.52H14.13a.75.75 0 00.708-.52L16.5 10.5H13a1 1 0 010-2h3.453l-1.513-4.523a.75.75 0 00-.708-.522H6.267z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <span className="text-xl font-black tracking-tight bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
            TugasPro
          </span>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-extrabold px-2 py-0.5 rounded-md border border-emerald-500/20">
            DARK
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-400 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 hidden md:inline-block">
            {user?.email}
          </span>

          {/* TOMBOL PANEL ADMIN */}
          {isAdmin && (
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-violet-600/20 transition duration-200 transform active:scale-95"
            >
              🛡️ Panel Admin
            </button>
          )}

          {/* TOMBOL RUANG KERJA TIM */}
          {(isAdmin || isPekerja) && (
            <button
              onClick={() => router.push("/pekerja/dashboard")}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 transition duration-200 transform active:scale-95"
            >
              💼 Ruang Kerja Tim
            </button>
          )}

          <button
            onClick={handleLogout}
            className="border border-slate-700 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-semibold text-xs px-4 py-2.5 rounded-xl transition duration-150"
          >
            Logout
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl w-full mx-auto p-6 flex-1 flex flex-col gap-6">
        {/* HERO BANNER */}
        <div className="bg-gradient-to-br from-emerald-800 via-emerald-950 to-slate-900 text-white rounded-3xl p-7 shadow-2xl border border-emerald-500/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10">
            <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-[10px] tracking-widest uppercase px-2.5 py-1 rounded-full mb-3 inline-block">
              Workspace Secure Cloud
            </span>
            <h2 className="text-2xl font-black tracking-tight mb-1">
              Selamat Datang Kembali!
            </h2>
            <p className="text-xs opacity-90 max-w-xl leading-relaxed text-slate-300">
              Sesi terenkripsi aktif untuk{" "}
              <span className="font-semibold text-emerald-400 underline">
                {user?.email}
              </span>
              . Kirim berkas, monitor pipeline data, dan pantau progres secara
              real-time.
            </p>
          </div>

          <div className="absolute right-6 bottom-6 bg-slate-900/60 backdrop-blur-md rounded-2xl px-4 py-2.5 border border-slate-700 text-right hidden sm:block">
            <span className="text-[9px] font-bold block tracking-wider uppercase text-slate-400">
              Database Engine
            </span>
            <span className="text-xs font-extrabold flex items-center gap-1.5 justify-end mt-0.5 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
              Supabase Connected
            </span>
          </div>
        </div>

        {/* CONTENT ROWS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* FORM TAMBAH TUGAS (Sisi Kiri) */}
          <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-800">
            <div className="mb-5">
              <h3 className="text-base font-bold text-slate-100">
                Tambah Tugas & Berkas Baru
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Unggah dokumen pelengkap tugas Anda langsung ke repositori cloud
                aman
              </p>
            </div>

            <form onSubmit={handleKirimTugas} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Nama / Judul Tugas *
                </label>
                <input
                  type="text"
                  required
                  value={namaTugas}
                  onChange={(e) => setNamaTugas(e.target.value)}
                  placeholder="Contoh: Analisis Forensik Digital File Signature"
                  className="w-full text-sm px-4 py-3 rounded-xl border border-slate-700 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Batas Waktu (Deadline)
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-700 bg-white text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Pilih Berkas Tugas (File)
                  </label>
                  <input
                    id="file-input"
                    type="file"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-500/10 file:text-emerald-400 hover:file:bg-emerald-500/20 cursor-pointer border border-slate-700 rounded-xl p-1 bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-sm py-3 rounded-xl shadow-lg shadow-emerald-500/10 transition duration-150 disabled:opacity-50 active:scale-[0.99]"
              >
                {submitting ? "Mengamankan Dokumen..." : "Simpan & Kirim Tugas"}
              </button>
            </form>
          </div>

          {/* SIDEBAR STATS (Sisi Kanan) */}
          <div className="bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Rangkuman Aktivitas
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Status pelacakan tugas Anda secara real-time
              </p>

              <div className="space-y-3 mt-5">
                <div className="flex justify-between items-center p-3.5 bg-slate-950 rounded-xl border border-slate-800/60">
                  <span className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-indigo-500"></span>{" "}
                    Total Tugas Anda
                  </span>
                  <span className="text-xs font-bold text-slate-200 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg">
                    0
                  </span>
                </div>
                <div className="flex justify-between items-center p-3.5 bg-slate-950 rounded-xl border border-slate-800/60">
                  <span className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500"></span>{" "}
                    Sedang Dikerjakan
                  </span>
                  <span className="text-xs font-bold text-slate-200 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg">
                    0
                  </span>
                </div>
                <div className="flex justify-between items-center p-3.5 bg-slate-950 rounded-xl border border-slate-800/60">
                  <span className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400"></span>{" "}
                    Selesai
                  </span>
                  <span className="text-xs font-bold text-slate-200 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg">
                    0
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-800 mt-6 lg:mt-0 text-center">
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Keamanan terjamin. Seluruh pengiriman file melewati jalur
                proteksi enkripsi SSL Supabase.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 border-t border-slate-800 py-4 text-center text-xs text-slate-500 font-medium">
        © 2026 TugasPro. Protected Space.
      </footer>
    </div>
  );
}
