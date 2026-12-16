import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { AdditionalDuty, AdditionalDutyCategory } from '../types';
import { ADDITIONAL_DUTY_PRESETS } from '../data/initialData';
import { exportAdditionalDutiesToExcel, exportTeacherWorkloadToExcel } from '../utils/excelExport';
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Clock,
  Printer,
  FileSpreadsheet,
  Trash2,
  Edit2,
  RotateCcw,
  Sparkles,
  Award,
  Layers,
  GraduationCap,
  ShieldCheck,
  BookOpen,
  Info,
  Check,
  ChevronRight,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

export const AdditionalDutiesView: React.FC = () => {
  const {
    schoolInfo,
    teachers,
    classes,
    subjects,
    schedule,
    assignments,
    additionalDuties,
    addAdditionalDuty,
    updateAdditionalDuty,
    deleteAdditionalDuty,
    syncHomeroomDuties,
    syncPiketDuties,
    resetAdditionalDuties,
    clearAdditionalDuties,
    teacherWorkloads,
    getTeacherWorkload,
    setActiveTab
  } = useApp();

  // Active Tab View: 'DUTIES_LIST' | 'WORKLOAD_MATRIX' | 'REGULATION_INFO' | 'PRINT_SK'
  const [activeSubTab, setActiveSubTab] = useState<'DUTIES_LIST' | 'WORKLOAD_MATRIX' | 'REGULATION_INFO' | 'PRINT_SK'>('DUTIES_LIST');

  // Search & Filter
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterCompliance, setFilterCompliance] = useState<string>('ALL'); // 'ALL' | 'MET' | 'UNDER' | 'OVER'

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDutyId, setEditingDutyId] = useState<string | null>(null);

  // Form State
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [dutyName, setDutyName] = useState<string>('');
  const [category, setCategory] = useState<AdditionalDutyCategory>('struktural');
  const [equivalentJp, setEquivalentJp] = useState<number>(12);
  const [skNumber, setSkNumber] = useState<string>('');
  const [skDate, setSkDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Notification Toast
  const [notice, setNotice] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);

  const showNotice = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setNotice({ message, type });
    setTimeout(() => setNotice(null), 4500);
  };

  const teacherMap = useMemo(() => new Map(teachers.map(t => [t.id, t])), [teachers]);

  // Total JP stats
  const totalAdditionalJp = useMemo(() => {
    return additionalDuties.reduce((sum, d) => sum + (d.equivalentJp || 0), 0);
  }, [additionalDuties]);

  const teachersMeetingTotalStandard = useMemo(() => {
    return teacherWorkloads.filter(w => w.meetsStandard).length;
  }, [teacherWorkloads]);

  const teachersUnderTotalLoad = useMemo(() => {
    return teacherWorkloads.filter(w => w.isUnderloaded && w.totalJp > 0).length;
  }, [teacherWorkloads]);

  const teachersZeroLoad = useMemo(() => {
    return teacherWorkloads.filter(w => w.totalJp === 0).length;
  }, [teacherWorkloads]);

  // Teachers who were helped to meet 24 JP solely because of additional duties
  const teachersSavedByAdditionalDuties = useMemo(() => {
    return teacherWorkloads.filter(w => w.kbmJp < 24 && w.totalJp >= 24).length;
  }, [teacherWorkloads]);

  // Filtered Duties List
  const filteredDuties = useMemo(() => {
    return additionalDuties.filter(duty => {
      const teacher = teacherMap.get(duty.teacherId);
      const workload = getTeacherWorkload(duty.teacherId);

      // Search match
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        duty.dutyName.toLowerCase().includes(q) ||
        (teacher && teacher.name.toLowerCase().includes(q)) ||
        (teacher && teacher.nip && teacher.nip.includes(q)) ||
        (duty.skNumber && duty.skNumber.toLowerCase().includes(q)) ||
        (duty.notes && duty.notes.toLowerCase().includes(q));

      if (!matchSearch) return false;

      // Category filter
      if (filterCategory !== 'ALL' && duty.category !== filterCategory) return false;

      // Compliance filter
      if (filterCompliance === 'MET' && !workload?.meetsStandard) return false;
      if (filterCompliance === 'UNDER' && !workload?.isUnderloaded) return false;
      if (filterCompliance === 'OVER' && !workload?.isOverloaded) return false;

      return true;
    });
  }, [additionalDuties, teacherMap, search, filterCategory, filterCompliance, getTeacherWorkload]);

  // Filtered Teacher Workload Matrix
  const filteredWorkloads = useMemo(() => {
    return teacherWorkloads.filter(w => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        w.teacher.name.toLowerCase().includes(q) ||
        (w.teacher.nip && w.teacher.nip.includes(q)) ||
        w.teacher.code.toString() === q ||
        w.duties.some(d => d.dutyName.toLowerCase().includes(q));

      if (!matchSearch) return false;

      if (filterCompliance === 'MET' && !w.meetsStandard) return false;
      if (filterCompliance === 'UNDER' && !w.isUnderloaded) return false;
      if (filterCompliance === 'OVER' && !w.isOverloaded) return false;

      return true;
    });
  }, [teacherWorkloads, search, filterCompliance]);

  // Open Create Modal
  const openCreateModal = (presetTeacherId?: string) => {
    setEditingDutyId(null);
    setSelectedTeacherId(presetTeacherId || (teachers[0]?.id || ''));
    setDutyName('');
    setCategory('struktural');
    setEquivalentJp(12);
    setSkNumber(schoolInfo.academicYear ? `800/011/SMAN1-LSL/${schoolInfo.academicYear.split('/')[0]}` : '800/011/SMAN1-LSL/2026');
    setSkDate(schoolInfo.signDate || '13 Juli 2026');
    setNotes('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (duty: AdditionalDuty) => {
    setEditingDutyId(duty.id);
    setSelectedTeacherId(duty.teacherId);
    setDutyName(duty.dutyName);
    setCategory(duty.category);
    setEquivalentJp(duty.equivalentJp);
    setSkNumber(duty.skNumber || '');
    setSkDate(duty.skDate || '');
    setNotes(duty.notes || '');
    setIsModalOpen(true);
  };

  // Apply Preset
  const handleApplyPreset = (preset: typeof ADDITIONAL_DUTY_PRESETS[0]) => {
    setDutyName(preset.name);
    setCategory(preset.category);
    setEquivalentJp(preset.defaultJp);
    if (!notes) {
      setNotes(preset.description);
    }
  };

  // Save Modal
  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherId) {
      alert('Pilih guru terlebih dahulu.');
      return;
    }
    if (!dutyName.trim()) {
      alert('Nama tugas tambahan tidak boleh kosong.');
      return;
    }

    if (editingDutyId) {
      updateAdditionalDuty({
        id: editingDutyId,
        teacherId: selectedTeacherId,
        dutyName: dutyName.trim(),
        category,
        equivalentJp: Number(equivalentJp) || 0,
        skNumber: skNumber.trim() || undefined,
        skDate: skDate.trim() || undefined,
        notes: notes.trim() || undefined
      });
      showNotice(`Tugas tambahan "${dutyName}" berhasil diperbarui!`);
    } else {
      addAdditionalDuty({
        teacherId: selectedTeacherId,
        dutyName: dutyName.trim(),
        category,
        equivalentJp: Number(equivalentJp) || 0,
        skNumber: skNumber.trim() || undefined,
        skDate: skDate.trim() || undefined,
        notes: notes.trim() || undefined
      });
      showNotice(`Tugas tambahan "${dutyName}" berhasil ditambahkan!`);
    }
    setIsModalOpen(false);
  };

  // Delete Duty
  const handleDeleteDuty = (duty: AdditionalDuty) => {
    const teacher = teacherMap.get(duty.teacherId);
    if (window.confirm(`Hapus tugas tambahan "${duty.dutyName}" untuk guru ${teacher?.name || ''}?`)) {
      deleteAdditionalDuty(duty.id);
      showNotice(`Tugas tambahan "${duty.dutyName}" berhasil dihapus.`, 'info');
    }
  };

  // Sync Homeroom
  const handleSyncHomeroom = () => {
    const res = syncHomeroomDuties();
    showNotice(res.message, res.addedCount > 0 ? 'success' : 'info');
  };

  // Sync Piket
  const handleSyncPiket = () => {
    const res = syncPiketDuties(1);
    showNotice(res.message, res.addedCount > 0 ? 'success' : 'info');
  };

  // Export Excel
  const handleExportDutiesExcel = () => {
    exportAdditionalDutiesToExcel(schoolInfo, teachers, additionalDuties, assignments, schedule);
  };

  const handleExportFullWorkloadExcel = () => {
    exportTeacherWorkloadToExcel(schoolInfo, teachers, subjects, classes, schedule, assignments, additionalDuties);
  };

  // Selected teacher in modal simulation
  const modalSelectedTeacherWorkload = useMemo(() => {
    if (!selectedTeacherId) return null;
    return getTeacherWorkload(selectedTeacherId);
  }, [selectedTeacherId, getTeacherWorkload]);

  const simulatedTotalJp = useMemo(() => {
    if (!modalSelectedTeacherWorkload) return 0;
    const currentKbm = modalSelectedTeacherWorkload.kbmJp;
    const currentDutiesExceptThis = modalSelectedTeacherWorkload.duties.filter(d => d.id !== editingDutyId);
    const existingOtherDutiesJp = currentDutiesExceptThis.reduce((s, d) => s + d.equivalentJp, 0);
    return currentKbm + existingOtherDutiesJp + (Number(equivalentJp) || 0);
  }, [modalSelectedTeacherWorkload, editingDutyId, equivalentJp]);

  const categoryBadge = (cat: AdditionalDutyCategory) => {
    switch (cat) {
      case 'struktural':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">Struktural / Pimpinan</span>;
      case 'wali_kelas':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">Wali Kelas</span>;
      case 'pembina_ekskul':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">Pembina Ekskul</span>;
      case 'bimbingan_konseling':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200">BK / Konseling</span>;
      case 'tim_khusus':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">Tim Khusus / Piket</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">Lainnya</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notice && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-2 text-xs font-bold transition-all transform animate-bounce ${
            notice.type === 'success'
              ? 'bg-emerald-600 text-white'
              : notice.type === 'warning'
              ? 'bg-amber-600 text-white'
              : 'bg-slate-800 text-white'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          <span>{notice.message}</span>
        </div>
      )}

      {/* Top Banner / Hero Header */}
      <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden print:hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-teal-500/10 skew-x-12 transform origin-bottom pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-800/70 border border-teal-500/30 text-xs font-semibold text-teal-200">
              <Briefcase className="w-3.5 h-3.5" />
              <span>Regulasi Beban Kerja Guru Permendikdasmen No. 11 Tahun 2025</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight">
              Tugas Tambahan Guru & Ekivalensi Beban Kerja (Regulasi 2025)
            </h1>
            <p className="text-xs text-teal-100/90 leading-relaxed">
              Pengelolaan tugas tambahan resmi berdasarkan <strong>Permendikdasmen No. 11 Tahun 2025</strong> (standar beban kerja 37 jam 30 menit per minggu). Jam tatap muka KBM (24 s.d. 40 JP) disinkronkan langsung dengan ekuivalensi tugas tambahan (Wakasek, Kepala Lab/Perpus, Guru Wali, Wali Kelas, Pembina OSIS/Ekskul, Kombel, TPPK) untuk pemenuhan kelayakan sertifikasi dan pelaporan Dapodik {schoolInfo.name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => openCreateModal()}
              className="inline-flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-lg shadow-emerald-950/20"
            >
              <Plus className="w-4 h-4" />
              <span>+ Tambah Tugas Tambahan</span>
            </button>

            <button
              onClick={handleSyncHomeroom}
              className="inline-flex items-center space-x-1.5 bg-teal-800/80 hover:bg-teal-700 text-teal-100 font-semibold px-3 py-2.5 rounded-xl text-xs transition border border-teal-600/40"
              title="Sinkronkan otomatis Wali Kelas dari rombel yang telah memiliki guru wali kelas"
            >
              <RefreshCw className="w-3.5 h-3.5 text-teal-300" />
              <span>Sinkron Wali Kelas (Rombel)</span>
            </button>

            <button
              onClick={handleSyncPiket}
              className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3 py-2.5 rounded-xl text-xs transition border border-slate-700"
              title="Sinkronkan guru piket terjadwal ke beban kerja tugas tambahan"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Sinkron Piket (1 JP)</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metrics Dashboard Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 print:hidden">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Tugas Tambahan
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-800">
              {additionalDuties.length}
            </span>
            <span className="text-xs font-semibold text-slate-500">Penugasan</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1">Struktural, Wali Kelas & Ekskul</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-teal-200 bg-teal-50/20 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider block">
            Total Ekivalensi JP
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-teal-700">
              {totalAdditionalJp}
            </span>
            <span className="text-xs font-semibold text-teal-600">JP / mgg</span>
          </div>
          <span className="text-[10px] text-teal-600/80 mt-1">Ekuivalensi beban kerja</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
            Layak Sertifikasi (&ge;24 JP)
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-emerald-700">
              {teachersMeetingTotalStandard}
            </span>
            <span className="text-xs font-semibold text-emerald-600">/ {teachers.length} Guru</span>
          </div>
          <span className="text-[10px] text-emerald-600 mt-1 font-semibold">
            ✨ {teachersSavedByAdditionalDuties} guru terbantu dari tugas tambahan!
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">
            Kurang Beban (&lt;24 JP)
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-amber-700">
              {teachersUnderTotalLoad}
            </span>
            <span className="text-xs font-semibold text-amber-600">Guru</span>
          </div>
          <span className="text-[10px] text-amber-600 mt-1">Perlu tambahan jam KBM/tugas</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between col-span-2 lg:col-span-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Tingkat Keterpenuhan
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-800">
              {teachers.length > 0 ? Math.round((teachersMeetingTotalStandard / teachers.length) * 100) : 0}%
            </span>
            <span className="text-xs font-semibold text-slate-500">Standar 24 JP</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full"
              style={{ width: `${teachers.length > 0 ? Math.round((teachersMeetingTotalStandard / teachers.length) * 100) : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs & Export Controls */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveSubTab('DUTIES_LIST')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
              activeSubTab === 'DUTIES_LIST'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>1. Daftar Tugas Tambahan ({additionalDuties.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('WORKLOAD_MATRIX')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
              activeSubTab === 'WORKLOAD_MATRIX'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>2. Rekapitulasi Beban Keseluruhan Guru ({teachers.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('REGULATION_INFO')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
              activeSubTab === 'REGULATION_INFO'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>3. Juknis Permendikdasmen No. 11/2025</span>
          </button>

          <button
            onClick={() => setActiveSubTab('PRINT_SK')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
              activeSubTab === 'PRINT_SK'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>4. Format Lampiran SK Siap Cetak</span>
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportDutiesExcel}
            className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition"
            title="Ekspor daftar tugas tambahan ke berkas Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Ekspor SK Tugas (Excel)</span>
          </button>

          <button
            onClick={handleExportFullWorkloadExcel}
            className="flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition"
            title="Ekspor rekap beban kerja keseluruhan guru (KBM + Tugas Tambahan) ke berkas Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600" />
            <span>Ekspor Rekap Beban (Excel)</span>
          </button>
        </div>
      </div>

      {/* TAB 1: DAFTAR TUGAS TAMBAHAN */}
      {activeSubTab === 'DUTIES_LIST' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative min-w-[240px] max-w-sm flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari tugas, nama guru, atau nomor SK..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                />
              </div>

              {/* Filter Category */}
              <select
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="ALL">Semua Kategori</option>
                <option value="struktural">Struktural / Pimpinan (Wakasek, Lab, Perpus)</option>
                <option value="wali_kelas">Wali Kelas</option>
                <option value="pembina_ekskul">Pembina OSIS & Ekskul</option>
                <option value="tim_khusus">Tim Khusus / Piket</option>
                <option value="bimbingan_konseling">Bimbingan Konseling (BK)</option>
                <option value="lainnya">Lainnya</option>
              </select>

              {/* Filter Compliance */}
              <select
                value={filterCompliance}
                onChange={e => setFilterCompliance(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="ALL">Semua Status Beban</option>
                <option value="MET">Memenuhi Standar (&ge;24 JP)</option>
                <option value="UNDER">Kurang Jam (&lt;24 JP)</option>
                <option value="OVER">Kelebihan Beban (&gt;40 JP)</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  if (window.confirm('Muat ulang data standar tugas tambahan SMAN 1 Lasolo?')) {
                    resetAdditionalDuties();
                    showNotice('Data tugas tambahan standar SMAN 1 Lasolo berhasil dimuat!');
                  }
                }}
                className="inline-flex items-center space-x-1.5 px-3 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-semibold transition"
                title="Muat ulang tugas tambahan bawaan standar SMAN 1 Lasolo"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Muat Standar SMAN 1 Lasolo</span>
              </button>
            </div>
          </div>

          {/* Table Duties */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3.5 w-12 text-center">No</th>
                    <th className="py-3 px-3.5">Guru Penerima Tugas</th>
                    <th className="py-3 px-3.5">Nama Tugas Tambahan & Kategori</th>
                    <th className="py-3 px-3.5 text-center">Ekivalensi</th>
                    <th className="py-3 px-3.5">Dasar Hukum / Nomor SK</th>
                    <th className="py-3 px-3.5 text-center">KBM + Tugas</th>
                    <th className="py-3 px-3.5 text-center">Beban Keseluruhan</th>
                    <th className="py-3 px-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredDuties.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        <Briefcase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="font-bold text-slate-600 text-sm">Tidak ada tugas tambahan yang sesuai.</p>
                        <p className="text-xs text-slate-400 mt-1">
                          Klik tombol <strong>+ Tambah Tugas Tambahan</strong> atau lakukan sinkronisasi dari Rombel.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredDuties.map((duty, idx) => {
                      const teacher = teacherMap.get(duty.teacherId);
                      const workload = getTeacherWorkload(duty.teacherId);
                      const kbmJp = workload?.kbmJp || 0;
                      const totalJp = workload?.totalJp || 0;
                      const meetsStandard = workload?.meetsStandard || false;

                      return (
                        <tr key={duty.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-3 px-3.5 text-center text-slate-400 font-mono text-[11px]">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3.5">
                            <div className="flex items-center space-x-2.5">
                              <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[10px] border border-slate-200">
                                {teacher?.code || '-'}
                              </span>
                              <div>
                                <div className="font-bold text-slate-800 text-xs">
                                  {teacher?.name || 'Guru tidak terdaftar'}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono">
                                  NIP: {teacher?.nip || '-'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3.5">
                            <div className="font-bold text-slate-900 text-xs flex items-center space-x-2">
                              <span>{duty.dutyName}</span>
                            </div>
                            <div className="flex items-center space-x-2 mt-1">
                              {categoryBadge(duty.category)}
                              {duty.notes && (
                                <span className="text-[10px] text-slate-400 truncate max-w-xs" title={duty.notes}>
                                  • {duty.notes}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3.5 text-center">
                            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 font-black text-xs">
                              {duty.equivalentJp} JP
                            </span>
                          </td>
                          <td className="py-3 px-3.5">
                            <div className="text-[11px] font-mono text-slate-700">
                              {duty.skNumber || '-'}
                            </div>
                            {duty.skDate && (
                              <div className="text-[10px] text-slate-400">
                                TMT: {duty.skDate}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3.5 text-center">
                            <div className="text-xs">
                              <span className="text-slate-500">{kbmJp} KBM</span>
                              <span className="text-slate-400 mx-1">+</span>
                              <span className="text-teal-700 font-bold">{workload?.additionalJp || 0} Tugas</span>
                            </div>
                          </td>
                          <td className="py-3 px-3.5 text-center">
                            <div className="inline-flex flex-col items-center">
                              <span className="text-sm font-black text-slate-900">
                                {totalJp} JP
                              </span>
                              <span
                                className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[9px] font-bold mt-0.5 ${
                                  meetsStandard
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {meetsStandard ? 'Memenuhi' : '< 24 JP'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center space-x-1">
                              <button
                                onClick={() => openEditModal(duty)}
                                className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                                title="Edit Tugas Tambahan"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteDuty(duty)}
                                className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                                title="Hapus Tugas Tambahan"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REKAPITULASI BEBAN KESELURUHAN GURU */}
      {activeSubTab === 'WORKLOAD_MATRIX' && (
        <div className="space-y-4">
          {/* Info Card */}
          <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900 flex items-start space-x-3">
            <Sparkles className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-emerald-950 text-sm">
                Sinkronisasi Beban Mengajar (KBM) dan Tugas Tambahan
              </h4>
              <p className="mt-1 text-emerald-800 leading-relaxed">
                Tabel di bawah menyatukan seluruh jam tatap muka KBM (berdasarkan SK Beban Mengajar & Jadwal) dengan jam ekuivalensi tugas tambahan yang diemban guru. Guru berstatus <strong>Memenuhi Standar</strong> jika total beban keseluruhan mencapai minimal <strong>24 JP per minggu</strong> (rentang aman: 24 - 40 JP).
              </p>
            </div>
          </div>

          {/* Search bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative min-w-[260px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                placeholder="Cari nama guru, NIP, atau kode..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
              />
            </div>

            <div className="flex items-center space-x-3 text-xs text-slate-500">
              <span className="flex items-center space-x-1.5 font-bold text-emerald-700">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>{teachersMeetingTotalStandard} Guru Memenuhi (&ge;24 JP)</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1.5 font-bold text-amber-700">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                <span>{teachersUnderTotalLoad} Guru Kurang Beban</span>
              </span>
            </div>
          </div>

          {/* Full Matrix Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3.5 w-14 text-center">Kode</th>
                    <th className="py-3 px-3.5">Nama Lengkap & NIP Guru</th>
                    <th className="py-3 px-3.5 text-center">Jam KBM (Ajar)</th>
                    <th className="py-3 px-3.5">Daftar Tugas Tambahan yang Diemban</th>
                    <th className="py-3 px-3.5 text-center">Ekivalensi Tugas</th>
                    <th className="py-3 px-3.5 text-center bg-slate-100/50">Total Beban</th>
                    <th className="py-3 px-3.5 text-center">Status Kelayakan 24 JP</th>
                    <th className="py-3 px-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredWorkloads.map(w => {
                    const hasDuties = w.duties.length > 0;
                    return (
                      <tr key={w.teacher.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-3.5 text-center">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 text-emerald-900 font-bold border border-emerald-200 text-xs">
                            {w.teacher.code}
                          </span>
                        </td>
                        <td className="py-3 px-3.5">
                          <div className="font-bold text-slate-900 text-xs">
                            {w.teacher.name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            NIP: {w.teacher.nip || '-'}
                          </div>
                        </td>
                        <td className="py-3 px-3.5 text-center">
                          <span className="font-bold text-slate-800 text-xs">
                            {w.kbmJp}
                          </span>
                          <span className="text-[10px] text-slate-400 ml-1">JP</span>
                        </td>
                        <td className="py-3 px-3.5">
                          {hasDuties ? (
                            <div className="flex flex-wrap gap-1.5 max-w-md">
                              {w.duties.map(d => (
                                <span
                                  key={d.id}
                                  className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] border border-slate-200 font-semibold"
                                  title={`${d.dutyName} (${d.equivalentJp} JP) - ${d.notes || ''}`}
                                >
                                  <span>{d.dutyName}</span>
                                  <span className="text-teal-700 font-bold">({d.equivalentJp} JP)</span>
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">
                              Tidak ada tugas tambahan
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3.5 text-center">
                          {w.additionalJp > 0 ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 font-bold text-xs">
                              +{w.additionalJp} JP
                            </span>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>
                        <td className="py-3 px-3.5 text-center bg-slate-50/50 font-black text-sm text-slate-900">
                          {w.totalJp} JP
                        </td>
                        <td className="py-3 px-3.5 text-center">
                          <span
                            className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              w.isOverloaded
                                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                : w.meetsStandard
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {w.meetsStandard ? (
                              <>
                                <CheckCircle className="w-3 h-3 text-emerald-600" />
                                <span>Memenuhi ({w.totalJp} JP)</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="w-3 h-3 text-amber-600" />
                                <span>Kurang ({w.totalJp} / 24 JP)</span>
                              </>
                            )}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 text-right whitespace-nowrap">
                          <button
                            onClick={() => openCreateModal(w.teacher.id)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 rounded-lg text-[11px] font-bold transition"
                            title="Tambah tugas tambahan untuk guru ini"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Tugas</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REGULASI & JUKNIS PERMENDIKDASMEN NO. 11 TAHUN 2025 */}
      {activeSubTab === 'REGULATION_INFO' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 block">
                Regulasi Resmi Terbaru Tahun 2025 • Kementerian Pendidikan Dasar dan Menengah RI
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Standar Beban Kerja Guru & Ekivalensi Tugas Tambahan (Permendikdasmen No. 11 Tahun 2025)
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Berdasarkan <strong>Peraturan Menteri Pendidikan Dasar dan Menengah Republik Indonesia Nomor 11 Tahun 2025</strong> tentang Pemenuhan Beban Kerja Guru. Regulasi ini secara resmi <strong>mencabut dan menggantikan</strong> Permendikbud No. 15 Tahun 2018 serta Permendikbudristek No. 25 Tahun 2024.
              </p>
            </div>

            {/* 3 Pilar Regulasi 2025 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-2xl border border-teal-200 bg-teal-50/40 space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-lg bg-teal-600 text-white font-black text-xs flex items-center justify-center">1</span>
                  <h4 className="font-bold text-teal-950 text-xs">Durasi 37 Jam 30 Menit / Minggu</h4>
                </div>
                <p className="text-[11px] text-teal-900 leading-relaxed">
                  Beban kerja guru ditetapkan secara utuh <strong>37 jam 30 menit (37,5 jam) per minggu</strong> (tidak termasuk jam istirahat), mencakup seluruh aktivitas profesional di satuan pendidikan.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center">2</span>
                  <h4 className="font-bold text-indigo-950 text-xs">5 Kegiatan Pokok Guru</h4>
                </div>
                <p className="text-[11px] text-indigo-900 leading-relaxed">
                  (1) Merencanakan, (2) Melaksanakan pembelajaran tatap muka (24-40 JP), (3) Menilai hasil, (4) Membimbing murid (termasuk <strong>Guru Wali</strong>), dan (5) Melaksanakan tugas tambahan.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center">3</span>
                  <h4 className="font-bold text-emerald-950 text-xs">Hak Sertifikasi & Validasi Dapodik</h4>
                </div>
                <p className="text-[11px] text-emerald-900 leading-relaxed">
                  Tugas tambahan diakui secara terstruktur dalam satuan JP agar guru yang kekurangan rombel tetap memenuhi batas &ge;24 JP untuk pencairan Tunjangan Profesi Guru (TPG) di Info GTK 2025.
                </p>
              </div>
            </div>

            {/* Presets Grid */}
            <div>
              <h4 className="font-bold text-slate-800 text-xs mb-3 flex items-center space-x-2">
                <Award className="w-4 h-4 text-teal-600" />
                <span>Tabel Rincian Ekuivalensi Tugas Tambahan (Permendikdasmen No. 11/2025):</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {ADDITIONAL_DUTY_PRESETS.map((preset, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-teal-300 transition space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs">{preset.name}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-teal-100 text-teal-800 border border-teal-200">
                        {preset.defaultJp} JP
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {categoryBadge(preset.category)}
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      {preset.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Catatan Hukum & Legalitas */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-2">
              <h4 className="font-bold text-amber-950 flex items-center space-x-1.5">
                <Info className="w-4 h-4 text-amber-600" />
                <span>Ketentuan Pelaksanaan & Validasi Penugasan (Permendikdasmen 11/2025):</span>
              </h4>
              <ul className="list-disc list-inside space-y-1 text-amber-800 leading-relaxed text-[11px]">
                <li>Guru mata pelajaran wajib memenuhi tatap muka KBM minimal <strong>24 JP</strong> dan maksimal 40 JP per minggu, atau diekuivalensikan dengan tugas tambahan yang sah.</li>
                <li>Guru Bimbingan dan Konseling (BK) diwajibkan mengampu layanan bimbingan minimal <strong>5 rombongan belajar (rombel)</strong> per tahun ajaran.</li>
                <li>Nomenklatur baru <strong>Guru Wali (2 JP)</strong> mendampingi perkembangan personal murid secara holistik sejak awal masuk hingga kelulusan.</li>
                <li>Setiap penugasan tugas tambahan wajib ditetapkan melalui <strong>Surat Keputusan (SK) Kepala Satuan Pendidikan</strong> dan tersinkronisasi pada Dapodik sekolah untuk validasi Info GTK.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FORMAT LAMPIRAN SK SIAP CETAK */}
      {activeSubTab === 'PRINT_SK' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-xs print:hidden">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">
                Format Cetak Lampiran SK Tugas Tambahan & Beban Kerja Guru (Permendikdasmen 11/2025)
              </h3>
              <p className="text-xs text-slate-500">
                Format resmi sesuai standar dinas pendidikan lengkap dengan kop sekolah, konsiderans regulasi 2025, dan lembar pengesahan.
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF (Ctrl + P)</span>
            </button>
          </div>

          {/* Official Document Sheet */}
          <div className="bg-white border border-slate-300 p-8 max-w-4xl mx-auto shadow-sm text-slate-900 font-sans print:border-none print:shadow-none print:p-0 print:w-full">
            {/* Kop Surat */}
            <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
              <h2 className="text-xs font-semibold tracking-wider uppercase text-slate-600">
                PEMERINTAH PROVINSI SULAWESI TENGGARA
              </h2>
              <h2 className="text-xs font-semibold tracking-wider uppercase text-slate-600">
                DINAS PENDIDIKAN DAN KEBUDAYAAN
              </h2>
              <h1 className="text-base font-black tracking-wide uppercase text-slate-900 mt-1">
                {schoolInfo.name}
              </h1>
              <p className="text-[11px] text-slate-600 mt-0.5">{schoolInfo.address}</p>
            </div>

            {/* Title SK */}
            <div className="text-center mb-6 space-y-1">
              <h3 className="font-bold text-xs uppercase underline tracking-wide">
                LAMPIRAN SURAT KEPUTUSAN KEPALA {schoolInfo.name.toUpperCase()}
              </h3>
              <p className="text-[11px] text-slate-700 font-mono">
                NOMOR: 800/011/SMAN1-LSL/{schoolInfo.academicYear.split('/')[0]}
              </p>
              <p className="text-[11px] font-bold text-slate-800 uppercase mt-1">
                TENTANG PEMBAGIAN TUGAS TAMBAHAN DAN BEBAN KERJA GURU BERDASARKAN PERMENDIKDASMEN NO. 11 TAHUN 2025
              </p>
              <p className="text-[10px] text-slate-600">
                SEMESTER {schoolInfo.semester.toUpperCase()} TAHUN PELAJARAN {schoolInfo.academicYear} • STANDAR BEBAN KERJA 37 JAM 30 MENIT/MINGGU
              </p>
            </div>

            {/* Official Table */}
            <table className="w-full text-center border-collapse text-[10px] sm:text-[11px] border border-black mb-8">
              <thead>
                <tr className="bg-slate-100 font-black uppercase border-b border-black">
                  <th className="border border-black py-2 px-1 w-10">No</th>
                  <th className="border border-black py-2 px-2 text-left">Nama Guru & NIP</th>
                  <th className="border border-black py-2 px-2 text-left">Tugas Tambahan</th>
                  <th className="border border-black py-2 px-1 w-16">Ekuiv. JP</th>
                  <th className="border border-black py-2 px-1 w-16">KBM JP</th>
                  <th className="border border-black py-2 px-1 w-16">Total JP</th>
                  <th className="border border-black py-2 px-2 text-left">Dasar SK / Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {additionalDuties.map((d, idx) => {
                  const teacher = teacherMap.get(d.teacherId);
                  const wl = getTeacherWorkload(d.teacherId);
                  return (
                    <tr key={d.id} className="border-b border-black">
                      <td className="border border-black py-1.5 px-1">{idx + 1}</td>
                      <td className="border border-black py-1.5 px-2 text-left">
                        <div className="font-bold text-slate-900">{teacher?.name}</div>
                        <div className="text-[9px] text-slate-600 font-mono">NIP. {teacher?.nip || '-'}</div>
                      </td>
                      <td className="border border-black py-1.5 px-2 text-left font-semibold">
                        {d.dutyName}
                      </td>
                      <td className="border border-black py-1.5 px-1 font-bold">{d.equivalentJp}</td>
                      <td className="border border-black py-1.5 px-1">{wl?.kbmJp || 0}</td>
                      <td className="border border-black py-1.5 px-1 font-black">{wl?.totalJp || 0}</td>
                      <td className="border border-black py-1.5 px-2 text-left text-[9px]">
                        {d.notes || d.skNumber || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Signatures */}
            <div className="grid grid-cols-2 text-center text-xs pt-4 break-inside-avoid">
              <div className="space-y-1">
                <p className="text-slate-500">Mengetahui,</p>
                <p className="font-bold text-slate-800">Wakasek Bidang Kurikulum</p>
                <div className="h-16" />
                <p className="font-bold text-slate-900 underline uppercase">{schoolInfo.vicePrincipalName}</p>
                <p className="text-[10px] text-slate-600 font-mono">NIP. {schoolInfo.vicePrincipalNip}</p>
              </div>

              <div className="space-y-1">
                <p className="text-slate-600">{schoolInfo.city}, {schoolInfo.signDate}</p>
                <p className="font-bold text-slate-800">Kepala {schoolInfo.name}</p>
                <div className="h-16" />
                <p className="font-bold text-slate-900 underline uppercase">{schoolInfo.principalName}</p>
                <p className="text-[10px] text-slate-600 font-mono">NIP. {schoolInfo.principalNip}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT TUGAS TAMBAHAN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-teal-50 text-teal-700 rounded-xl">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {editingDutyId ? 'Ubah Tugas Tambahan' : 'Tambah Tugas Tambahan Guru'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Menghitung ekuivalensi JP untuk pemenuhan beban kerja 24 JP.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4 text-xs">
              {/* Guru Selection */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Pilih Guru Penerima Tugas <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedTeacherId}
                  onChange={e => setSelectedTeacherId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  required
                >
                  {teachers.map(t => {
                    const wl = getTeacherWorkload(t.id);
                    return (
                      <option key={t.id} value={t.id}>
                        [{t.code}] {t.name} • KBM: {wl?.kbmJp || 0} JP • Tugas: {wl?.additionalJp || 0} JP (Total: {wl?.totalJp || 0} JP)
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Quick Preset Badges */}
              <div>
                <label className="block text-slate-500 font-bold mb-1 text-[11px]">
                  Pilih Cepat dari Preset Standar Permendikdasmen No. 11/2025:
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1.5 bg-slate-50 rounded-xl border border-slate-200">
                  {ADDITIONAL_DUTY_PRESETS.map((p, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => handleApplyPreset(p)}
                      className="px-2 py-1 rounded-lg bg-white hover:bg-teal-50 hover:text-teal-900 border border-slate-200 text-slate-700 text-[10px] font-semibold transition"
                    >
                      {p.name} ({p.defaultJp} JP)
                    </button>
                  ))}
                </div>
              </div>

              {/* Duty Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Nama Tugas Tambahan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="misal: Wakasek Kurikulum, Wali Kelas X.A"
                    value={dutyName}
                    onChange={e => setDutyName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Kategori Tugas
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as AdditionalDutyCategory)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  >
                    <option value="struktural">Struktural / Pimpinan (12 JP)</option>
                    <option value="wali_kelas">Wali Kelas (2 JP)</option>
                    <option value="pembina_ekskul">Pembina OSIS & Ekskul (2 JP)</option>
                    <option value="tim_khusus">Tim Khusus / Satgas / Piket (1-2 JP)</option>
                    <option value="bimbingan_konseling">Bimbingan Konseling (12 JP)</option>
                    <option value="lainnya">Lainnya (Kustom)</option>
                  </select>
                </div>
              </div>

              {/* Equivalent JP & SK Number */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Jam Ekivalensi (JP) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    value={equivalentJp}
                    onChange={e => setEquivalentJp(parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-bold focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-center"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-bold mb-1">
                    Nomor SK Penugasan
                  </label>
                  <input
                    type="text"
                    placeholder="misal: 800/011/SMAN1-LSL/2026"
                    value={skNumber}
                    onChange={e => setSkNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-mono text-[11px] focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              {/* SK Date & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Tanggal SK / TMT
                  </label>
                  <input
                    type="text"
                    placeholder="misal: 13 Juli 2026"
                    value={skDate}
                    onChange={e => setSkDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-bold mb-1">
                    Rincian Tugas / Keterangan
                  </label>
                  <input
                    type="text"
                    placeholder="misal: Pengelolaan KBM dan Jadwal Bebas Bentrok"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              {/* Live Simulation Card */}
              {modalSelectedTeacherWorkload && (
                <div className="p-3.5 rounded-2xl border border-teal-200 bg-teal-50/50 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-teal-950">
                    <span>Simulasi Beban Kerja Guru Ini:</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        simulatedTotalJp >= 24
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {simulatedTotalJp >= 24 ? '✓ Memenuhi Standar' : '! Belum 24 JP'}
                    </span>
                  </div>
                  <div className="text-[11px] text-teal-900 font-medium">
                    KBM Saat Ini: <strong>{modalSelectedTeacherWorkload.kbmJp} JP</strong> + Tambahan Ini: <strong>{equivalentJp} JP</strong> = Total Beban: <strong className="text-teal-700 text-xs">{simulatedTotalJp} JP / minggu</strong>.
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition shadow-xs"
                >
                  {editingDutyId ? 'Simpan Perubahan' : 'Tambahkan Tugas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
