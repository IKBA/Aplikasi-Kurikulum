import React, { useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Download,
  Upload,
  RotateCcw,
  Printer,
  Sparkles,
  ShieldCheck,
  Database,
  Edit2
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    schoolInfo,
    conflictCount,
    resetToDefault,
    exportBackupJson,
    importBackupJson,
    setActiveTab,
    runAutoGenerate,
    isPersistentStorage,
    snapshots,
    setIsBackupModalOpen
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const success = importBackupJson(content);
        if (success) {
          alert('Data berhasil dipulihkan dari file backup!');
        } else {
          alert('Format file backup tidak valid.');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleQuickAutoGenerate = () => {
    if (window.confirm('Susun jadwal otomatis untuk slot kosong menggunakan algoritma anti-bentrok?')) {
      const res = runAutoGenerate();
      alert(res.message);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-4 lg:px-6 py-2.5 flex items-center justify-between shadow-sm">
      {/* Brand & School Info */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-700/20">
          <Calendar className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1
              onClick={() => setActiveTab('settings')}
              className="font-bold text-slate-800 text-base leading-tight tracking-tight hover:text-emerald-700 cursor-pointer transition flex items-center space-x-1.5"
              title="Klik untuk mengedit Profil & Identitas Sekolah"
            >
              <span>{schoolInfo.name}</span>
            </h1>
            <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
              SMT {schoolInfo.semester.toUpperCase()} {schoolInfo.academicYear}
            </span>
            <button
              onClick={() => setActiveTab('settings')}
              title="Edit Profil Sekolah (Kepala Sekolah, NIP, Tahun Ajaran, Semester)"
              className="p-1 hover:bg-slate-100 text-slate-400 hover:text-emerald-700 rounded-lg transition"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Kepala Sekolah: <span className="font-semibold text-slate-700">{schoolInfo.principalName}</span> (NIP. {schoolInfo.principalNip})
          </p>
        </div>
      </div>

      {/* Right Action Tools */}
      <div className="flex items-center space-x-2">
        {/* Conflict Status */}
        {conflictCount === 0 ? (
          <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Jadwal Bebas Bentrok</span>
          </div>
        ) : (
          <button
            onClick={() => setActiveTab('jadwal-master')}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold border border-red-200 hover:bg-red-100 transition animate-pulse"
          >
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <span>{conflictCount} Masalah Jadwal!</span>
          </button>
        )}

        {/* Auto Generate Button */}
        <button
          onClick={handleQuickAutoGenerate}
          className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition"
          title="Susun ulang otomatis slot kosong"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Auto-Generate</span>
        </button>

        {/* Print / Export Button */}
        <button
          onClick={() => setActiveTab('cetak-ekspor')}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
        >
          <Printer className="w-3.5 h-3.5 text-slate-600" />
          <span className="hidden sm:inline">Cetak & Ekspor</span>
        </button>

        {/* Anti-Data Loss & Persistent Vault Button */}
        <button
          onClick={() => setIsBackupModalOpen(true)}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition shadow-2xs"
          title="Buka Pusat Keamanan & Pemulihan Data Anti-Hilang"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="hidden md:inline">Keamanan Data</span>
          {snapshots.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-mono font-black">
              {snapshots.length}
            </span>
          )}
        </button>

        {/* Backup Button */}
        <button
          onClick={exportBackupJson}
          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
          title="Simpan Cadangan Berkas (Backup JSON)"
        >
          <Download className="w-4 h-4" />
        </button>

        {/* Restore Button */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
          title="Pulihkan dari Berkas Cadangan (Restore JSON)"
        >
          <Upload className="w-4 h-4" />
        </button>

        {/* Reset to SMAN 1 Lasolo */}
        <button
          onClick={resetToDefault}
          className="p-1.5 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition"
          title="Reset ke Jadwal Awal SMAN 1 Lasolo"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
