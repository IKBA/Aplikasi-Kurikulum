import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { TeacherAssignment, getSubjectJpForGrade } from '../types';
import {
  ClipboardList,
  Award,
  CheckCircle,
  AlertCircle,
  FileSpreadsheet,
  Plus,
  Search,
  ArrowRight,
  Trash2,
  Edit2,
  BookOpen,
  GraduationCap,
  Sparkles,
  RotateCcw,
  Check,
  Calendar,
  Briefcase,
  AlertTriangle,
  X
} from 'lucide-react';
import { exportTeacherWorkloadToExcel } from '../utils/excelExport';

export const AssignmentsView: React.FC = () => {
  const {
    schoolInfo,
    teachers,
    subjects,
    classes,
    schedule,
    assignments,
    additionalDuties,
    addAssignmentsBatch,
    updateAssignmentJp,
    deleteAssignment,
    deleteTeacherAllAssignments,
    clearAllAssignments,
    reloadDefaultAssignments,
    resolveDuplicateAssignment,
    setActiveTab
  } = useApp();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'MET' | 'UNDER' | 'ZERO' | 'INCOMPLETE' | 'DONE'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Modal Form State
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [useAutoGradeJp, setUseAutoGradeJp] = useState<boolean>(true);
  const [jpPerClass, setJpPerClass] = useState<number>(3);
  const [replaceExistingTeacher, setReplaceExistingTeacher] = useState<boolean>(true);

  // Edit Single Assignment JP Modal State
  const [editingAsg, setEditingAsg] = useState<{ id: string; currentJp: number; label: string } | null>(null);

  // Duplicate Assignment Resolution Modal State
  const [resolvingDuplicate, setResolvingDuplicate] = useState<{
    classId: string;
    subjectId: string;
    assignments: TeacherAssignment[];
  } | null>(null);
  const [duplicateTargetTeacherId, setDuplicateTargetTeacherId] = useState<string>('');
  const [duplicateResolutionMode, setDuplicateResolutionMode] = useState<'single' | 'split'>('single');
  const [splitJps, setSplitJps] = useState<Record<string, number>>({});

  const subjectMap = useMemo(() => new Map(subjects.map(s => [s.id, s])), [subjects]);
  const classMap = useMemo(() => new Map(classes.map(c => [c.id, c])), [classes]);
  const teacherMap = useMemo(() => new Map(teachers.map(t => [t.id, t])), [teachers]);

  // Selected subject object
  const selectedSubject = subjectMap.get(selectedSubjectId);

  // When subject changes in modal, auto-update default JP
  const handleSubjectChange = (subjId: string) => {
    setSelectedSubjectId(subjId);
    const subj = subjectMap.get(subjId);
    if (subj) {
      setJpPerClass(subj.defaultJp);
    }
  };

  // Breakdown of selected classes with their grade-specific JP
  const selectedClassesBreakdown = useMemo(() => {
    if (!selectedSubject) return [];
    return selectedClassIds.map(classId => {
      const cls = classMap.get(classId);
      const jp = useAutoGradeJp && cls
        ? getSubjectJpForGrade(selectedSubject, cls.grade)
        : jpPerClass;
      return { classId, className: cls?.name, grade: cls?.grade, jp };
    });
  }, [selectedClassIds, selectedSubject, useAutoGradeJp, jpPerClass, classMap]);

  // Deteksi kelas yang sudah memiliki guru lain untuk mata pelajaran yang dipilih
  const classesWithExistingTeacher = useMemo(() => {
    if (!selectedSubjectId || selectedClassIds.length === 0) return [];
    return selectedClassIds
      .map(cid => {
        const existing = assignments.filter(
          a => a.classId === cid && a.subjectId === selectedSubjectId && a.teacherId !== selectedTeacherId
        );
        if (existing.length === 0) return null;
        const cls = classMap.get(cid);
        const teachersExisting = existing.map(a => teacherMap.get(a.teacherId)?.name).filter(Boolean);
        return {
          classId: cid,
          className: cls?.name,
          teachersExisting,
          existingTotalJp: existing.reduce((s, a) => s + a.totalJp, 0)
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [selectedSubjectId, selectedClassIds, selectedTeacherId, assignments, classMap, teacherMap]);

  // Deteksi seluruh duplikasi guru per mapel di setiap rombel kelas di sekolah
  const duplicateSubjectAssignmentsAll = useMemo(() => {
    const byClassSubj = new Map<string, TeacherAssignment[]>();
    assignments.forEach(a => {
      const key = `${a.classId}__${a.subjectId}`;
      const list = byClassSubj.get(key) || [];
      list.push(a);
      byClassSubj.set(key, list);
    });

    const duplicates: { classId: string; subjectId: string; assignments: TeacherAssignment[] }[] = [];
    byClassSubj.forEach((asgs, key) => {
      if (asgs.length > 1) {
        const [classId, subjectId] = key.split('__');
        duplicates.push({ classId, subjectId, assignments: asgs });
      }
    });
    return duplicates;
  }, [assignments]);

  const modalProjectedTotalJp = useMemo(() => {
    return selectedClassesBreakdown.reduce((sum, item) => sum + item.jp, 0);
  }, [selectedClassesBreakdown]);

  // Group assignments by teacher
  const teacherWorkloadCards = useMemo(() => {
    return teachers.map(teacher => {
      const teacherAsgs = assignments.filter(a => a.teacherId === teacher.id);
      const kbmJp = teacherAsgs.reduce((sum, a) => sum + (a.totalJp || 0), 0);

      // Group by subjectId for this teacher (enables multi-subject view)
      const subjectGroups = new Map<string, { subjectId: string; assignments: TeacherAssignment[] }>();
      teacherAsgs.forEach(asg => {
        const group = subjectGroups.get(asg.subjectId) || { subjectId: asg.subjectId, assignments: [] };
        group.assignments.push(asg);
        subjectGroups.set(asg.subjectId, group);
      });

      // Count scheduled JP currently in table
      const scheduledJp = schedule.filter(s => s.teacherId === teacher.id && !s.isSpecial).length;

      // Tugas Tambahan Guru
      const duties = (additionalDuties || []).filter(d => d.teacherId === teacher.id);
      const additionalJp = duties.reduce((sum, d) => sum + (d.equivalentJp || 0), 0);
      const totalJp = kbmJp + additionalJp;

      return {
        teacher,
        kbmJp,
        additionalJp,
        duties,
        totalJp,
        scheduledJp,
        meetsStandard: totalJp >= 24,
        isZero: totalJp === 0,
        subjectsCount: subjectGroups.size,
        subjectGroups: Array.from(subjectGroups.values())
      };
    });
  }, [teachers, assignments, schedule, additionalDuties]);

  // Overall Statistics
  const totalDistributedJp = useMemo(() => {
    return assignments.reduce((sum, a) => sum + a.totalJp, 0);
  }, [assignments]);

  const totalAdditionalJp = useMemo(() => {
    return (additionalDuties || []).reduce((sum, d) => sum + (d.equivalentJp || 0), 0);
  }, [additionalDuties]);

  const totalScheduledKbmJp = useMemo(() => {
    return schedule.filter(s => s.teacherId && s.subjectId && !s.isSpecial).length;
  }, [schedule]);

  const teachersMeetingStandard = teacherWorkloadCards.filter(w => w.meetsStandard).length;
  const teachersUnderLoad = teacherWorkloadCards.filter(w => !w.meetsStandard && !w.isZero).length;
  const teachersZero = teacherWorkloadCards.filter(w => w.isZero).length;
  const teachersDone = teacherWorkloadCards.filter(w => w.kbmJp > 0 && w.scheduledJp === w.kbmJp).length;
  const teachersIncomplete = teacherWorkloadCards.filter(w => w.kbmJp > 0 && w.scheduledJp < w.kbmJp).length;

  const filteredTeachers = teacherWorkloadCards.filter(card => {
    const matchesSearch =
      card.teacher.name.toLowerCase().includes(search.toLowerCase()) ||
      card.teacher.code.toString().includes(search) ||
      (card.teacher.nip && card.teacher.nip.includes(search));

    if (!matchesSearch) return false;
    if (filterStatus === 'MET') return card.meetsStandard;
    if (filterStatus === 'UNDER') return !card.meetsStandard && !card.isZero;
    if (filterStatus === 'ZERO') return card.isZero;
    if (filterStatus === 'INCOMPLETE') return card.kbmJp > 0 && card.scheduledJp < card.kbmJp;
    if (filterStatus === 'DONE') return card.kbmJp > 0 && card.scheduledJp === card.kbmJp;
    return true;
  });

  const openCreateModal = (preselectTeacherId?: string) => {
    setSelectedTeacherId(preselectTeacherId || teachers[0]?.id || '');
    const firstSubj = subjects[0];
    setSelectedSubjectId(firstSubj?.id || '');
    setJpPerClass(firstSubj?.defaultJp || 3);
    setSelectedClassIds([]);
    setIsModalOpen(true);
  };

  const handleSelectGradeClasses = (grade: 'X' | 'XI' | 'XII') => {
    const gradeClassIds = classes.filter(c => c.grade === grade).map(c => c.id);
    setSelectedClassIds(prev => Array.from(new Set([...prev, ...gradeClassIds])));
  };

  const handleToggleClass = (classId: string) => {
    setSelectedClassIds(prev =>
      prev.includes(classId) ? prev.filter(id => id !== classId) : [...prev, classId]
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherId || !selectedSubjectId || selectedClassIds.length === 0) {
      alert('Silakan pilih guru, mata pelajaran, dan minimal satu kelas.');
      return;
    }

    addAssignmentsBatch(
      selectedTeacherId,
      selectedSubjectId,
      selectedClassIds,
      useAutoGradeJp ? undefined : jpPerClass,
      replaceExistingTeacher
    );
    setIsModalOpen(false);
  };

  const handleExport = () => {
    exportTeacherWorkloadToExcel(schoolInfo, teachers, subjects, classes, schedule, assignments, additionalDuties);
  };

  return (
    <div className="space-y-6">
      {/* Step Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-700/60 border border-emerald-500/30 text-xs font-semibold text-emerald-200">
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Langkah 1: Penyusunan Beban Mengajar Guru</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            SK Pembagian Tugas Mengajar & Beban Kerja Guru
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            Tentukan guru yang mengampu satu atau lebih mata pelajaran di berbagai rombel kelas, beserta alokasi JP per minggu. Setelah selesai, Anda dapat langsung beralih ke Jadwal Master untuk menempatkan jamnya!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => openCreateModal()}
            className="inline-flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-lg shadow-emerald-950/20"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tambah Penugasan</span>
          </button>

          <button
            onClick={() => setActiveTab('jadwal-master')}
            className="inline-flex items-center space-x-2 bg-white hover:bg-slate-100 text-slate-900 font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-sm"
          >
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>Lanjut ke Jadwal Master</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Summary KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Jam Beban Ajar
              </span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                  totalScheduledKbmJp >= totalDistributedJp && totalDistributedJp > 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {totalDistributedJp > 0 ? Math.round((totalScheduledKbmJp / totalDistributedJp) * 100) : 0}% Terjadwal
              </span>
            </div>
            <span className="text-2xl font-extrabold text-slate-800 mt-1 block">
              {totalDistributedJp} <span className="text-xs font-normal text-slate-500">JP KBM</span>
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] mt-1 border-t border-slate-100 pt-1">
            <span className="text-teal-700 font-semibold">+{totalAdditionalJp} JP Tugas</span>
            <span className="text-slate-500 font-semibold">
              Matriks: <strong className="text-slate-800">{totalScheduledKbmJp}</strong>/{totalDistributedJp} JP
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-sm">
          <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
            Layak Sertifikasi (&ge;24 JP)
          </span>
          <span className="text-2xl font-extrabold text-emerald-700 mt-1 block">
            {teachersMeetingStandard} <span className="text-xs font-normal text-emerald-600">Guru</span>
          </span>
          <span className="text-[11px] text-emerald-600">Beban KBM + Tugas Tambahan</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 shadow-sm">
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">
            Kurang Jam (&lt;24 JP)
          </span>
          <span className="text-2xl font-extrabold text-amber-700 mt-1 block">
            {teachersUnderLoad} <span className="text-xs font-normal text-amber-600">Guru</span>
          </span>
          <span className="text-[11px] text-amber-600">Perlu tambahan jam/tugas</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Tugas Tambahan Terdaftar
            </span>
            <span className="text-2xl font-extrabold text-teal-800 mt-1 block">
              {additionalDuties.length} <span className="text-xs font-normal text-slate-500">Tugas</span>
            </span>
          </div>
          <button
            onClick={() => setActiveTab('tugas-tambahan')}
            className="text-[11px] text-teal-700 font-bold hover:underline block text-left mt-1"
          >
            Kelola di Menu Tugas Tambahan &rarr;
          </button>
        </div>
      </div>

      {/* Peringatan & Penyelesaian Duplikasi Penugasan Guru per Mapel di Sekolah */}
      {duplicateSubjectAssignmentsAll.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs text-amber-950 space-y-2 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-sm text-amber-900">
                  Terdeteksi {duplicateSubjectAssignmentsAll.length} Penugasan Guru Ganda (Mapel Sama di Kelas yang Sama)
                </h4>
                <p className="text-amber-800 text-[11px] mt-0.5">
                  Terdapat kelas dengan lebih dari 1 guru untuk mata pelajaran yang sama (misalnya Bahasa Inggris di Kelas XII.B). Hal ini menyebabkan munculnya 2 kuas mapel di Jadwal Master dan peringatan kelebihan jam jika tidak dibagi porsinya.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {duplicateSubjectAssignmentsAll.map(dup => {
              const cls = classMap.get(dup.classId);
              const subj = subjectMap.get(dup.subjectId);
              const totalJp = dup.assignments.reduce((s, a) => s + a.totalJp, 0);

              return (
                <div
                  key={`${dup.classId}-${dup.subjectId}`}
                  className="bg-white p-2.5 rounded-xl border border-amber-200 flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div>
                    <span className="font-extrabold text-slate-800 text-xs">
                      Kelas {cls?.name} • {subj?.name} ({subj?.code})
                    </span>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {dup.assignments.map(a => `${teacherMap.get(a.teacherId)?.name} (${a.totalJp} JP)`).join(' & ')}
                      <span className="font-bold text-amber-800 ml-1">Total: {totalJp} JP</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setResolvingDuplicate(dup);
                      setDuplicateTargetTeacherId(dup.assignments[0]?.teacherId || '');
                      const initSplit: Record<string, number> = {};
                      dup.assignments.forEach(a => { initSplit[a.teacherId] = a.totalJp; });
                      setSplitJps(initSplit);
                      setDuplicateResolutionMode('single');
                    }}
                    className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs transition shadow-xs flex-shrink-0"
                  >
                    Selesaikan / Pilih Guru Tunggal
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter and Actions Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari guru atau NIP..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold overflow-x-auto">
            {[
              { id: 'ALL', label: `Semua (${teacherWorkloadCards.length})` },
              { id: 'MET', label: `Layak \u226524 JP (${teachersMeetingStandard})` },
              { id: 'UNDER', label: `Kurang <24 JP (${teachersUnderLoad})` },
              { id: 'INCOMPLETE', label: `Jadwal Belum Lengkap (${teachersIncomplete})` },
              { id: 'DONE', label: `Jadwal Pas (${teachersDone})` },
              { id: 'ZERO', label: `0 JP (${teachersZero})` },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id as any)}
                className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                  filterStatus === tab.id
                    ? 'bg-white text-emerald-800 font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExport}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Ekspor SK (Excel)</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm('Muat ulang pembagian tugas standar SMAN 1 Lasolo 2026/2027?')) {
                reloadDefaultAssignments();
              }
            }}
            className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-xl transition"
            title="Muat Ulang Beban Standar SMAN 1 Lasolo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              if (window.confirm('Kosongkan semua penugasan mengajar untuk mulai menginput dari awal?')) {
                clearAllAssignments();
              }
            }}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
            title="Kosongkan Semua Beban Mengajar"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Teachers Workload Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTeachers.map(card => {
          const { teacher, kbmJp, additionalJp, duties, totalJp, scheduledJp, meetsStandard, isZero, subjectGroups } = card;

          return (
            <div
              key={teacher.id}
              className={`bg-white rounded-2xl border shadow-sm transition hover:shadow-md flex flex-col justify-between overflow-hidden ${
                meetsStandard
                  ? 'border-emerald-200/90'
                  : isZero
                  ? 'border-slate-200 opacity-70'
                  : 'border-amber-200'
              }`}
            >
              {/* Card Header */}
              <div className="p-4 bg-slate-50/70 border-b border-slate-100 flex items-start justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <span className="w-8 h-8 rounded-xl bg-slate-800 text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                    {teacher.code}
                  </span>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-800 leading-tight">
                      {teacher.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {teacher.nip ? `NIP. ${teacher.nip}` : 'Non-NIP / Guru'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="flex items-baseline justify-end space-x-1">
                    <span className="text-xl font-black text-slate-800">{totalJp}</span>
                    <span className="text-[11px] text-slate-500 font-semibold">JP Total</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block -mt-0.5 mb-1">
                    {kbmJp} KBM {additionalJp > 0 ? `+ ${additionalJp} Tugas` : ''}
                  </span>
                  <span
                    className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      meetsStandard
                        ? 'bg-emerald-100 text-emerald-800'
                        : isZero
                        ? 'bg-slate-200 text-slate-600'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {meetsStandard ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Layak (&ge;24 JP)</span>
                      </>
                    ) : isZero ? (
                      <span>0 JP (Belum ada)</span>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3 text-amber-600" />
                        <span>Kurang {24 - totalJp} JP</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Status Alokasi di Jadwal KBM (Sinkronisasi dengan Matriks Pelajaran) */}
              <div className="px-4 py-2 bg-slate-100/70 border-b border-slate-200/70 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  <span className="text-slate-600 font-semibold text-[11px]">Di Jadwal Pelajaran:</span>
                  {kbmJp === 0 ? (
                    <span className="text-slate-400 text-[10px] italic">Belum ada beban mengajar</span>
                  ) : scheduledJp === kbmJp ? (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <Check className="w-2.5 h-2.5 text-emerald-600" />
                      <span>Pas 100% ({scheduledJp}/{kbmJp} JP Terjadwal)</span>
                    </span>
                  ) : scheduledJp < kbmJp ? (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                      <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                      <span>Belum Lengkap ({scheduledJp}/{kbmJp} JP • Sisa {kbmJp - scheduledJp} JP)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                      <AlertCircle className="w-2.5 h-2.5 text-rose-600" />
                      <span>Kelebihan ({scheduledJp}/{kbmJp} JP • Lebih +{scheduledJp - kbmJp} JP)</span>
                    </span>
                  )}
                </div>

                <button
                  onClick={() => setActiveTab('jadwal-master')}
                  className="text-[10px] text-emerald-700 hover:text-emerald-900 font-bold hover:underline flex items-center space-x-0.5 ml-2 flex-shrink-0"
                  title="Buka Jadwal Master untuk menata slot jam guru ini"
                >
                  <span>Atur di Jadwal</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Card Body: Multi-Subject & Class Assignments */}
              <div className="p-4 flex-1 space-y-3">
                {/* Tugas Tambahan Section */}
                {duties && duties.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-teal-50/70 border border-teal-200/80 space-y-1.5">
                    <div className="flex items-center justify-between text-teal-950 font-bold text-xs">
                      <span className="flex items-center space-x-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-teal-600" />
                        <span>Tugas Tambahan ({additionalJp} JP)</span>
                      </span>
                      <button
                        onClick={() => setActiveTab('tugas-tambahan')}
                        className="text-[10px] text-teal-700 hover:underline font-semibold"
                      >
                        Kelola
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {duties.map(d => (
                        <span
                          key={d.id}
                          className="px-2 py-0.5 rounded-lg bg-white border border-teal-200 text-[10px] font-semibold text-teal-900 shadow-2xs"
                        >
                          {d.dutyName} (+{d.equivalentJp} JP)
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {subjectGroups.length === 0 ? (
                  <div className="py-4 text-center text-slate-400 text-xs italic">
                    Belum ada mata pelajaran yang ditugaskan kepada guru ini.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {subjectGroups.map(grp => {
                      const subj = subjectMap.get(grp.subjectId);
                      const subTotalJp = grp.assignments.reduce((sum, a) => sum + a.totalJp, 0);

                      return (
                        <div
                          key={grp.subjectId}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <span
                                className="w-5 text-center font-bold text-white text-[10px] rounded py-0.2"
                                style={{ backgroundColor: subj?.color || '#10b981' }}
                              >
                                {subj?.code}
                              </span>
                              <span className="font-bold text-xs text-slate-800">
                                {subj?.name}
                              </span>
                            </div>
                            <span className="text-[11px] font-bold text-slate-600">
                              Subtotal: {subTotalJp} JP
                            </span>
                          </div>

                          {/* Class pills for this subject */}
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {grp.assignments.map(asg => {
                              const cls = classMap.get(asg.classId);
                              const placedInClass = schedule.filter(
                                s => s.classId === asg.classId && s.subjectId === asg.subjectId && s.teacherId === teacher.id && !s.isSpecial
                              ).length;
                              const isClassDone = placedInClass === asg.totalJp;
                              const isClassOver = placedInClass > asg.totalJp;

                              return (
                                <div
                                  key={asg.id}
                                  className={`inline-flex items-center space-x-1.5 px-2 py-1 rounded-lg border text-xs font-semibold shadow-2xs group ${
                                    isClassDone
                                      ? 'bg-emerald-50/60 border-emerald-200 text-slate-800'
                                      : isClassOver
                                      ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                                      : 'bg-white border-slate-200 text-slate-700'
                                  }`}
                                >
                                  <span>Kelas {cls?.name}</span>
                                  <button
                                    onClick={() =>
                                      setEditingAsg({
                                        id: asg.id,
                                        currentJp: asg.totalJp,
                                        label: `${teacher.name} • ${subj?.name} (${cls?.name})`
                                      })
                                    }
                                    className="bg-emerald-100/70 hover:bg-emerald-200 text-emerald-900 px-1.5 py-0.2 rounded font-bold text-[11px]"
                                    title="Ubah alokasi beban JP (SK)"
                                  >
                                    {asg.totalJp} JP
                                  </button>

                                  {/* Indikator alokasi ke jadwal kelas */}
                                  {isClassDone ? (
                                    <span
                                      className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-emerald-200 text-emerald-900"
                                      title={`Semua ${asg.totalJp} JP sudah ditempatkan di jadwal kelas ${cls?.name}`}
                                    >
                                      ✓ Terjadwal
                                    </span>
                                  ) : isClassOver ? (
                                    <span
                                      className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-rose-200 text-rose-900"
                                      title={`Terjadwal ${placedInClass} JP di kelas ${cls?.name} (Kelebihan ${placedInClass - asg.totalJp} JP dari SK)`}
                                    >
                                      +{placedInClass - asg.totalJp} Lebih
                                    </span>
                                  ) : (
                                    <span
                                      className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-200"
                                      title={`Baru ${placedInClass} dari ${asg.totalJp} JP ditempatkan di kelas ${cls?.name} (Sisa ${asg.totalJp - placedInClass} JP)`}
                                    >
                                      {placedInClass}/{asg.totalJp} JP
                                    </span>
                                  )}

                                  <button
                                    onClick={() => deleteAssignment(asg.id)}
                                    className="text-slate-400 hover:text-red-600 transition"
                                    title="Hapus penugasan kelas ini"
                                  >
                                    ✕
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Card Footer: Quick Actions */}
              <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-500 font-medium">
                  {subjectGroups.length} Mapel • {assignments.filter(a => a.teacherId === teacher.id).length} Kelas
                </span>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => openCreateModal(teacher.id)}
                    className="inline-flex items-center space-x-1 text-emerald-700 hover:text-emerald-800 font-bold hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Tambah Mapel/Kelas</span>
                  </button>

                  {subjectGroups.length > 0 && (
                    <button
                      onClick={() => {
                        if (window.confirm(`Hapus seluruh penugasan mengajar untuk ${teacher.name}?`)) {
                          deleteTeacherAllAssignments(teacher.id);
                        }
                      }}
                      className="text-slate-400 hover:text-red-600 p-1 rounded transition"
                      title="Hapus semua tugas guru ini"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add Assignment */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ClipboardList className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-sm">
                  Tambah Penugasan Mengajar Guru (SK)
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs">
              {/* Select Teacher */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  1. Pilih Guru Pengajar:
                </label>
                <select
                  required
                  value={selectedTeacherId}
                  onChange={e => setSelectedTeacherId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-slate-800"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.code}. {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Subject */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  2. Pilih Mata Pelajaran yang Diampu:
                </label>
                <select
                  required
                  value={selectedSubjectId}
                  onChange={e => handleSubjectChange(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-slate-800"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.code}. {s.name} ({s.defaultJp} JP Standar)
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  *Guru dapat mengajar lebih dari satu mata pelajaran. Anda dapat menambahkan tugas mapel lain setelah menyimpan.
                </p>
              </div>

              {/* Select Classes (Multi-select) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-700 font-bold">
                    3. Pilih Kelas yang Diajar ({selectedClassIds.length} dipilih):
                  </label>
                  <div className="space-x-1">
                    <button
                      type="button"
                      onClick={() => handleSelectGradeClasses('X')}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold"
                    >
                      + Semua X
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectGradeClasses('XI')}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold"
                    >
                      + Semua XI
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectGradeClasses('XII')}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold"
                    >
                      + Semua XII
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 border border-slate-200 rounded-xl">
                  {classes.map(c => {
                    const isChecked = selectedClassIds.includes(c.id);
                    return (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => handleToggleClass(c.id)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition ${
                          isChecked
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* JP Allocation */}
              <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <label className="block text-slate-800 font-bold">
                  4. Alokasi Jam Pelajaran (JP / Minggu):
                </label>

                {/* Option Toggles */}
                <div className="space-y-2">
                  <label className="flex items-start space-x-2.5 p-2 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 cursor-pointer transition">
                    <input
                      type="radio"
                      name="jpMode"
                      checked={useAutoGradeJp}
                      onChange={() => setUseAutoGradeJp(true)}
                      className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-800 text-xs">
                          Otomatis Sesuai Jenjang Kelas (Rekomendasi Kurikulum)
                        </span>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                          Standar
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Alokasi mengikuti aturan mapel:{' '}
                        <strong className="text-slate-700">
                          Kelas X: {selectedSubject ? getSubjectJpForGrade(selectedSubject, 'X') : 3} JP
                        </strong>
                        {' • '}
                        <strong className="text-slate-700">
                          Kelas XI: {selectedSubject ? getSubjectJpForGrade(selectedSubject, 'XI') : 5} JP
                        </strong>
                        {' • '}
                        <strong className="text-slate-700">
                          Kelas XII: {selectedSubject ? getSubjectJpForGrade(selectedSubject, 'XII') : 5} JP
                        </strong>
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start space-x-2.5 p-2 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 cursor-pointer transition">
                    <input
                      type="radio"
                      name="jpMode"
                      checked={!useAutoGradeJp}
                      onChange={() => setUseAutoGradeJp(false)}
                      className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 text-xs">
                          Kustom / Samakan Semua Kelas Terpilih
                        </span>
                        {!useAutoGradeJp && (
                          <div className="flex items-center space-x-1.5">
                            <input
                              type="number"
                              min="1"
                              max="10"
                              value={jpPerClass}
                              onChange={e => setJpPerClass(parseInt(e.target.value, 10) || 1)}
                              className="w-16 px-2 py-1 border border-slate-300 rounded-lg text-center font-bold text-slate-800 text-xs focus:ring-1 focus:ring-emerald-500"
                            />
                            <span className="text-[11px] font-semibold text-slate-500">JP / kls</span>
                          </div>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Menetapkan nilai JP yang sama untuk setiap kelas tanpa membedakan jenjang.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Live Class Breakdown & Total calculation */}
                {selectedClassIds.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-slate-200/80">
                    <div className="text-[11px] font-bold text-slate-600 mb-1.5 flex items-center justify-between">
                      <span>Rincian Jam per Kelas:</span>
                      <span className="text-emerald-700 font-extrabold text-xs">
                        Total: {modalProjectedTotalJp} JP / minggu
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                      {selectedClassesBreakdown.map(item => (
                        <span
                          key={item.classId}
                          className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] text-slate-700 font-semibold"
                        >
                          <span>{item.className}</span>
                          <span className="text-emerald-700 font-bold">({item.jp} JP)</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Peringatan jika kelas terpilih sudah punya guru pengampu untuk mapel ini */}
                {classesWithExistingTeacher.length > 0 && (
                  <div className="mt-3 p-3 bg-amber-50 border border-amber-300 rounded-xl space-y-2 text-xs">
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-amber-950">
                          Perhatian: Mapel ini sudah diampu di {classesWithExistingTeacher.length} kelas terpilih:
                        </span>
                        <ul className="list-disc list-inside text-amber-800 mt-1 space-y-0.5">
                          {classesWithExistingTeacher.map(item => (
                            <li key={item.classId}>
                              <strong>Kelas {item.className}</strong>: saat ini diampu oleh {item.teachersExisting.join(', ')} ({item.existingTotalJp} JP)
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-amber-200 flex flex-col sm:flex-row gap-2 text-[11px]">
                      <label className="flex items-center space-x-2 cursor-pointer font-bold text-emerald-900 bg-white px-2.5 py-1.5 rounded-lg border border-emerald-300 shadow-2xs">
                        <input
                          type="radio"
                          name="replaceTeacherMode"
                          checked={replaceExistingTeacher}
                          onChange={() => setReplaceExistingTeacher(true)}
                          className="text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>Ganti Guru Lama (Disarankan agar tidak timbul kuas/jam ganda)</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer font-semibold text-slate-700 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                        <input
                          type="radio"
                          name="replaceTeacherMode"
                          checked={!replaceExistingTeacher}
                          onChange={() => setReplaceExistingTeacher(false)}
                          className="text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>Tambahkan Guru Pendamping (Team Teaching)</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-sm"
                >
                  Simpan Penugasan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Single Assignment JP */}
      {editingAsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden border border-slate-200 p-5 space-y-4">
            <div>
              <h4 className="font-bold text-sm text-slate-800">Ubah Alokasi Jam (JP)</h4>
              <p className="text-xs text-slate-500 mt-0.5">{editingAsg.label}</p>
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 text-xs">
                Jam Pelajaran per Minggu
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={editingAsg.currentJp}
                onChange={e =>
                  setEditingAsg({
                    ...editingAsg,
                    currentJp: parseInt(e.target.value, 10) || 1
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-center text-sm"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => setEditingAsg(null)}
                className="px-3 py-1.5 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  updateAssignmentJp(editingAsg.id, editingAsg.currentJp);
                  setEditingAsg(null);
                }}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Selesaikan Duplikasi Penugasan Guru */}
      {resolvingDuplicate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200">
            <div className="px-5 py-4 bg-gradient-to-r from-amber-600 to-amber-700 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-200" />
                <h3 className="font-bold text-sm sm:text-base">
                  Selesaikan Duplikasi Penugasan Guru
                </h3>
              </div>
              <button
                onClick={() => setResolvingDuplicate(null)}
                className="p-1 hover:bg-white/20 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                <p className="font-bold text-amber-900">
                  Mata Pelajaran: {subjectMap.get(resolvingDuplicate.subjectId)?.name} (Kode {subjectMap.get(resolvingDuplicate.subjectId)?.code})
                </p>
                <p className="text-amber-800">
                  Kelas: <strong>{classMap.get(resolvingDuplicate.classId)?.name}</strong> • Alokasi Standar Kurikulum:{' '}
                  <strong>
                    {subjectMap.get(resolvingDuplicate.subjectId) && classMap.get(resolvingDuplicate.classId)
                      ? getSubjectJpForGrade(subjectMap.get(resolvingDuplicate.subjectId)!, classMap.get(resolvingDuplicate.classId)?.grade)
                      : 3}{' '}
                    JP
                  </strong>
                </p>
                <p className="text-[11px] text-amber-700">
                  Saat ini terdaftar {resolvingDuplicate.assignments.length} penugasan guru untuk mapel ini di kelas ini sehingga menimbulkan 2 kartu mapel dan potensi peringatan kelebihan jam.
                </p>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-2">
                  Pilih Solusi yang Diinginkan:
                </label>
                <div className="space-y-2">
                  {resolvingDuplicate.assignments.map(asg => {
                    const t = teacherMap.get(asg.teacherId);
                    const isSelected = duplicateTargetTeacherId === asg.teacherId;
                    return (
                      <label
                        key={asg.id}
                        onClick={() => {
                          setDuplicateTargetTeacherId(asg.teacherId);
                          setDuplicateResolutionMode('single');
                        }}
                        className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition ${
                          duplicateResolutionMode === 'single' && isSelected
                            ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-300'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="duplicateTeacherChoice"
                          checked={duplicateResolutionMode === 'single' && isSelected}
                          onChange={() => {
                            setDuplicateTargetTeacherId(asg.teacherId);
                            setDuplicateResolutionMode('single');
                          }}
                          className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800 text-xs">
                              Tetapkan {t?.name} [{t?.code}] sebagai Guru Tunggal
                            </span>
                            <span className="text-[11px] font-mono text-emerald-700 font-bold">
                              Alokasi SK: {asg.totalJp} JP
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Menghapus guru lain dari mapel ini di kelas {classMap.get(resolvingDuplicate.classId)?.name} dan otomatis menyinkronkan seluruh jam mengajar mapel ini ke {t?.name}.
                          </p>
                        </div>
                      </label>
                    );
                  })}

                  <label
                    onClick={() => setDuplicateResolutionMode('split')}
                    className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition ${
                      duplicateResolutionMode === 'split'
                        ? 'bg-blue-50 border-blue-400 ring-2 ring-blue-300'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="duplicateTeacherChoice"
                      checked={duplicateResolutionMode === 'split'}
                      onChange={() => setDuplicateResolutionMode('split')}
                      className="mt-0.5 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <span className="font-bold text-slate-800 text-xs block">
                        Pertahankan Kedua Guru (Bagi Jam / Team Teaching)
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Kedua guru tetap mengajar mapel ini di kelas ini. Atur pembagian JP masing-masing agar totalnya pas sesuai alokasi.
                      </p>
                      {duplicateResolutionMode === 'split' && (
                        <div className="mt-3 pt-2 border-t border-blue-200 grid grid-cols-2 gap-2">
                          {resolvingDuplicate.assignments.map(asg => {
                            const t = teacherMap.get(asg.teacherId);
                            return (
                              <div key={asg.id} className="bg-white p-2 rounded-lg border border-slate-200">
                                <span className="font-semibold text-slate-700 truncate block text-[11px]">
                                  {t?.name} [{t?.code}]
                                </span>
                                <div className="flex items-center space-x-1.5 mt-1">
                                  <input
                                    type="number"
                                    min="1"
                                    max="10"
                                    value={splitJps[asg.teacherId] ?? asg.totalJp}
                                    onChange={e =>
                                      setSplitJps({
                                        ...splitJps,
                                        [asg.teacherId]: parseInt(e.target.value, 10) || 1
                                      })
                                    }
                                    className="w-16 px-2 py-1 border border-slate-300 rounded text-center font-bold text-xs"
                                  />
                                  <span className="text-[10px] text-slate-500 font-semibold">JP</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setResolvingDuplicate(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold transition"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (duplicateResolutionMode === 'single') {
                      const chosenTeacherId = duplicateTargetTeacherId || resolvingDuplicate.assignments[0]?.teacherId;
                      if (!chosenTeacherId) return;
                      resolveDuplicateAssignment(resolvingDuplicate.classId, resolvingDuplicate.subjectId, chosenTeacherId, 'single');
                      alert(
                        `Berhasil! Mapel ${subjectMap.get(resolvingDuplicate.subjectId)?.name} di kelas ${classMap.get(resolvingDuplicate.classId)?.name} kini tunggal diampu oleh ${teacherMap.get(chosenTeacherId)?.name}`
                      );
                    } else {
                      resolveDuplicateAssignment(resolvingDuplicate.classId, resolvingDuplicate.subjectId, '', 'split', splitJps);
                      alert('Pembagian jam guru berhasil diperbarui!');
                    }
                    setResolvingDuplicate(null);
                  }}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-sm"
                >
                  Simpan & Sinkronkan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
