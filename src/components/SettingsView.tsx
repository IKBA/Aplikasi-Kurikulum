import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Settings,
  Save,
  RotateCcw,
  Download,
  Upload,
  Database,
  ShieldCheck,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Sparkles,
  Info,
  History,
  Building2,
  Trash2,
  Check,
  UserCheck,
  GraduationCap
} from 'lucide-react';
import { WorkingDaysFormat, FullDayVariant } from '../types';
import {
  initialTimeSlots5Days_10JP,
  initialTimeSlots5Days_9JP,
  initialTimeSlots6Days,
  initialSchoolInfo
} from '../data/initialData';

export const SettingsView: React.FC = () => {
  const {
    schoolInfo,
    setSchoolInfo,
    resetToDefault,
    exportBackupJson,
    importBackupJson,
    workingDaysFormat,
    setWorkingDaysFormat,
    fullDayVariant,
    setFullDayVariant,
    activeDays,
    getPeriodsForDay,
    getTimeSlotsForDay,
    snapshots,
    isPersistentStorage,
    setIsBackupModalOpen,
    dutyAssignments,
    resetDutySchedule,
    clearDutySchedule,
    clearAllAssignments,
    scheduleConfig,
    updateScheduleConfig
  } = useApp();

  const [activeSettingsTab, setActiveSettingsTab] = useState<'profile' | 'format' | 'storage'>('profile');
  const [formData, setFormData] = useState({ ...schoolInfo });
  const [selectedFormat, setSelectedFormat] = useState<WorkingDaysFormat>(workingDaysFormat);
  const [selectedVariant, setSelectedVariant] = useState<FullDayVariant>(fullDayVariant || '10_JP_FRIDAY_5');
  const [autoRebalanceOnSwitch, setAutoRebalanceOnSwitch] = useState(true);
  const [formatNotice, setFormatNotice] = useState<string | null>(null);
  const [previewDay, setPreviewDay] = useState<string>('SENIN');
  const [showTimeTablePreview, setShowTimeTablePreview] = useState(false);

  // Big subjects distribution / splitting settings
  const [splitBigSubjects, setSplitBigSubjects] = useState<boolean>(scheduleConfig.splitBigSubjects !== false);
  const [maxJpPerMeeting, setMaxJpPerMeeting] = useState<number>(scheduleConfig.maxJpPerMeeting || 3);

  const [savedNotice, setSavedNotice] = useState(false);
  const [restoreNotice, setRestoreNotice] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync formData when schoolInfo changes in AppContext
  useEffect(() => {
    setFormData({ ...schoolInfo });
  }, [schoolInfo]);

  // Sync schedule config settings
  useEffect(() => {
    setSplitBigSubjects(scheduleConfig.splitBigSubjects !== false);
    if (scheduleConfig.maxJpPerMeeting) setMaxJpPerMeeting(scheduleConfig.maxJpPerMeeting);
  }, [scheduleConfig]);

  // Sync format states when workingDaysFormat changes
  useEffect(() => {
    setSelectedFormat(workingDaysFormat);
  }, [workingDaysFormat]);

  useEffect(() => {
    if (fullDayVariant) setSelectedVariant(fullDayVariant);
  }, [fullDayVariant]);

  // Time slots for preview based on current selections
  const previewSlots = useMemo(() => {
    if (selectedFormat === '5_DAYS') {
      const slots = selectedVariant === '9_JP_FRIDAY_8' ? initialTimeSlots5Days_9JP : initialTimeSlots5Days_10JP;
      return slots[previewDay] || [];
    }
    return initialTimeSlots6Days[previewDay] || [];
  }, [selectedFormat, selectedVariant, previewDay]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSchoolInfo(formData);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  const handleResetProfileToDefault = () => {
    if (window.confirm('Kembalikan data profil dan identitas sekolah ke standar awal (SMA Negeri 1 Lasolo)?')) {
      setFormData({ ...initialSchoolInfo });
      setSchoolInfo(initialSchoolInfo);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    }
  };

  const handleClearDutySchedule = () => {
    if (dutyAssignments.length === 0) {
      alert('Data jadwal piket sudah dalam keadaan kosong.');
      return;
    }
    if (window.confirm(`PERINGATAN: Yakin ingin MENGOSONGKAN SEMUA data jadwal piket? Seluruh (${dutyAssignments.length}) penugasan guru piket akan dihapus.`)) {
      clearDutySchedule();
      setResetNotice('Seluruh data jadwal piket guru berhasil dikosongkan!');
      setTimeout(() => setResetNotice(null), 3500);
    }
  };

  const handleRestoreDefaultDutySchedule = () => {
    if (window.confirm('Kembalikan jadwal piket ke susunan standar awal sekolah (SMAN 1 Lasolo)?')) {
      resetDutySchedule();
      setResetNotice('Jadwal piket guru berhasil dikembalikan ke susunan standar awal!');
      setTimeout(() => setResetNotice(null), 3500);
    }
  };

  const handleSaveSplitSettings = () => {
    updateScheduleConfig({
      splitBigSubjects,
      maxJpPerMeeting
    });
    setFormatNotice('Pengaturan distribusi pemecahan alokasi mapel besar berhasil disimpan!');
    setTimeout(() => setFormatNotice(null), 3500);
  };

  const handleApplyFormat = () => {
    const isSameFormat = selectedFormat === workingDaysFormat;
    const isSameVariant = selectedFormat === '5_DAYS' ? selectedVariant === fullDayVariant : true;

    if (isSameFormat && isSameVariant) {
      setFormatNotice('Format dan skema ini sudah aktif saat ini.');
      setTimeout(() => setFormatNotice(null), 3000);
      return;
    }

    const formatName = selectedFormat === '5_DAYS'
      ? `Full Day School 5 Hari (${selectedVariant === '10_JP_FRIDAY_5' ? '10 JP Senin-Kamis & 5 JP Jumat' : '9 JP Senin-Kamis & 8 JP Jumat'})`
      : 'Reguler / Normal (6 Hari Kerja: Senin - Sabtu)';

    const confirmMsg = autoRebalanceOnSwitch
      ? `Terapkan sistem ${formatName} dan sesuaikan/distribusikan jam pelajaran secara otomatis?`
      : `Terapkan sistem ${formatName}?`;

    if (window.confirm(confirmMsg)) {
      if (selectedFormat === '5_DAYS') {
        setWorkingDaysFormat('5_DAYS', { autoRebalance: autoRebalanceOnSwitch, fullDayVariant: selectedVariant });
      } else {
        setWorkingDaysFormat('6_DAYS', { autoRebalance: autoRebalanceOnSwitch });
      }
      setFormatNotice(`Berhasil menerapkan sistem ${formatName}!`);
      setTimeout(() => setFormatNotice(null), 4000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const success = importBackupJson(content);
        if (success) {
          setRestoreNotice('Berhasil memulihkan seluruh data dari berkas cadangan!');
        } else {
          setRestoreNotice('Gagal membaca berkas cadangan. Pastikan format berkas valid.');
        }
        setTimeout(() => setRestoreNotice(null), 4000);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Toast Notices */}
      {savedNotice && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-700 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center space-x-2.5 text-xs font-bold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>Profil & Identitas Sekolah berhasil diperbarui!</span>
        </div>
      )}

      {resetNotice && (
        <div className="fixed top-20 right-6 z-50 bg-rose-700 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center space-x-2.5 text-xs font-bold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-rose-300" />
          <span>{resetNotice}</span>
        </div>
      )}

      {/* Main Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
            <Settings className="w-5 h-5 text-emerald-600" />
            <span>Pengaturan Sekolah, Format Jadwal & Brankas</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Kelola profil sekolah resmi, kepala sekolah & NIP, format 5/6 hari kerja, jadwal piket, dan sistem pencadangan brankas anti-hilang.
          </p>
        </div>

        <button
          onClick={resetToDefault}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl font-semibold transition self-start sm:self-auto"
          title="Kembalikan seluruh data aplikasi ke standar bawaan pabrik"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Standar Pabrik</span>
        </button>
      </div>

      {/* Sub-Tabs Navigator */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-2 text-xs font-bold overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveSettingsTab('profile')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl transition ${
            activeSettingsTab === 'profile'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4 text-emerald-400" />
          <span>1. Profil & Identitas Sekolah</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSettingsTab('format')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl transition ${
            activeSettingsTab === 'format'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4 text-teal-400" />
          <span>2. Format Hari Kerja & Jam Belajar</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSettingsTab('storage')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl transition ${
            activeSettingsTab === 'storage'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span>3. Brankas & Reset Data</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PROFIL & IDENTITAS SEKOLAH (NAMA, KEPSEK, NIP, TAHUN AJARAN, SMT) */}
      {/* ========================================================================= */}
      {activeSettingsTab === 'profile' && (
        <div className="space-y-6">
          {/* Live Preview Card - Kop Surat & Identitas Resmi */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-5 rounded-2xl shadow-md border border-slate-700">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Kop Resmi Dokumen Kurikulum
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-slate-300">
                    NPSN: {formData.npsn || 'Belum diisi'}
                  </span>
                </div>
                <h3 className="text-lg font-black tracking-tight text-white mt-1">
                  {formData.name || 'NAMA SEKOLAH BELUM DIISI'}
                </h3>
                <p className="text-xs text-slate-300 font-mono">
                  {formData.address || 'Alamat sekolah belum diatur'}
                </p>
              </div>

              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-xl bg-emerald-600 font-black text-xs text-white shadow-xs">
                  TA {formData.academicYear} • SMT {formData.semester.toUpperCase()}
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  {formData.city}, {formData.signDate}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-700/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
                <span className="text-[10px] text-slate-400 block font-semibold">Kepala Sekolah (Penandatangan SK):</span>
                <p className="font-bold text-white text-xs mt-0.5">{formData.principalName}</p>
                <p className="font-mono text-[11px] text-slate-300">NIP. {formData.principalNip || '-'}</p>
              </div>

              <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
                <span className="text-[10px] text-slate-400 block font-semibold">Wakil Kepala Sekolah Bidang Kurikulum:</span>
                <p className="font-bold text-white text-xs mt-0.5">{formData.vicePrincipalName || '-'}</p>
                <p className="font-mono text-[11px] text-slate-300">NIP. {formData.vicePrincipalNip || '-'}</p>
              </div>
            </div>
          </div>

          {/* Form Edit Profil Sekolah */}
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>Formulir Pengaturan Profil & Identitas Sekolah</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Isi data identitas sekolah di bawah ini. Perubahan akan langsung tercermin di seluruh cetakan jadwal, SK guru, slip, dan jurnal piket.
                </p>
              </div>

              <button
                type="button"
                onClick={handleResetProfileToDefault}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline"
              >
                Muat Standar SMAN 1 Lasolo
              </button>
            </div>

            {/* Bagian 1: Identitas Sekolah */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                A. Identitas Satuan Pendidikan
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-bold mb-1">
                    Nama Satuan Pendidikan / Sekolah <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Misal: SMA NEGERI 1 LASOLO"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-slate-800"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Nama resmi yang dicetak pada kepala surat dan piagam jadwal.</p>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Nomor Pokok Sekolah Nasional (NPSN)</label>
                  <input
                    type="text"
                    value={formData.npsn || ''}
                    onChange={e => setFormData({ ...formData, npsn: e.target.value })}
                    placeholder="Misal: 40402772"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Alamat Lengkap Sekolah</label>
                <input
                  type="text"
                  value={formData.address || ''}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Misal: Jl. Poros Lasolo - Tinobu, Kec. Lasolo, Kab. Konawe Utara, Sulawesi Tenggara"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Bagian 2: Tahun Ajaran & Semester */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <h4 className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                B. Periode Kalender Akademik
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Tahun Pelajaran / Tahun Ajaran <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.academicYear}
                    onChange={e => setFormData({ ...formData, academicYear: e.target.value })}
                    placeholder="Contoh: 2026/2027"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold font-mono text-slate-800"
                  />
                  <div className="flex items-center space-x-1.5 mt-1.5">
                    <span className="text-[10px] text-slate-400">Pilihan cepat:</span>
                    {['2024/2025', '2025/2026', '2026/2027', '2027/2028'].map(yr => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setFormData({ ...formData, academicYear: yr })}
                        className={`text-[10px] px-1.5 py-0.5 rounded font-mono transition ${
                          formData.academicYear === yr
                            ? 'bg-emerald-600 text-white font-bold'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                        }`}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Semester Berjalan <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.semester}
                    onChange={e => setFormData({ ...formData, semester: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-slate-800"
                  >
                    <option value="Ganjil">Semester Ganjil (Gasal - Juli s.d. Desember)</option>
                    <option value="Genap">Semester Genap (Januari s.d. Juni)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bagian 3: Kepala Sekolah & Pejabat Pengesahan */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <h4 className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                C. Penandatanganan Dokumen Resmi & SK Pembagian Tugas
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Nama Kepala Sekolah <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.principalName}
                    onChange={e => setFormData({ ...formData, principalName: e.target.value })}
                    placeholder="Lengkap dengan gelar, misal: SURASDIN, S.Pd., M.M"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    NIP Kepala Sekolah <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.principalNip}
                    onChange={e => setFormData({ ...formData, principalNip: e.target.value })}
                    placeholder="18 digit angka NIP (atau - jika non-PNS)"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono text-slate-800 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Nama Wakasek Kurikulum</label>
                  <input
                    type="text"
                    value={formData.vicePrincipalName}
                    onChange={e => setFormData({ ...formData, vicePrincipalName: e.target.value })}
                    placeholder="Misal: SUPARMAN, S.Pd"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">NIP Wakasek Kurikulum</label>
                  <input
                    type="text"
                    value={formData.vicePrincipalNip}
                    onChange={e => setFormData({ ...formData, vicePrincipalNip: e.target.value })}
                    placeholder="NIP Wakasek Kurikulum"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Tempat / Kota Pengesahan</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Misal: Tinobu / Konawe Utara"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Tanggal Pengesahan Dokumen</label>
                  <input
                    type="text"
                    value={formData.signDate}
                    onChange={e => setFormData({ ...formData, signDate: e.target.value })}
                    placeholder="Misal: 13 Juli 2026"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <p className="text-[11px] text-slate-400">
                Data disimpan aman ke penyimpanan ganda browser (IndexedDB Vault + LocalStorage).
              </p>
              <button
                type="submit"
                className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl transition shadow-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Profil Sekolah</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: FORMAT SISTEM HARI KERJA & JAM BELAJAR (5 HARI VS 6 HARI)          */}
      {/* ========================================================================= */}
      {activeSettingsTab === 'format' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 text-xs">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-700/20">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-slate-800 text-sm">
                      Format Sistem Hari Kerja & Jam Belajar Sekolah
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Aktif: {workingDaysFormat === '5_DAYS' ? '5 Hari (Full Day)' : '6 Hari (Normal)'}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Pilih skema operasional sekolah sesuai kebijakan dinas pendidikan atau kurikulum sekolah.
                  </p>
                </div>
              </div>
            </div>

            {formatNotice && (
              <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl font-bold text-center">
                {formatNotice}
              </div>
            )}

            {/* Selection Grid 5 Hari vs 6 Hari */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Option A: Full Day (5 Hari) */}
              <div
                onClick={() => setSelectedFormat('5_DAYS')}
                className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                  selectedFormat === '5_DAYS'
                    ? 'border-emerald-500 bg-emerald-50/60 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-slate-800">Full Day School (5 Hari Kerja)</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      selectedFormat === '5_DAYS' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      Senin - Jumat (Sabtu Libur)
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px]">
                    Hari belajar berlangsung Senin s.d. Jumat. Sabtu libur untuk kegiatan ekstra atau pengembangan diri siswa di rumah.
                  </p>

                  <div className="mt-3 p-2.5 bg-white/80 rounded-xl border border-slate-200/80 space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-600">
                      <span>Hari Aktif KBM:</span>
                      <strong className="text-slate-800">5 Hari (Senin - Jumat)</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Total JP Mingguan:</span>
                      <strong className="text-emerald-700">45 JP / Pekan</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">Status Pilihan:</span>
                  <span className={`font-bold ${selectedFormat === '5_DAYS' ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {selectedFormat === '5_DAYS' ? '✓ Terpilih' : 'Klik untuk memilih'}
                  </span>
                </div>
              </div>

              {/* Option B: Normal (6 Hari) */}
              <div
                onClick={() => setSelectedFormat('6_DAYS')}
                className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                  selectedFormat === '6_DAYS'
                    ? 'border-emerald-500 bg-emerald-50/60 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-slate-800">Normal / Reguler (6 Hari Kerja)</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      selectedFormat === '6_DAYS' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      Senin - Sabtu (Minggu Libur)
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px]">
                    Hari belajar standar 6 hari kerja (Senin s.d. Sabtu) dengan jam pulang lebih awal setiap harinya (7-8 JP per hari).
                  </p>

                  <div className="mt-3 p-2.5 bg-white/80 rounded-xl border border-slate-200/80 space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-600">
                      <span>Hari Aktif KBM:</span>
                      <strong className="text-slate-800">6 Hari (Senin - Sabtu)</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Total JP Mingguan:</span>
                      <strong className="text-emerald-700">45 JP / Pekan</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">Status Pilihan:</span>
                  <span className={`font-bold ${selectedFormat === '6_DAYS' ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {selectedFormat === '6_DAYS' ? '✓ Terpilih' : 'Klik untuk memilih'}
                  </span>
                </div>
              </div>
            </div>

            {/* Skema Khusus Full Day 10 JP vs 9 JP */}
            {selectedFormat === '5_DAYS' && (
              <div className="p-4 bg-teal-50/70 border border-teal-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-teal-700" />
                    <h4 className="font-bold text-teal-950 text-xs">
                      Pilihan Skema Distribusi JP Full Day School (Senin - Jumat)
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full">
                    Total: 45 JP
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setSelectedVariant('10_JP_FRIDAY_5')}
                    className={`p-3 rounded-xl border-2 transition cursor-pointer ${
                      selectedVariant === '10_JP_FRIDAY_5'
                        ? 'border-teal-600 bg-white shadow-xs'
                        : 'border-teal-200/60 bg-white/60 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-800 text-[11px]">Skema 10 JP (Senin-Kamis) & 5 JP (Jumat)</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                        ⭐ Rekomendasi
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-600 leading-relaxed">
                      Senin s.d. Kamis: 10 JP (07.15 - 15.15 WITA) dengan istirahat 10.15 - 10.45 WITA. Jumat: 5 JP (07.30 - 11.30 WITA, istirahat 09.00 - 09.15) pulang sebelum Sholat Jumat.
                    </p>
                  </div>

                  <div
                    onClick={() => setSelectedVariant('9_JP_FRIDAY_8')}
                    className={`p-3 rounded-xl border-2 transition cursor-pointer ${
                      selectedVariant === '9_JP_FRIDAY_8'
                        ? 'border-teal-600 bg-white shadow-xs'
                        : 'border-teal-200/60 bg-white/60 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-800 text-[11px]">Skema Merata 9 JP (Senin-Kamis) & 8 JP (Jumat)</span>
                    </div>
                    <p className="text-[10px] text-slate-600 leading-relaxed">
                      Beban merata 9 JP setiap Senin s.d. Kamis (07.15 - 14.30 WITA), dan Jumat 8 JP (07.30 - 15.15 WITA) dengan jeda Sholat Jumat (11.30 - 13.00 WITA).
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Auto Rebalance Checkbox */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoRebalanceOnSwitch}
                  onChange={e => setAutoRebalanceOnSwitch(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-bold text-slate-800 text-xs">
                  Otomatis sesuaikan slot jadwal yang sudah ada (Auto-Rebalance)
                </span>
              </label>
              <p className="text-[11px] text-slate-500 pl-6 leading-relaxed">
                Jika dicentang, ketika beralih ke 5 Hari (Full Day), jam pelajaran di hari Sabtu akan otomatis dipindahkan ke jam ke-9 dan ke-10 di hari Senin-Kamis secara cerdas dan bebas bentrok.
              </p>
            </div>

            {/* Buttons Apply & Preview */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowTimeTablePreview(!showTimeTablePreview)}
                className="inline-flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{showTimeTablePreview ? 'Sembunyikan Rincian Jam' : 'Lihat Rincian Jam Belajar'}</span>
              </button>

              <button
                type="button"
                onClick={handleApplyFormat}
                className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2 rounded-xl transition shadow-sm"
              >
                <Check className="w-4 h-4" />
                <span>Terapkan Sistem Format Ini</span>
              </button>
            </div>

            {/* Time Table Preview Accordion */}
            {showTimeTablePreview && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 pt-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 text-xs flex items-center space-x-1.5">
                    <Clock className="w-4 h-4 text-emerald-600" />
                    <span>Rincian Waktu Jam Belajar (Format {selectedFormat === '5_DAYS' ? 'Full Day 5 Hari' : 'Normal 6 Hari'})</span>
                  </h4>

                  <div className="flex items-center space-x-1 overflow-x-auto text-[10px]">
                    {(selectedFormat === '5_DAYS' ? ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT'] : ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU']).map(d => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setPreviewDay(d)}
                        className={`px-2 py-0.5 rounded-lg font-bold transition ${
                          previewDay === d ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-center border-collapse bg-white rounded-lg overflow-hidden border border-slate-200 text-[11px]">
                    <thead>
                      <tr className="bg-slate-800 text-white font-bold uppercase text-[10px]">
                        <th className="py-1.5 px-2 border border-slate-700 w-16">Jam Ke</th>
                        <th className="py-1.5 px-3 border border-slate-700 w-32">Waktu (WITA)</th>
                        <th className="py-1.5 px-4 text-left border border-slate-700">Kegiatan / Keterangan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewSlots.map(slot => (
                        <tr key={slot.period} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="py-1.5 px-2 font-bold text-slate-800 border-r border-slate-100">
                            {slot.period}
                          </td>
                          <td className="py-1.5 px-3 font-mono text-slate-600 border-r border-slate-100">
                            {slot.startTime} - {slot.endTime}
                          </td>
                          <td className="py-1.5 px-4 text-left font-medium text-slate-700">
                            {slot.special ? (
                              <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
                                🔔 {slot.special}
                              </span>
                            ) : (
                              <span>KBM Pembelajaran Terjadwal</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* CARD 2: PENGATURAN PEMBAGIAN MAPEL BESAR (ANTI-MENUMPUK DI SATU WAKTU) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 text-xs">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-white shadow-md shadow-indigo-700/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-slate-800 text-sm">
                      Distribusi Alokasi Mapel Besar (Anti-Menumpuk di Satu Hari)
                    </h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      splitBigSubjects ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {splitBigSubjects ? '✓ Aktif (Dipecah ke Hari Lain)' : 'Tidak Aktif (Disatukan)'}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Izinkan mata pelajaran dengan alokasi besar (misalnya 4 JP atau 5 JP) dibagi alokasi waktunya ke hari lain agar materi tidak menumpuk dalam satu waktu belajar.
                  </p>
                </div>
              </div>
            </div>

            {/* Checkbox Utama */}
            <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-2xl space-y-3">
              <label className="flex items-start space-x-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={splitBigSubjects}
                  onChange={e => setSplitBigSubjects(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 mt-0.5"
                />
                <div>
                  <span className="font-bold text-slate-900 text-xs block">
                    Bagi alokasi mata pelajaran besar (4 JP & 5 JP) ke hari yang berbeda
                  </span>
                  <p className="text-[11px] text-indigo-900/80 mt-0.5 leading-relaxed">
                    Sistem otomatis memecah pertemuan menjadi 2 kali dalam sepekan pada hari berbeda. Ini mencegah siswa jenuh karena harus belajar mapel yang sama hingga 4-5 jam berturut-turut.
                  </p>
                </div>
              </label>

              {/* Skema Penjelasan Visual */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-indigo-200/60 text-[11px]">
                <div className="p-3 bg-white rounded-xl border border-indigo-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-800">Mapel 4 JP (Misal: Matematika, B. Indonesia)</strong>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">2 + 2 JP</span>
                  </div>
                  <p className="text-slate-500 text-[10px] leading-relaxed">
                    Pertemuan 1: 2 JP pada hari pertama (misal Senin), dan Pertemuan 2: 2 JP pada hari berikutnya (misal Kamis).
                  </p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-indigo-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-800">Mapel 5 JP (Misal: Fisika, Biologi, Kimia, Ekonomi)</strong>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">3 + 2 JP</span>
                  </div>
                  <p className="text-slate-500 text-[10px] leading-relaxed">
                    Pertemuan 1: 3 JP pada hari pertama (misal Selasa), dan Pertemuan 2: 2 JP pada hari berikutnya (misal Jumat).
                  </p>
                </div>
              </div>
            </div>

            {/* Opsi Batas Maksimal JP per Hari */}
            <div className="space-y-2 pt-1">
              <label className="block text-slate-700 font-bold text-xs">
                Batas Maksimal Jam Pelajaran Sama per Hari di Rombel yang Sama:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div
                  onClick={() => setMaxJpPerMeeting(2)}
                  className={`p-3 rounded-xl border-2 transition cursor-pointer flex items-center justify-between ${
                    maxJpPerMeeting === 2 ? 'border-indigo-600 bg-indigo-50/50 font-bold text-slate-900 shadow-xs' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    <input
                      type="radio"
                      name="maxJpMeeting"
                      checked={maxJpPerMeeting === 2}
                      onChange={() => setMaxJpPerMeeting(2)}
                      className="text-indigo-600 mt-0.5"
                    />
                    <div>
                      <span>Maksimal 2 JP per Hari</span>
                      <p className="text-[10px] font-normal text-slate-500 mt-0.5">Mapel 4 JP dipecah 2+2 JP; mapel 5 JP dipecah 2+2+1 JP.</p>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => setMaxJpPerMeeting(3)}
                  className={`p-3 rounded-xl border-2 transition cursor-pointer flex items-center justify-between ${
                    maxJpPerMeeting === 3 ? 'border-indigo-600 bg-indigo-50/50 font-bold text-slate-900 shadow-xs' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    <input
                      type="radio"
                      name="maxJpMeeting"
                      checked={maxJpPerMeeting === 3}
                      onChange={() => setMaxJpPerMeeting(3)}
                      className="text-indigo-600 mt-0.5"
                    />
                    <div>
                      <span>Maksimal 3 JP per Hari (Standar Rekomendasi)</span>
                      <p className="text-[10px] font-normal text-slate-500 mt-0.5">Mapel 4 JP dipecah 2+2 JP; mapel 5 JP dipecah 3+2 JP.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleSaveSplitSettings}
                className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-xl transition shadow-sm"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Pengaturan Pembagian Jam</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: PUSAT BRANKAS & RESET DATA (ANTI-DATA LOSS & RESET CONTROLS)      */}
      {/* ========================================================================= */}
      {activeSettingsTab === 'storage' && (
        <div className="space-y-6">
          {/* Brankas Anti-Hilang Status Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 text-xs">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-slate-800 text-sm">
                      Pusat Keamanan Data & Brankas Anti-Hilang
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Brankas Ganda (IndexedDB + LocalStorage)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Perlindungan menyeluruh agar jadwal Anda tidak terhapus saat pembaruan aplikasi atau pembersihan cache browser.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBackupModalOpen(true)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-2xs"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Buka Pusat Brankas ({snapshots.length} Titik)</span>
              </button>
            </div>

            {restoreNotice && (
              <div
                className={`p-3 rounded-xl font-bold text-center text-xs ${
                  restoreNotice.includes('Berhasil')
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}
              >
                {restoreNotice}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <strong className="text-slate-800 text-[11px]">Penyimpanan Browser Persisten</strong>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${isPersistentStorage ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {isPersistentStorage ? 'Aktif (Dilindungi)' : 'Standar'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Browser tidak akan menghapus data kurikulum ini meskipun pembersihan cache otomatis berjalan di komputer.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <strong className="text-slate-800 text-[11px]">Riwayat Snapshot Otomatis</strong>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-teal-100 text-teal-800 font-mono">
                    {snapshots.length} Titik Tersimpan
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Setiap kali Anda menyusun jadwal, snapshot dicatat otomatis sehingga Anda bisa mengembalikan ke versi sebelumnya kapan saja.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={exportBackupJson}
                className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-900 text-white font-bold px-4 py-2 rounded-xl transition shadow-xs"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Unduh Berkas Cadangan (.json)</span>
              </button>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".json"
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center space-x-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl transition shadow-xs"
              >
                <Upload className="w-4 h-4 text-teal-600" />
                <span>Pulihkan dari Berkas (.json)</span>
              </button>

              <button
                type="button"
                onClick={() => setIsBackupModalOpen(true)}
                className="inline-flex items-center space-x-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold px-4 py-2 rounded-xl transition"
              >
                <History className="w-4 h-4 text-emerald-700" />
                <span>Kelola Riwayat Snapshot</span>
              </button>
            </div>
          </div>

          {/* DEDICATED DATA RESET ZONE */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 text-xs">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center text-rose-700">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">
                  Pusat Reset & Pengosongan Data Jadwal
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tindakan selektif untuk mengosongkan atau mereset komponen jadwal tertentu jika Anda ingin menyusun ulang dari awal.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Reset Jadwal Piket Guru */}
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/60 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <strong className="text-rose-950 text-xs">Jadwal Piket Guru</strong>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-200 text-rose-900">
                      {dutyAssignments.length} Petugas Terjadwal
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-800 mt-1 leading-relaxed">
                    Kosongkan seluruh penugasan guru piket harian untuk memulai penginputan baru, atau kembalikan ke susunan standar awal sekolah.
                  </p>
                </div>

                <div className="flex items-center space-x-2 pt-2 border-t border-rose-200/80">
                  <button
                    type="button"
                    onClick={handleClearDutySchedule}
                    className="flex-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-[11px] transition shadow-xs"
                  >
                    Kosongkan Jadwal Piket
                  </button>
                  <button
                    type="button"
                    onClick={handleRestoreDefaultDutySchedule}
                    className="px-3 py-1.5 bg-white hover:bg-rose-100 text-rose-900 border border-rose-300 rounded-lg font-semibold text-[11px] transition"
                  >
                    Muat Standar Awal
                  </button>
                </div>
              </div>

              {/* Reset Pembagian Jam Mengajar */}
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <strong className="text-amber-950 text-xs">Beban Mengajar Guru (SK)</strong>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                      Distribusi 24 JP
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-800 mt-1 leading-relaxed">
                    Hapus seluruh alokasi jam mengajar guru per mapel dan rombel jika Anda ingin menginput ulang pembagian tugas ajar.
                  </p>
                </div>

                <div className="pt-2 border-t border-amber-200/80">
                  <button
                    type="button"
                    onClick={clearAllAssignments}
                    className="w-full px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[11px] transition shadow-xs"
                  >
                    Hapus Seluruh Pembagian Beban Ajar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
