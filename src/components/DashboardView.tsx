import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  BookOpen,
  GraduationCap,
  Calendar,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Printer,
  FileSpreadsheet,
  Award,
  RotateCcw,
  ShieldCheck,
  Clock,
  Building2,
  Briefcase
} from 'lucide-react';
import { exportMasterScheduleToExcel, exportTeacherWorkloadToExcel } from '../utils/excelExport';

export const DashboardView: React.FC = () => {
  const {
    schoolInfo,
    teachers,
    subjects,
    classes,
    schedule,
    assignments,
    additionalDuties,
    teacherWorkloads,
    conflictCount,
    setActiveTab,
    runAutoGenerate,
    workingDaysFormat,
    fullDayVariant,
    dutyAssignments,
    snapshots,
    setIsBackupModalOpen
  } = useApp();

  // Statistics
  const totalSlots = schedule.length;
  const filledSlots = schedule.filter(s => (s.subjectId && s.teacherId) || s.isSpecial).length;
  const completionPercentage = totalSlots > 0 ? Math.round((filledSlots / totalSlots) * 100) : 0;

  // Synchronized Teacher Workload Loads (KBM + Tugas Tambahan)
  const teachersMeetingStandard = teacherWorkloads.filter(t => t.meetsStandard).length;
  const teachersUnderLoad = teacherWorkloads.filter(t => t.isUnderloaded).length;

  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const dayNames: ('SENIN' | 'SELASA' | 'RABU' | 'KAMIS' | 'JUMAT' | 'SABTU' | 'MINGGU')[] = [
    'MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'
  ];
  const currentDayOfWeek = dayNames[new Date().getDay()] || 'SENIN';
  const displayDay = currentDayOfWeek === 'MINGGU' ? 'SENIN' : currentDayOfWeek;
  const todayDuties = dutyAssignments.filter(d => d.day === displayDay);

  const handleExportExcel = () => {
    exportMasterScheduleToExcel(schoolInfo, classes, teachers, subjects, schedule);
  };

  const handleExportBeban = () => {
    exportTeacherWorkloadToExcel(schoolInfo, teachers, subjects, classes, schedule, assignments, additionalDuties);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-emerald-500/10 skew-x-12 transform origin-bottom pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-700/60 border border-emerald-500/30 text-xs font-semibold text-emerald-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sistem Manajemen Kurikulum Terpadu</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            Selamat Datang di Perangkat Kerja Kurikulum {schoolInfo.name}
          </h2>
          <p className="text-sm text-emerald-100/90 leading-relaxed">
            Membantu Wakil Kepala Sekolah Bidang Kurikulum dalam menyusun jadwal pelajaran bebas bentrok, mengelola distribusi beban mengajar 24 JP, memantau guru piket harian, dan mencetak dokumen jadwal resmi.
          </p>

          <div className="pt-3 flex flex-wrap gap-2.5">
            <button
              onClick={() => setActiveTab('jadwal-master')}
              className="inline-flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition shadow-lg shadow-emerald-950/20"
            >
              <Calendar className="w-4 h-4" />
              <span>Buka Jadwal Master</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleExportExcel}
              className="inline-flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white font-medium px-4 py-2 rounded-xl text-xs transition border border-white/20"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
              <span>Unduh Excel Master</span>
            </button>
            <button
              onClick={handleExportBeban}
              className="inline-flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white font-medium px-4 py-2 rounded-xl text-xs transition border border-white/20"
            >
              <Award className="w-4 h-4 text-amber-300" />
              <span>Rekap Beban Guru (SK)</span>
            </button>
            <button
              onClick={() => setActiveTab('tugas-tambahan')}
              className="inline-flex items-center space-x-2 bg-teal-500/25 hover:bg-teal-500/35 text-teal-100 font-semibold px-4 py-2 rounded-xl text-xs transition border border-teal-400/40 shadow-xs"
              title="Kelola SK Tugas Tambahan & Ekivalensi Beban Kerja"
            >
              <Briefcase className="w-4 h-4 text-teal-300" />
              <span>Tugas Tambahan ({additionalDuties.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className="inline-flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white font-medium px-4 py-2 rounded-xl text-xs transition border border-white/20"
              title="Edit Nama Sekolah, Kepala Sekolah, NIP, Tahun Ajaran, Semester"
            >
              <Building2 className="w-4 h-4 text-emerald-300" />
              <span>Edit Profil Sekolah</span>
            </button>
            <button
              onClick={() => setIsBackupModalOpen(true)}
              className="inline-flex items-center space-x-2 bg-emerald-600/70 hover:bg-emerald-600 text-white font-medium px-4 py-2 rounded-xl text-xs transition border border-emerald-400/40 shadow-xs"
              title="Buka Pusat Keamanan & Brankas Cadangan Anti-Hilang"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Brankas Anti-Hilang ({snapshots.length} Titik)</span>
            </button>
            <button
              onClick={() => setActiveTab('jadwal-master')}
              className="inline-flex items-center space-x-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-medium px-4 py-2 rounded-xl text-xs transition border border-rose-400/30"
              title="Mulai menyusun jadwal dari awal"
            >
              <RotateCcw className="w-4 h-4 text-rose-300" />
              <span>Susun Jadwal dari Awal</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Teachers */}
        <div
          onClick={() => setActiveTab('teachers')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Guru</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-800">{teachers.length}</span>
            <span className="text-xs text-slate-500">Orang Pendidik</span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-600 font-medium">
            {teachersMeetingStandard} guru telah &ge; 24 JP
          </p>
        </div>

        {/* Total Subjects */}
        <div
          onClick={() => setActiveTab('subjects')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mata Pelajaran</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-800">{subjects.length}</span>
            <span className="text-xs text-slate-500">Mapel Terdaftar</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Fase E & F (Umum + Pilihan)
          </p>
        </div>

        {/* Total Classes */}
        <div
          onClick={() => setActiveTab('classes')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rombongan Belajar</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-110 transition">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-800">{classes.length}</span>
            <span className="text-xs text-slate-500">Rombel Aktif</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            5 Kelas X, 6 Kelas XI, 6 Kelas XII
          </p>
        </div>

        {/* Schedule Conflicts */}
        <div
          onClick={() => setActiveTab('jadwal-master')}
          className={`p-4 rounded-xl border shadow-sm transition cursor-pointer group ${
            conflictCount > 0
              ? 'bg-red-50/70 border-red-200 hover:border-red-300 hover:shadow-md'
              : 'bg-emerald-50/70 border-emerald-200 hover:border-emerald-300 hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                conflictCount > 0 ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              Status Bentrok
            </span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-110 transition ${
                conflictCount > 0 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
              }`}
            >
              {conflictCount > 0 ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
            </div>
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span
              className={`text-2xl font-bold ${conflictCount > 0 ? 'text-red-700' : 'text-emerald-700'}`}
            >
              {conflictCount}
            </span>
            <span className="text-xs text-slate-600">
              {conflictCount === 0 ? 'Semua Jam Aman' : 'Jadwal Bentrok'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {conflictCount > 0 ? 'Klik untuk melihat & atur jam bentrok' : 'Tidak ada guru bentrok di jam sama'}
          </p>
        </div>
      </div>

      {/* Workflow Step-by-Step (Directly fulfilling user expectation from screenshot) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Alur Kerja Penyusunan Perangkat Kurikulum
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Langkah lengkap dari input data dasar hingga cetak jadwal resmi
            </p>
          </div>
          <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            Tersimpan Otomatis
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {/* Step 1 */}
          <div
            onClick={() => setActiveTab('teachers')}
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition cursor-pointer group"
          >
            <div className="flex items-center space-x-3">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                1
              </span>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 transition">
                  Data Guru & Pendidik
                </h4>
                <p className="text-[11px] text-slate-500">Kelola 34 guru, NIP, kode guru, & jam libur</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition" />
            </div>
          </div>

          {/* Step 2 */}
          <div
            onClick={() => setActiveTab('subjects')}
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition cursor-pointer group"
          >
            <div className="flex items-center space-x-3">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                2
              </span>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 transition">
                  Mata Pelajaran (Mapel)
                </h4>
                <p className="text-[11px] text-slate-500">Kode mapel A-S, Fase E, F, & jam pelajaran</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition" />
            </div>
          </div>

          {/* Step 3 */}
          <div
            onClick={() => setActiveTab('classes')}
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition cursor-pointer group"
          >
            <div className="flex items-center space-x-3">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                3
              </span>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 transition">
                  Ruang & Rombel Kelas
                </h4>
                <p className="text-[11px] text-slate-500">17 rombongan belajar (X.A s/d XII.F)</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition" />
            </div>
          </div>

          {/* Step 4 */}
          <div
            onClick={() => setActiveTab('assignments')}
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition cursor-pointer group"
          >
            <div className="flex items-center space-x-3">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                4
              </span>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 transition">
                  SK Pembagian Beban Tugas
                </h4>
                <p className="text-[11px] text-slate-500">Distribusi jam mengajar & target 24 JP</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition" />
            </div>
          </div>

          {/* Step 5 */}
          <div
            onClick={() => setActiveTab('jadwal-master')}
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition cursor-pointer group"
          >
            <div className="flex items-center space-x-3">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                5
              </span>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 transition">
                  Matriks Jadwal Master
                </h4>
                <p className="text-[11px] text-slate-500">Tabel grid 17 kelas x 6 hari anti-bentrok</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition" />
            </div>
          </div>

          {/* Step 6 */}
          <div
            onClick={() => setActiveTab('cetak-ekspor')}
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition cursor-pointer group"
          >
            <div className="flex items-center space-x-3">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                6
              </span>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 transition">
                  Cetak & Ekspor Resmi
                </h4>
                <p className="text-[11px] text-slate-500">Cetak lembar A3/F4, PDF, dan Excel</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition" />
            </div>
          </div>
        </div>
      </div>

      {/* Highlights & Information Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Workload summary table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Pemenuhan Beban Keseluruhan (&ge;24 JP)</span>
              </h3>
              <div className="flex items-center space-x-2 text-xs">
                <button
                  onClick={() => setActiveTab('tugas-tambahan')}
                  className="font-semibold text-teal-600 hover:underline"
                >
                  Tugas Tambahan
                </button>
                <span className="text-slate-300">•</span>
                <button
                  onClick={() => setActiveTab('assignments')}
                  className="font-semibold text-emerald-600 hover:underline"
                >
                  SK Beban
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Akumulasi jam KBM + ekivalensi tugas tambahan minimal 24 JP/minggu untuk kelayakan sertifikasi.
            </p>

            <div className="space-y-2">
              {teacherWorkloads.slice(0, 6).map(w => (
                <div
                  key={w.teacher.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                >
                  <div className="flex items-center space-x-2 truncate max-w-[170px]">
                    <span className="w-5 h-5 rounded bg-slate-200 font-bold text-slate-700 flex items-center justify-center text-[10px]">
                      {w.teacher.code}
                    </span>
                    <span className="font-semibold text-slate-800 truncate text-[11px]">{w.teacher.name}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <div className="text-right">
                      <span className="font-bold text-slate-800 text-[11px]">{w.totalJp} JP</span>
                      <span className="text-[9px] text-slate-400 block -mt-0.5">
                        {w.kbmJp} KBM {w.additionalJp > 0 ? `+ ${w.additionalJp} Tgs` : ''}
                      </span>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                        w.meetsStandard
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {w.meetsStandard ? 'Memenuhi' : '< 24 JP'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-emerald-700">{teachersMeetingStandard} guru &ge; 24 JP</span>
            <span className="font-semibold text-amber-700">{teachersUnderLoad} guru &lt; 24 JP</span>
          </div>
        </div>

        {/* School Timetable Structure Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Struktur Jam Belajar</span>
              </h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                workingDaysFormat === '5_DAYS' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
              }`}>
                {workingDaysFormat === '5_DAYS' ? '5 Hari (Full Day)' : '6 Hari (Normal)'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Alokasi waktu operasional KBM satuan pendidikan.
            </p>

            {workingDaysFormat === '5_DAYS' ? (
              fullDayVariant === '10_JP_FRIDAY_5' ? (
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-800 block text-[11px] text-emerald-700">
                      Senin - Kamis (Full Day: 10 JP)
                    </span>
                    <p className="text-[11px] text-slate-600 font-mono">07.15 - 15.15 WITA</p>
                    <p className="text-[10px] text-slate-400">
                      Apel Pagi: 07.00 - 07.15 • Istirahat: 10.15 - 10.45
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-800 block text-[11px] text-teal-700">
                      Jumat (Full Day Singkat: 5 JP)
                    </span>
                    <p className="text-[11px] text-slate-600 font-mono">07.30 - 11.30 WITA (Pulang Sholat Jumat)</p>
                    <p className="text-[10px] text-slate-400">
                      Istirahat: 09.00 - 09.15 • Total 45 JP Pas • <strong>Sabtu Libur</strong>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-800 block text-[11px] text-emerald-700">
                      Senin - Kamis (Full Day: 9 JP)
                    </span>
                    <p className="text-[11px] text-slate-600 font-mono">07.15 - 14.30 WITA</p>
                    <p className="text-[10px] text-slate-400">
                      Apel Pagi: 07.00 - 07.15 • Istirahat: 10.15 - 10.45
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-800 block text-[11px] text-teal-700">
                      Jumat (Full Day Khusus: 8 JP)
                    </span>
                    <p className="text-[11px] text-slate-600 font-mono">07.30 - 15.15 WITA</p>
                    <p className="text-[10px] text-slate-400">
                      Sholat Jumat: 11.30 - 13.00 • <strong>Sabtu Libur KBM</strong>
                    </p>
                  </div>
                </div>
              )
            ) : (
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-800 block text-[11px] text-emerald-700">
                    Senin - Kamis & Sabtu: 8 - 10 JP
                  </span>
                  <p className="text-[11px] text-slate-600 font-mono">07.15 - 15.15 WITA (8 JP: s.d. 13.45)</p>
                  <p className="text-[10px] text-slate-400">
                    Apel Pagi: 07.00 - 07.15 • Istirahat: 10.15 - 10.45 • Jam 1 Senin Upacara
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-800 block text-[11px] text-teal-700">
                    Jumat (Jadwal Khusus: 5 JP)
                  </span>
                  <p className="text-[11px] text-slate-600 font-mono">07.30 - 11.30 WITA</p>
                  <p className="text-[10px] text-slate-400">
                    Istirahat: 09.00 - 09.15 • Pulang lebih awal untuk persiapan Sholat Jumat
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              onClick={() => setActiveTab('settings')}
              className="text-slate-600 hover:text-emerald-700 font-semibold"
            >
              Ubah Format
            </button>
            <button
              onClick={() => setActiveTab('cetak-ekspor')}
              className="text-emerald-600 hover:text-emerald-700 font-semibold flex items-center space-x-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Format Cetak</span>
            </button>
          </div>
        </div>

        {/* Card 3: Petugas Piket Guru Hari Ini */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Petugas Piket Hari Ini ({displayDay})</span>
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {todayDuties.length} Guru
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Guru yang bertugas memantau KBM, 5S gerbang, dan layanan tamu.
            </p>

            <div className="space-y-2">
              {todayDuties.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs bg-slate-50 rounded-xl">
                  Tidak ada jadwal piket untuk hari {displayDay}.
                </div>
              ) : (
                todayDuties.slice(0, 4).map(duty => {
                  const teacher = teacherMap.get(duty.teacherId);
                  const isCoord = duty.role === 'Koordinator Piket';
                  return (
                    <div
                      key={duty.id}
                      className={`p-2 rounded-xl border flex items-center justify-between text-xs ${
                        isCoord
                          ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                          : 'bg-slate-50 border-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center space-x-2 truncate">
                        <span
                          className="w-5 h-5 rounded text-white font-bold flex items-center justify-center text-[10px]"
                          style={{ backgroundColor: teacher?.color || '#0d9488' }}
                        >
                          {teacher?.code || 'G'}
                        </span>
                        <span className="font-bold truncate text-[11px]">
                          {teacher?.name || 'Guru'}
                        </span>
                      </div>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                          isCoord
                            ? 'bg-amber-200 text-amber-900'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {duty.role === 'Koordinator Piket' ? '👑 Koordinator' : duty.role.replace('Piket ', '')}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400 text-[11px]">Pos: Gerbang, KBM, Tamu</span>
            <button
              onClick={() => setActiveTab('jadwal-piket')}
              className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center space-x-1"
            >
              <span>Kelola Piket Lengkap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
