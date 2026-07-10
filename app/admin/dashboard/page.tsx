"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";

interface Stats {
  total_pengguna: number;
  total_tugas_global: number;
  tugas_menunggu: number;
  tugas_selesai: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [allTasks, setAllTasks] = useState<any[]>([]);
  const [stats, setStats] = useState<Stats>({
    total_pengguna: 0,
    total_tugas_global: 0,
    tugas_menunggu: 0,
    tugas_selesai: 0,
  });

  useEffect(() => {
    async function checkAdminAndFetchData() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const userRole = session.user.raw_user_meta_data?.role;
      const userEmail = session.user.email;

      // Pengecekan Akses Fleksibel (Melalui Role ATAU Email Spesifik Anda)
      if (userRole !== "admin" && userEmail !== "kevinsihite159@gmail.com") {
        alert("Akses Ditolak! Halaman ini hanya untuk Admin.");
        router.push("/dashboard");
        return;
      }

      setUser(session.user);

      // Ambil data statistik global dari RPC Supabase
      const { data: rpcData, error: rpcError } = await supabase.rpc(
        "get_admin_dashboard_stats",
      );
      if (!rpcError && rpcData && rpcData.length > 0) {
        setStats(rpcData[0]);
      }

      // Ambil daftar seluruh tugas pengguna secara global
      const { data: tasksData, error: tasksError } = await supabase
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false });

      if (!tasksError && tasksData) {
        setAllTasks(tasksData);
      }

      setLoading(false);
    }

    checkAdminAndFetchData();
  }, [router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <p className="text-lg font-medium text-gray-600">
          Memuat data panel admin...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      {/* NAVBAR ADMIN */}
      <header className="flex justify-between items-center bg-white px-6 py-4 shadow-sm border-b">
        <div className="flex items-center gap-2">
          <div className="bg-purple-600 text-white p-2 rounded-lg shadow-md flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
              />
            </svg>
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">
            TugasPro Admin
          </span>
          <span className="text-xs bg-purple-100 text-purple-800 font-semibold px-2 py-0.5 rounded-md ml-1">
            Control Panel
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-600 hidden sm:inline-block">
            {user?.email}
          </span>
          <button
            onClick={() => router.push("/dashboard")}
            className="border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium text-sm px-4 py-2 rounded-xl transition duration-200"
          >
            Kembali ke Dashboard User
          </button>
        </div>
      </header>

      {/* BODY PANEL UTAMA */}
      <main className="max-w-7xl mx-auto p-6 md:p-8">
        {/* GRID STATISTIK GLOBAL */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-l-4 border-l-blue-500">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Total Pengguna
            </p>
            <p className="text-3xl font-extrabold text-gray-900 mt-2">
              {stats.total_pengguna}
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-l-4 border-l-purple-500">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Total Semua Tugas
            </p>
            <p className="text-3xl font-extrabold text-gray-900 mt-2">
              {stats.total_tugas_global}
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-l-4 border-l-yellow-500">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Tugas Menunggu
            </p>
            <p className="text-3xl font-extrabold text-gray-900 mt-2">
              {stats.tugas_menunggu}
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-l-4 border-l-green-500">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Tugas Selesai
            </p>
            <p className="text-3xl font-extrabold text-gray-900 mt-2">
              {stats.tugas_selesai}
            </p>
          </div>
        </div>

        {/* TABEL PEMANTAUAN TUGAS */}
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Daftar Tugas Seluruh Pengguna
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b">
                  <th className="p-4 font-semibold">Nama Tugas</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Deadline</th>
                  <th className="p-4 font-semibold">Berkas</th>
                </tr>
              </thead>
              <tbody className="text-gray-700 text-sm divide-y">
                {allTasks.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-400">
                      Belum ada data tugas dari pengguna di database.
                    </td>
                  </tr>
                ) : (
                  allTasks.map((tugas) => (
                    <tr
                      key={tugas.id}
                      className="hover:bg-gray-50/70 transition duration-150"
                    >
                      <td className="p-4 font-medium text-gray-900">
                        {tugas.nama_tugas}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            tugas.status === "selesai"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {tugas.status}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500">
                        {tugas.deadline || "-"}
                      </td>
                      <td className="p-4">
                        {tugas.file_url ? (
                          <a
                            href={tugas.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 hover:underline font-semibold flex items-center gap-1"
                          >
                            Lihat File ↗
                          </a>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
