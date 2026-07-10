"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";

interface Task {
  id: string;
  nama_tugas: string;
  deadline: string | null;
  file_url: string | null;
  status: string;
  created_at: string;
  user_id: string;
}

export default function PekerjaDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // State untuk unggah hasil tugas
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [resultFile, setResultFile] = useState<File | null>(null);
  const [uploadingResult, setUploadingResult] = useState<boolean>(false);

  useEffect(() => {
    async function checkPekerjaSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      // Validasi Akses: Hanya pekerja15@gmail.com dan admin utama yang boleh masuk
      const email = session.user.email;
      if (
        email !== "pekerja15@gmail.com" &&
        email !== "kevinsihite159@gmail.com"
      ) {
        alert("Akses Ditolak! Halaman ini khusus Tim Kerja.");
        router.push("/dashboard");
        return;
      }

      setUser(session.user);
      await fetchQueueTasks();
      setLoading(false);
    }

    checkPekerjaSession();
  }, [router]);

  // Fungsi mengambil daftar antrean tugas dari database
  const fetchQueueTasks = async () => {
    try {
      setRefreshing(true);
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error: any) {
      alert(`Gagal memuat antrean: ${error.message}`);
    } finally {
      setRefreshing(false);
    }
  };

  // Fungsi memperbarui status pengerjaan (misal: pending -> processing)
  const handleUpdateStatus = async (taskId: string, currentStatus: string) => {
    let nextStatus = "processing";
    if (currentStatus === "processing") nextStatus = "completed";
    if (currentStatus === "completed") nextStatus = "pending";

    try {
      const { error } = await supabase
        .from("tasks")
        .update({ status: nextStatus })
        .eq("id", taskId);

      if (error) throw error;
      await fetchQueueTasks();
    } catch (error: any) {
      alert(`Gagal memperbarui status: ${error.message}`);
    }
  };

  // Fungsi Pekerja mengirim berkas hasil pengerjaan (Upload File Selesai)
  const handleUploadHasil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId || !resultFile) {
      alert("Pilih tugas dan tentukan file hasil terlebih dahulu!");
      return;
    }

    // Proteksi Tambahan: Akun admin tidak boleh tidak sengaja mengupload berkas kerja pekerja
    if (user?.email === "kevinsihite159@gmail.com") {
      alert(
        "Mode Supervisor Aktif: Akun Admin utama hanya diizinkan memantau antrean, bukan mengunggah berkas kerja.",
      );
      return;
    }

    try {
      setUploadingResult(true);
      const fileExt = resultFile.name.split(".").pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `hasil-tugas/${selectedTaskId}/${fileName}`;

      // Upload ke storage bucket 'tugas'
      const { error: uploadError } = await supabase.storage
        .from("tugas")
        .upload(filePath, resultFile);

      if (uploadError) throw uploadError;

      // Ambil Public URL
      const { data } = supabase.storage.from("tugas").getPublicUrl(filePath);

      // Update data baris tugas di tabel database
      const { error: updateError } = await supabase
        .from("tasks")
        .update({
          status: "completed",
          result_url: data.publicUrl,
        })
        .eq("id", selectedTaskId);

      if (updateError) throw updateError;

      alert(
        "Berkas Hasil Pengerjaan Sukses Diunggah! Status otomatis disetel Selesai.",
      );
      setResultFile(null);
      setSelectedTaskId(null);

      const fileInput = document.getElementById(
        "result-file-input",
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";

      await fetchQueueTasks();
    } catch (error: any) {
      alert(`Gagal mengunggah berkas hasil: ${error.message}`);
    } finally {
      setUploadingResult(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-slate-950 text-slate-200">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <p className="text-xs font-semibold text-slate-400">
            Sinkronisasi data antrean tim...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* NAVIGATION BAR */}
      <header className="bg-slate-900/80 backdrop-blur-md shadow-xl border-b border-slate-800 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A6.005 6.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013-3h.75z" />
            </svg>
          </div>
          <span className="text-xl font-black tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Ruang Kerja Tim
          </span>
          <span className="text-[10px] bg-indigo-500/10 text-indigo-400 font-extrabold px-2 py-0.5 rounded-md border border-indigo-500/20">
            INTERNAL
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/dashboard")}
            className="border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold text-xs px-4 py-2.5 rounded-xl transition duration-150"
          >
            ← Kembali ke Client Space
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl w-full mx-auto p-6 flex-1 flex flex-col gap-6">
        {/* PEKERJA HERO WELCOME */}
        <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-900 text-white rounded-3xl p-7 shadow-2xl border border-indigo-500/10 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold text-[10px] tracking-widest uppercase px-2.5 py-1 rounded-full mb-3 inline-block">
              {user?.email === "kevinsihite159@gmail.com"
                ? "Supervisor Mode"
                : "Operator Pengerjaan"}
            </span>
            <h2 className="text-2xl font-black tracking-tight mb-1">
              Daftar Antrean Tugas Masuk
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              Gunakan panel ini untuk mengunduh bahan tugas dari client,
              mengubah siklus status, dan menyerahkan hasil file final.
            </p>
          </div>

          <button
            onClick={fetchQueueTasks}
            disabled={refreshing}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 self-start sm:self-center transition-all active:scale-95"
          >
            {refreshing ? "Sinkronisasi..." : "🔄 Perbarui Antrean"}
          </button>
        </div>

        {/* BOTTOM ROWS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* TABEL ANTREAN (Sisi Kiri - Mengambil Ruang Luas) */}
          <div className="lg:col-span-2 bg-slate-900 rounded-2xl shadow-xl border border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-800 bg-slate-900/50">
              <h3 className="text-sm font-bold text-slate-200">
                Pipeline Task Real-Time
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Total terdeteksi {tasks.length} data tugas di sistem
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3.5 px-4">Detail Tugas</th>
                    <th className="py-3.5 px-4">Bahan</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-center">Aksi Urgensi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-xs">
                  {tasks.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-10 text-slate-500 font-medium bg-slate-900/20"
                      >
                        Belum ada pesanan atau data tugas terkirim di sistem
                        cloud.
                      </td>
                    </tr>
                  ) : (
                    tasks.map((task) => (
                      <tr
                        key={task.id}
                        className="hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <div className="font-bold text-slate-200 mb-1">
                            {task.nama_tugas}
                          </div>
                          <div className="text-[10px] text-slate-500 flex items-center gap-2">
                            <span>
                              📅 DL:{" "}
                              {task.deadline ? task.deadline : "Tidak ada"}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          {task.file_url ? (
                            <a
                              href={task.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-400 hover:text-indigo-300 font-bold underline flex items-center gap-1"
                            >
                              Unduh Bahan ↗
                            </a>
                          ) : (
                            <span className="text-slate-600 italic">
                              Tanpa Berkas
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase border ${
                              task.status === "pending"
                                ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                                : task.status === "processing"
                                  ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                                  : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                            }`}
                          >
                            {task.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <button
                            onClick={() =>
                              handleUpdateStatus(task.id, task.status)
                            }
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3 py-1.5 rounded-lg border border-slate-700 transition duration-150"
                          >
                            Ubah Status ⚡
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* FORM SUBMISSION HASIL KERJA (Sisi Kanan) */}
          <div className="bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-800">
            <div className="mb-5">
              <h3 className="text-sm font-bold text-slate-200">
                Pengiriman Hasil Tugas
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Kirimkan tautan berkas pengerjaan yang sudah beres ke client
              </p>
            </div>

            <form onSubmit={handleUploadHasil} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Pilih Target Tugas
                </label>
                <select
                  required
                  value={selectedTaskId || ""}
                  onChange={(e) => setSelectedTaskId(e.target.value || null)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-700 bg-white text-slate-900 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium cursor-pointer"
                >
                  <option value="" className="text-slate-500 font-medium">
                    -- Pilih Tugas yang Selesai --
                  </option>
                  {tasks
                    .filter((t) => t.status !== "completed")
                    .map((t) => (
                      <option
                        key={t.id}
                        value={t.id}
                        className="text-slate-900 font-medium"
                      >
                        {t.nama_tugas}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Berkas Output Kerja (File)
                </label>
                <input
                  id="result-file-input"
                  type="file"
                  required
                  onChange={(e) => setResultFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20 cursor-pointer border border-slate-700 rounded-xl p-1 bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={uploadingResult}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs py-3 rounded-xl shadow-lg shadow-indigo-600/10 transition duration-150 disabled:opacity-50 active:scale-[0.99]"
              >
                {uploadingResult
                  ? "Mengirim Hasil Kerja..."
                  : "Serahkan Hasil Final ✅"}
              </button>
            </form>

            {user?.email === "kevinsihite159@gmail.com" && (
              <div className="mt-4 p-3 bg-violet-950/40 border border-violet-800/40 rounded-xl">
                <p className="text-[10px] text-violet-300 leading-relaxed text-center font-medium">
                  🔒 Anda masuk dengan Akun Admin Utama. Tombol upload terkunci
                  otomatis untuk menjaga validitas data pekerja.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 border-t border-slate-800 py-4 text-center text-xs text-slate-500 font-medium">
        © 2026 TugasPro Workspace. Production Team Room.
      </footer>
    </div>
  );
}
