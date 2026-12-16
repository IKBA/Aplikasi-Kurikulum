import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { ScheduleItem, TeacherAssignment, getSubjectJpForGrade, DayOfWeek } from '../types';
import {
  Calendar,
  AlertTriangle,
  Sparkles,
  Printer,
  FileSpreadsheet,
  RotateCcw,
  Trash2,
  FileX2,
  CheckCircle,
  ClipboardList,
  Eye,
  Info,
  ArrowLeftRight,
  Paintbrush,
  Undo2,
  X,
  Edit3,
  Layers,
  Check,
  AlertCircle
} from 'lucide-react';
import { exportMasterScheduleToExcel } from '../utils/excelExport';

export const MasterScheduleView: React.FC = () => {
  const {
    schoolInfo,
    classes,
    subjects,
    teachers,
    schedule,
    assignments,
    conflicts,
    conflictCount,
    canUndo,
    undo,
    updateScheduleSlot,
    moveOrSwapSlot,
    clearSingleSlot,
    batchFillSlots,
    isTeacherFree,
    clearSchedule,
    restoreOriginalSchedule,
    resetToDefault,
    runAutoGenerate,
    resolveDuplicateAssignment,
    setActiveTab,
    activeDays,
    workingDaysFormat,
    setWorkingDaysFormat,
    fullDayVariant,
    setFullDayVariant,
    getPeriodsForDay,
    scheduleConfig
  } = useApp();

  // Reset Modal State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  // Filters & Spotlight
  const [gradeFilter, setGradeFilter] = useState<'ALL' | 'X' | 'XI' | 'XII'>('ALL');
  const [highlightTeacherId, setHighlightTeacherId] = useState<string>('');

  // Interactive Swap / Move State
  const [swapSourceItem, setSwapSourceItem] = useState<ScheduleItem | null>(null);

  // Quick Brush / Lesson Palette State
  const [paletteClassId, setPaletteClassId] = useState<string>(classes[0]?.id || '');
  const [activeBrush, setActiveBrush] = useState<{
    subjectId: string;
    teacherId: string;
    blockSize: number; // 1, 2, or 3 JP
  } | null>(null);

  // Duplicate Assignment Resolution Modal State
  const [resolvingDuplicate, setResolvingDuplicate] = useState<{
    classId: string;
    subjectId: string;
    assignments: TeacherAssignment[];
  } | null>(null);
  const [duplicateTargetTeacherId, setDuplicateTargetTeacherId] = useState<string>('');
  const [duplicateResolutionMode, setDuplicateResolutionMode] = useState<'single' | 'split'>('single');
  const [splitJps, setSplitJps] = useState<Record<string, number>>({});

  // Edit Modal State (for deep manual configuration)
  const [editingSlot, setEditingSlot] = useState<{
    classId: string;
    day: DayOfWeek;
    period: number;
    currentItem?: ScheduleItem;
  } | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [modalBlockCount, setModalBlockCount] = useState<number>(1);

  // Toast notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warning' | 'info' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'warning' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const subjectMap = useMemo(() => new Map(subjects.map(s => [s.id, s])), [subjects]);
  const teacherMap = useMemo(() => new Map(teachers.map(t => [t.id, t])), [teachers]);
  const classMap = useMemo(() => new Map(classes.map(c => [c.id, c])), [classes]);

  const days = activeDays;

  const filteredClasses = useMemo(() => {
    return classes.filter(c => gradeFilter === 'ALL' || c.grade === gradeFilter);
  }, [classes, gradeFilter]);

  // Distinct subjects & assignments for the selected palette class
  const paletteItems = useMemo(() => {
    const classAssignments = assignments.filter(a => a.classId === paletteClassId);

    if (classAssignments.length > 0) {
      return classAssignments.map(asg => {
        // Hitung total jam mapel ini di kelas ini untuk guru yang bersangkutan
        const placedCount = schedule.filter(
          s => s.classId === paletteClassId && s.subjectId === asg.subjectId && s.teacherId === asg.teacherId && !s.isSpecial
        ).length;
        const remaining = Math.max(0, asg.totalJp - placedCount);
        const isOver = placedCount > asg.totalJp;
        const isDone = placedCount === asg.totalJp;

        return {
          id: asg.id,
          subjectId: asg.subjectId,
          teacherId: asg.teacherId,
          totalJp: asg.totalJp,
          placedCount,
          remaining,
          isOver,
          isDone
        };
      });
    }

    // Fallback: derive from schedule if assignments are not set yet
    const classItems = schedule.filter(s => s.classId === paletteClassId && s.subjectId && s.teacherId && !s.isSpecial);
    const map = new Map<string, { id: string; subjectId: string; teacherId: string; totalJp: number; placedCount: number; remaining: number; isOver: boolean; isDone: boolean }>();

    classItems.forEach(item => {
      const key = `${item.subjectId}-${item.teacherId}`;
      const existing = map.get(key);
      if (existing) {
        existing.placedCount += 1;
      } else {
        const subj = subjectMap.get(item.subjectId!);
        const cls = classMap.get(paletteClassId);
        const totalJp = subj && cls ? getSubjectJpForGrade(subj, cls.grade) : 3;
        map.set(key, {
          id: key,
          subjectId: item.subjectId!,
          teacherId: item.teacherId!,
          totalJp,
          placedCount: 1,
          remaining: Math.max(0, totalJp - 1),
          isOver: false,
          isDone: totalJp === 1
        });
      }
    });

    return Array.from(map.values()).map(it => ({
      ...it,
      remaining: Math.max(0, it.totalJp - it.placedCount),
      isOver: it.placedCount > it.totalJp,
      isDone: it.placedCount === it.totalJp
    }));
  }, [assignments, schedule, paletteClassId, subjectMap, classMap]);

  // Deteksi jika kelas terpilih di kuas memiliki lebih dari 1 penugasan guru untuk mata pelajaran yang sama
  const duplicateSubjectAssignments = useMemo(() => {
    const classAssignments = assignments.filter(a => a.classId === paletteClassId);
    const bySubj = new Map<string, TeacherAssignment[]>();
    classAssignments.forEach(a => {
      const list = bySubj.get(a.subjectId) || [];
      list.push(a);
      bySubj.set(a.subjectId, list);
    });
    const duplicates: { subjectId: string; assignments: TeacherAssignment[] }[] = [];
    bySubj.forEach((asgs, subjId) => {
      if (asgs.length > 1) {
        duplicates.push({ subjectId: subjId, assignments: asgs });
      }
    });
    return duplicates;
  }, [assignments, paletteClassId]);

  // Keyboard shortcut listener (Ctrl+Z for Undo, ESC to cancel)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (canUndo) {
          e.preventDefault();
          undo();
          showToast('Aksi terakhir berhasil dibatalkan (Undo)', 'info');
        }
      } else if (e.key === 'Escape') {
        if (swapSourceItem) {
          setSwapSourceItem(null);
          showToast('Mode tukar jam dibatalkan', 'info');
        }
        if (activeBrush) {
          setActiveBrush(null);
          showToast('Kuas penempel jam dinonaktifkan', 'info');
        }
        if (editingSlot) {
          setEditingSlot(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, undo, swapSourceItem, activeBrush, editingSlot, showToast]);

  // Handle Cell Click (Core Interactive Scheduling Engine)
  const handleCellClick = (
    classId: string,
    day: DayOfWeek,
    period: number
  ) => {
    const cellId = `${classId}-${day}-${period}`;
    const targetItem = schedule.find(s => s.id === cellId) || {
      id: cellId,
      classId,
      day,
      period
    };

    if (targetItem.isSpecial) {
      showToast('Jam ini merupakan slot kegiatan khusus (Upacara Bendera)', 'warning');
      return;
    }

    // 1. If Active Brush is active: directly place lesson!
    if (activeBrush) {
      if (classId !== paletteClassId) {
        setPaletteClassId(classId);
      }

      const targetCls = classMap.get(classId);
      const targetSubj = subjectMap.get(activeBrush.subjectId);
      const teacherSpecificAsg = assignments.find(
        a => a.classId === classId && a.subjectId === activeBrush.subjectId && a.teacherId === activeBrush.teacherId
      );
      const classSubjAsgs = assignments.filter(a => a.classId === classId && a.subjectId === activeBrush.subjectId);
      const totalAllocatedJp = classSubjAsgs.length > 0
        ? classSubjAsgs.reduce((sum, a) => sum + (a.totalJp || 0), 0)
        : (targetSubj ? getSubjectJpForGrade(targetSubj, targetCls?.grade) : 3);
      const teacherAllocatedJp = teacherSpecificAsg ? teacherSpecificAsg.totalJp : totalAllocatedJp;

      const blocksToAdd = activeBrush.blockSize > 1 ? activeBrush.blockSize : 1;

      // Validasi 1: Kuota jam guru aktif di kelas ini
      const currentTeacherPlaced = schedule.filter(
        s => s.classId === classId && s.subjectId === activeBrush.subjectId && s.teacherId === activeBrush.teacherId && !s.isSpecial && s.id !== targetItem.id
      ).length;

      if (currentTeacherPlaced + blocksToAdd > teacherAllocatedJp) {
        showToast(
          `Ditolak: Guru ${teacherMap.get(activeBrush.teacherId)?.name} untuk mapel ${targetSubj?.name} di kelas ${targetCls?.name} sudah terisi ${currentTeacherPlaced}/${teacherAllocatedJp} JP!`,
          'warning'
        );
        return;
      }

      // Validasi 2: Total alokasi mapel di kelas ini
      const currentTotalPlaced = schedule.filter(
        s => s.classId === classId && s.subjectId === activeBrush.subjectId && !s.isSpecial && s.id !== targetItem.id
      ).length;

      if (currentTotalPlaced + blocksToAdd > totalAllocatedJp) {
        showToast(
          `Ditolak: Mapel ${targetSubj?.name} di kelas ${targetCls?.name} sudah terisi ${currentTotalPlaced}/${totalAllocatedJp} JP. Penambahan dibatalkan agar tidak kelebihan jam!`,
          'warning'
        );
        return;
      }

      // Check teacher conflict at target
      const check = isTeacherFree(activeBrush.teacherId, day, period, classId);
      if (!check.isFree) {
        showToast(
          `Bentrok! Guru sedang mengajar di kelas ${check.clashingClassNames.join(', ')} pada ${day} Jam ke-${period}`,
          'warning'
        );
      }

      // Cek apakah mapel ini sudah terisi di hari yang sama pada kelas ini
      const existingSameDayJp = schedule.filter(
        s => s.classId === classId && s.day === day && s.subjectId === activeBrush.subjectId && !s.isSpecial
      ).length;

      const shouldSplit = scheduleConfig.splitBigSubjects !== false && (targetSubj?.allowSplit !== false);

      if (shouldSplit && existingSameDayJp > 0 && targetSubj && targetSubj.defaultJp >= 4) {
        showToast(
          `Catatan: Mapel ${targetSubj.name} sudah ada ${existingSameDayJp} JP di kelas ini pada hari ${day}. Sebaiknya tempatkan sisa JP di hari lain agar jam belajar tidak menumpuk!`,
          'info'
        );
      }

      if (activeBrush.blockSize > 1) {
        batchFillSlots(classId, day, period, activeBrush.subjectId, activeBrush.teacherId, activeBrush.blockSize);
        showToast(
          `Berhasil menempatkan ${activeBrush.blockSize} JP sekaligus: ${targetSubj?.code}/${teacherMap.get(activeBrush.teacherId)?.code} di kelas ${classMap.get(classId)?.name} (${day} Jam ke-${period} s.d. ${period + activeBrush.blockSize - 1})`,
          'success'
        );
      } else {
        updateScheduleSlot(classId, day, period, activeBrush.subjectId, activeBrush.teacherId);
        showToast(
          `Berhasil menempatkan ${targetSubj?.code}/${teacherMap.get(activeBrush.teacherId)?.code} di kelas ${classMap.get(classId)?.name} (${day} Jam ${period})`,
          'success'
        );
      }

      // Update ukuran kuas otomatis untuk sisa alokasi berikutnya
      const nextRemaining = Math.max(0, teacherAllocatedJp - (currentTeacherPlaced + blocksToAdd));
      if (nextRemaining > 0) {
        let nextBlock = nextRemaining;
        if (shouldSplit) {
          if (nextRemaining >= 5) nextBlock = 3;
          else if (nextRemaining === 4) nextBlock = 2;
          else if (nextRemaining === 3) nextBlock = 3;
          else nextBlock = 2;
        } else {
          nextBlock = nextRemaining >= 5 ? 3 : nextRemaining;
        }
        setActiveBrush({ ...activeBrush, blockSize: nextBlock });
      }
      return;
    }

    // 2. If Swap Source is already selected: Perform Swap or Move!
    if (swapSourceItem) {
      // Clicked same cell: cancel swap
      if (swapSourceItem.id === targetItem.id) {
        setSwapSourceItem(null);
        return;
      }

      const sourceSubj = swapSourceItem.subjectId ? subjectMap.get(swapSourceItem.subjectId) : null;
      const sourceTeacher = swapSourceItem.teacherId ? teacherMap.get(swapSourceItem.teacherId) : null;
      const targetSubj = targetItem.subjectId ? subjectMap.get(targetItem.subjectId) : null;

      const isTargetEmpty = !targetItem.subjectId && !targetItem.teacherId;

      // Check if moving source teacher causes clash at target
      if (swapSourceItem.teacherId) {
        const check = isTeacherFree(swapSourceItem.teacherId, day, period, classId);
        if (!check.isFree) {
          showToast(
            `Peringatan: ${sourceTeacher?.name} memiliki bentrok di ${check.clashingClassNames.join(', ')} pada ${day} Jam ke-${period}!`,
            'warning'
          );
        }
      }

      // Perform move or swap
      moveOrSwapSlot(swapSourceItem.id, targetItem.id);

      if (isTargetEmpty) {
        showToast(
          `Berhasil memindahkan ${sourceSubj?.code || 'Jam'} ke ${day} Jam ke-${period}`,
          'success'
        );
      } else {
        showToast(
          `Berhasil menukar posisi ${sourceSubj?.code || 'Jam A'} dengan ${targetSubj?.code || 'Jam B'}`,
          'success'
        );
      }

      setSwapSourceItem(null);
      return;
    }

    // 3. Neither active: If cell is filled, select it for Swap/Move mode!
    if (targetItem.subjectId && targetItem.teacherId) {
      setSwapSourceItem(targetItem);
      setPaletteClassId(classId);
    } else {
      // If empty, open quick edit
      openEditModal(classId, day, period);
    }
  };

  // Open Edit Modal for fine-grained manual adjustments
  const openEditModal = (
    classId: string,
    day: DayOfWeek,
    period: number
  ) => {
    const item = schedule.find(s => s.classId === classId && s.day === day && s.period === period);
    setEditingSlot({ classId, day, period, currentItem: item });
    setSelectedSubjectId(item?.subjectId || '');
    setSelectedTeacherId(item?.teacherId || '');

    if (item?.subjectId) {
      const cls = classMap.get(classId);
      const subj = subjectMap.get(item.subjectId);
      const classSubjAsgs = assignments.filter(a => a.classId === classId && a.subjectId === item.subjectId);
      const alloc = classSubjAsgs.length > 0
        ? classSubjAsgs.reduce((sum, a) => sum + (a.totalJp || 0), 0)
        : (subj ? getSubjectJpForGrade(subj, cls?.grade) : 1);
      setModalBlockCount(Math.min(alloc, 3));
    } else {
      setModalBlockCount(1);
    }
  };

  // Saat memilih mapel di modal, otomatis pilih guru & isi jumlah jam sesuai alokasi yang ditentukan
  const handleModalSubjectSelect = (subjId: string) => {
    setSelectedSubjectId(subjId);
    if (!editingSlot || !subjId) {
      setModalBlockCount(1);
      return;
    }

    const cls = classMap.get(editingSlot.classId);
    const subj = subjectMap.get(subjId);

    // 1. Otomatis pilih guru yang mengampu mapel ini di kelas ini
    const classSubjAsgs = assignments.filter(a => a.classId === editingSlot.classId && a.subjectId === subjId);
    if (classSubjAsgs.length > 0 && classSubjAsgs[0].teacherId) {
      setSelectedTeacherId(classSubjAsgs[0].teacherId);
    }

    // 2. Otomatis tentukan jumlah jam sekaligus sesuai alokasi waktu yang ditentukan
    const alloc = classSubjAsgs.length > 0
      ? classSubjAsgs.reduce((sum, a) => sum + (a.totalJp || 0), 0)
      : (subj ? getSubjectJpForGrade(subj, cls?.grade) : 3);
    const placed = schedule.filter(
      it => it.classId === editingSlot.classId && it.subjectId === subjId && !it.isSpecial && it.id !== editingSlot.currentItem?.id
    ).length;
    const remaining = Math.max(0, alloc - placed);

    let autoBlock = 1;
    if (remaining >= 5) {
      autoBlock = 3; // Untuk mapel 5 JP, pertemuan pertama otomatis 3 JP
    } else if (remaining > 0) {
      autoBlock = remaining; // Misal 3 JP -> otomatis 3 JP, 2 JP -> otomatis 2 JP
    } else {
      autoBlock = Math.min(alloc, 3);
    }

    setModalBlockCount(autoBlock);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;

    // Deteksi batas alokasi waktu mata pelajaran di kelas
    if (selectedSubjectId) {
      const targetCls = classMap.get(editingSlot.classId);
      const targetSubj = subjectMap.get(selectedSubjectId);
      const classSubjAsgs = assignments.filter(a => a.classId === editingSlot.classId && a.subjectId === selectedSubjectId);
      const allocatedJp = classSubjAsgs.length > 0
        ? classSubjAsgs.reduce((sum, a) => sum + (a.totalJp || 0), 0)
        : (targetSubj ? getSubjectJpForGrade(targetSubj, targetCls?.grade) : 3);
      const placedWithoutCurrent = schedule.filter(
        s => s.classId === editingSlot.classId && s.subjectId === selectedSubjectId && !s.isSpecial && s.id !== editingSlot.currentItem?.id
      ).length;

      const blocksToAdd = modalBlockCount || 1;
      if (placedWithoutCurrent + blocksToAdd > allocatedJp) {
        const confirmed = window.confirm(
          `PERINGATAN ALOKASI WAKTU KELAS:\n\nMapel ${targetSubj?.name} di kelas ${targetCls?.name} memiliki alokasi waktu ${allocatedJp} JP per minggu.\nSaat ini sudah terisi ${placedWithoutCurrent} JP.\n\nMenambahkan ${blocksToAdd} JP akan menjadikannya ${placedWithoutCurrent + blocksToAdd} JP (Kelebihan ${placedWithoutCurrent + blocksToAdd - allocatedJp} JP dari alokasi yang ditentukan).\n\nApakah Anda yakin ingin tetap menyimpan?`
        );
        if (!confirmed) return;
      }
    }

    if (modalBlockCount > 1 && selectedSubjectId && selectedTeacherId) {
      batchFillSlots(
        editingSlot.classId,
        editingSlot.day,
        editingSlot.period,
        selectedSubjectId,
        selectedTeacherId,
        modalBlockCount
      );
      showToast(`Berhasil menyimpan blok ${modalBlockCount} JP`, 'success');
    } else {
      updateScheduleSlot(
        editingSlot.classId,
        editingSlot.day,
        editingSlot.period,
        selectedSubjectId || undefined,
        selectedTeacherId || undefined
      );
      showToast('Jam pelajaran berhasil diperbarui', 'success');
    }

    setEditingSlot(null);
  };

  const handleClearModal = () => {
    if (!editingSlot) return;
    clearSingleSlot(editingSlot.classId, editingSlot.day, editingSlot.period);
    showToast('Slot jam berhasil dikosongkan', 'info');
    setEditingSlot(null);
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification Floating Pill */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl shadow-2xl text-xs font-bold flex items-center space-x-2 animate-in slide-in-from-bottom-4 duration-200 border ${
            toast.type === 'success'
              ? 'bg-slate-900 text-emerald-400 border-emerald-500/30'
              : toast.type === 'warning'
              ? 'bg-amber-950 text-amber-300 border-amber-500/30'
              : 'bg-slate-900 text-slate-200 border-slate-700'
          }`}
        >
          {toast.type === 'success' && <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
          {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />}
          {toast.type === 'info' && <Info className="w-4 h-4 text-blue-400 flex-shrink-0" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Interactive Helper Banner when Swap/Move or Brush is active */}
      {swapSourceItem && (
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-3.5 rounded-2xl shadow-lg border border-emerald-500/30 flex items-center justify-between animate-in fade-in duration-150">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 animate-pulse">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                  Mode Tukar / Pindah Jam Aktif
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-700/60 font-bold border border-emerald-400/30">
                  {classMap.get(swapSourceItem.classId)?.name} • {swapSourceItem.day} Jam {swapSourceItem.period}
                </span>
              </div>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                Jam Terpilih:{' '}
                <strong>
                  {subjectMap.get(swapSourceItem.subjectId || '')?.name} (
                  {teacherMap.get(swapSourceItem.teacherId || '')?.name})
                </strong>
                . Klik slot hijau untuk memindahkan/menukar posisi, atau tekan <kbd className="px-1 py-0.5 bg-black/40 rounded text-[10px]">ESC</kbd> untuk membatalkan.
              </p>
            </div>
          </div>

          <button
            onClick={() => setSwapSourceItem(null)}
            className="flex items-center space-x-1 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition border border-white/20"
          >
            <X className="w-3.5 h-3.5" />
            <span>Batal</span>
          </button>
        </div>
      )}

      {/* Interactive Helper Banner when Brush Mode is active */}
      {activeBrush && (
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-3.5 rounded-2xl shadow-lg border border-blue-500/30 flex items-center justify-between animate-in fade-in duration-150">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300 animate-pulse">
              <Paintbrush className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                  Kuas Penempel Jam ({activeBrush.blockSize} JP)
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-700/60 font-bold border border-blue-400/30">
                  {subjectMap.get(activeBrush.subjectId)?.name} • {teacherMap.get(activeBrush.teacherId)?.name}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/30 text-blue-200 border border-blue-400/30">
                  {scheduleConfig.splitBigSubjects !== false ? '⚡ Mode Pecah Hari Aktif (4-5 JP terbagi)' : 'Mode 1 Hari'}
                </span>
              </div>
              <p className="text-xs text-blue-100/90 mt-0.5">
                Klik slot kosong mana pun di jadwal untuk langsung menempelkan mapel ini! Tekan <kbd className="px-1 py-0.5 bg-black/40 rounded text-[10px]">ESC</kbd> untuk selesai.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="flex items-center bg-black/30 p-1 rounded-xl text-[11px] font-bold border border-white/10">
              {[1, 2, 3, 4, 5].map(size => (
                <button
                  key={size}
                  onClick={() => setActiveBrush({ ...activeBrush, blockSize: size })}
                  className={`px-2 py-1 rounded-lg transition ${
                    activeBrush.blockSize === size
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {size} JP
                </button>
              ))}
            </div>
            <button
              onClick={() => setActiveBrush(null)}
              className="flex items-center space-x-1 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition border border-white/20"
            >
              <X className="w-3.5 h-3.5" />
              <span>Selesai</span>
            </button>
          </div>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-800">
              Penyusunan Jadwal Master
            </h2>
          </div>

          {/* Grade filter */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {(['ALL', 'X', 'XI', 'XII'] as const).map(g => (
              <button
                key={g}
                onClick={() => setGradeFilter(g)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  gradeFilter === g
                    ? 'bg-white text-emerald-800 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g === 'ALL' ? 'Semua (17)' : `Fase ${g}`}
              </button>
            ))}
          </div>

          {/* Teacher Spotlight */}
          <div className="flex items-center space-x-1.5 text-xs">
            <span className="text-slate-400 font-medium hidden sm:inline">Sorot Guru:</span>
            <select
              value={highlightTeacherId}
              onChange={e => setHighlightTeacherId(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 px-2.5 py-1.5 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="">-- Semua Guru --</option>
              {teachers.map(t => (
                <option key={t.id} value={t.id}>
                  {t.code}. {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Format Switcher */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <div className="flex items-center">
              <button
                onClick={() => {
                  if (workingDaysFormat !== '5_DAYS') {
                    if (window.confirm('Beralih ke format Full Day 5 Hari Kerja (10 JP Senin-Kamis & 5 JP Jumat) dan sesuaikan distribusi jadwal?')) {
                      setWorkingDaysFormat('5_DAYS', { autoRebalance: true, fullDayVariant: '10_JP_FRIDAY_5' });
                      showToast('Format diubah ke Full Day 5 Hari (10 JP Senin-Kamis & 5 JP Jumat)', 'success');
                    }
                  }
                }}
                className={`px-2.5 py-1 rounded-lg transition text-[11px] font-bold ${
                  workingDaysFormat === '5_DAYS'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                5 Hari (Full Day)
              </button>

              {/* Sub-selector for Full Day when active */}
              {workingDaysFormat === '5_DAYS' && (
                <button
                  onClick={() => {
                    const nextVariant = fullDayVariant === '10_JP_FRIDAY_5' ? '9_JP_FRIDAY_8' : '10_JP_FRIDAY_5';
                    const label = nextVariant === '10_JP_FRIDAY_5' ? '10 JP (Senin-Kamis) & 5 JP (Jumat)' : '9 JP (Senin-Kamis) & 8 JP (Jumat)';
                    if (window.confirm(`Ganti skema jam Full Day ke ${label} dan sesuaikan distribusi jadwal?`)) {
                      setFullDayVariant(nextVariant, { autoRebalance: true });
                      showToast(`Skema Full Day berhasil diubah ke ${label}`, 'success');
                    }
                  }}
                  className="ml-1 px-1.5 py-0.5 rounded bg-emerald-700/80 hover:bg-emerald-800 text-white text-[10px] font-mono transition"
                  title="Klik untuk beralih antara skema 10 JP & 5 JP vs 9 JP & 8 JP"
                >
                  {fullDayVariant === '10_JP_FRIDAY_5' ? '10 JP+5 JP' : '9 JP+8 JP'} ⚙️
                </button>
              )}
            </div>

            <button
              onClick={() => {
                if (workingDaysFormat !== '6_DAYS') {
                  if (window.confirm('Beralih ke format Normal 6 Hari Kerja (Senin - Sabtu) dan sesuaikan distribusi jadwal?')) {
                    setWorkingDaysFormat('6_DAYS', { autoRebalance: true });
                    showToast('Format berhasil diubah ke Normal 6 Hari Kerja (Senin - Sabtu)', 'success');
                  }
                }
              }}
              className={`px-2.5 py-1 rounded-lg transition text-[11px] font-bold ${
                workingDaysFormat === '6_DAYS'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              6 Hari (Normal)
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Undo Button */}
          <button
            onClick={() => {
              undo();
              showToast('Perubahan dibatalkan (Undo)', 'info');
            }}
            disabled={!canUndo}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
              canUndo
                ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100 hover:border-slate-400 shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed'
            }`}
            title="Batalkan perubahan terakhir (Ctrl + Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Batalkan (Undo)</span>
          </button>

          {conflictCount > 0 && (
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-red-100 text-red-700 text-xs font-bold border border-red-200 animate-pulse">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>{conflictCount} Masalah (Bentrok / Kelebihan Jam)</span>
            </div>
          )}

          <button
            onClick={() => {
              const res = runAutoGenerate();
              showToast(res.message, res.success ? 'success' : 'warning');
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs"
            title="Susun otomatis slot kosong tanpa bentrok"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Auto-Generate</span>
          </button>

          <button
            onClick={() => exportMasterScheduleToExcel(schoolInfo, classes, teachers, subjects, schedule, activeDays, getPeriodsForDay)}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-medium transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Excel</span>
          </button>

          <button
            onClick={() => setActiveTab('cetak-ekspor')}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-medium transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak</span>
          </button>

          {/* Reset Jadwal / Mulai dari Awal Button */}
          <button
            onClick={() => setIsResetModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition shadow-2xs"
            title="Kosongkan jadwal untuk mulai menyusun dari awal"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
            <span>Reset Jadwal (Mulai dari Awal)</span>
          </button>
        </div>
      </div>

      {/* Lesson Palette (Kuas Penempel Mapel Cepat) */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Paintbrush className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold text-slate-800">
              Kuas Penempel Mapel (Berdasarkan Beban Ajar):
            </span>
            <select
              value={paletteClassId}
              onChange={e => setPaletteClassId(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-800 px-2.5 py-1 rounded-lg text-xs font-bold"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  Kelas {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('assignments')}
              className="text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center space-x-1"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Atur / Tambah Beban Guru (SK)</span>
            </button>
            <span className="text-[11px] text-slate-400 hidden lg:inline">
              Klik kartu mapel untuk menempelkan ke slot hijau
            </span>
          </div>
        </div>

        {/* Peringatan & Penyelesaian Duplikasi Penugasan Guru per Mapel di Kelas ini */}
        {duplicateSubjectAssignments.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {duplicateSubjectAssignments.map(dup => {
              const subj = subjectMap.get(dup.subjectId);
              const currentCls = classMap.get(paletteClassId);
              const totalAllocated = dup.assignments.reduce((sum, a) => sum + a.totalJp, 0);

              return (
                <div
                  key={dup.subjectId}
                  className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-xs text-amber-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-2xs"
                >
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <div>
                      <span className="font-bold">
                        Terdeteksi {dup.assignments.length} Guru untuk Mapel {subj?.name} di Kelas {currentCls?.name}:
                      </span>
                      <span className="ml-1 text-slate-700">
                        {dup.assignments.map(a => `${teacherMap.get(a.teacherId)?.name} [${teacherMap.get(a.teacherId)?.code}] (${a.totalJp} JP)`).join(' & ')}
                      </span>
                      <span className="ml-1 text-amber-800 font-semibold">
                        • Total Beban SK: {totalAllocated} JP
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <button
                      onClick={() => {
                        setResolvingDuplicate({ classId: paletteClassId, subjectId: dup.subjectId, assignments: dup.assignments });
                        setDuplicateTargetTeacherId(dup.assignments[0]?.teacherId || '');
                        const initSplit: Record<string, number> = {};
                        dup.assignments.forEach(a => { initSplit[a.teacherId] = a.totalJp; });
                        setSplitJps(initSplit);
                        setDuplicateResolutionMode('single');
                      }}
                      className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-[11px] transition shadow-xs flex items-center space-x-1"
                    >
                      <span>Selesaikan / Pilih Guru Tunggal</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Palette Card Badges */}
        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pt-1">
          {paletteItems.length === 0 ? (
            <div className="flex items-center space-x-2 py-1 text-xs text-slate-400">
              <span>Belum ada beban ajar untuk kelas ini.</span>
              <button
                onClick={() => setActiveTab('assignments')}
                className="text-emerald-700 font-bold hover:underline"
              >
                + Susun Beban Ajar Kelas Ini
              </button>
            </div>
          ) : (
            paletteItems.map(p => {
              const subj = subjectMap.get(p.subjectId);
              const teacher = teacherMap.get(p.teacherId);
              const isSelected = activeBrush?.subjectId === p.subjectId && activeBrush?.teacherId === p.teacherId;
              const isDone = p.remaining === 0;

              return (
                <button
                  key={`${p.subjectId}-${p.teacherId}`}
                  onClick={() => {
                    if (isSelected) {
                      setActiveBrush(null);
                    } else {
                      if (p.isOver) {
                        showToast(`Peringatan: Mapel ${subj?.name} sudah kelebihan ${p.placedCount - p.totalJp} JP di kelas ini!`, 'warning');
                      } else if (p.isDone) {
                        showToast(`Info: Alokasi mapel ${subj?.name} sudah pas terpenuhi (${p.totalJp} JP).`, 'info');
                      }
                      // Otomatis tentukan jumlah jam sekaligus sesuai alokasi waktu dan aturan pemecahan hari
                      let autoBlock = 1;
                      const shouldSplit = scheduleConfig.splitBigSubjects !== false && (subj?.allowSplit !== false);

                      if (shouldSplit) {
                        if (p.totalJp >= 5) {
                          // Mapel 5 JP: pertemuan pertama 3 JP, pertemuan kedua 2 JP
                          autoBlock = p.remaining >= 3 ? 3 : 2;
                        } else if (p.totalJp === 4) {
                          // Mapel 4 JP: selalu dipecah 2 JP + 2 JP (hari berbeda)
                          autoBlock = 2;
                        } else if (p.remaining > 0) {
                          autoBlock = Math.min(p.remaining, 3);
                        } else {
                          autoBlock = Math.min(p.totalJp, 3);
                        }
                      } else {
                        if (p.remaining >= 5) {
                          autoBlock = 3;
                        } else if (p.remaining > 0) {
                          autoBlock = p.remaining;
                        } else {
                          autoBlock = Math.min(p.totalJp, 3);
                        }
                      }

                      setActiveBrush({
                        subjectId: p.subjectId,
                        teacherId: p.teacherId,
                        blockSize: autoBlock
                      });
                      const splitHint = shouldSplit && p.totalJp >= 4
                        ? ` (Alokasi ${p.totalJp} JP dipecah: tempelkan ${autoBlock} JP hari ini, sisa di hari lain)`
                        : ` (Menambahkan ${autoBlock} JP)`;
                      showToast(`Kuas aktif: ${subj?.name} (${teacher?.name})${splitHint}`, 'info');
                    }
                  }}
                  className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition shadow-2xs ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-400 font-bold'
                      : p.isOver
                      ? 'bg-rose-50 text-rose-900 border-rose-300 hover:bg-rose-100 ring-1 ring-rose-400'
                      : p.isDone
                      ? 'bg-emerald-50/60 text-slate-700 border-emerald-200 hover:bg-emerald-100/70'
                      : 'bg-slate-50 hover:bg-amber-50 text-slate-800 border-slate-200 hover:border-amber-300'
                  }`}
                >
                  <span
                    className="w-5 text-center rounded text-white text-[10px] font-bold py-0.2"
                    style={{ backgroundColor: subj?.color || '#059669' }}
                  >
                    {subj?.code}
                  </span>
                  <span className="truncate max-w-[120px]">{subj?.name}</span>
                  <span className="text-[10px] opacity-75 font-mono">[{teacher?.code}]</span>

                  {p.isOver ? (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-200 text-rose-950 flex items-center space-x-0.5">
                      <AlertTriangle className="w-2.5 h-2.5 text-rose-700" />
                      <span>Lebih {p.placedCount - p.totalJp} JP ({p.placedCount}/{p.totalJp})</span>
                    </span>
                  ) : p.isDone ? (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-200 text-emerald-900">
                      ✓ {p.totalJp}/{p.totalJp} JP (Pas)
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-200 text-amber-950">
                      Sisa {p.remaining}/{p.totalJp} JP
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main Timetable Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse text-[11px] select-none">
            {/* Header Level 1: Days */}
            <thead>
              <tr className="bg-slate-800 text-white font-bold tracking-wider uppercase text-[10px]">
                <th
                  rowSpan={2}
                  className="py-2.5 px-3 w-16 bg-slate-900 border-r border-b border-slate-700 sticky left-0 z-20 text-center"
                >
                  KELAS
                </th>
                {days.map(day => {
                  const maxPeriods = getPeriodsForDay(day);
                  return (
                    <th
                      key={day}
                      colSpan={maxPeriods}
                      className="py-1.5 px-1 border-r border-b border-slate-700 text-center font-extrabold"
                    >
                      {day}
                    </th>
                  );
                })}
              </tr>

              {/* Header Level 2: Periods */}
              <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-300 text-[10px]">
                {days.map(day => {
                  const maxPeriods = getPeriodsForDay(day);
                  const periods = Array.from({ length: maxPeriods }, (_, i) => i + 1);
                  return periods.map(p => (
                    <th
                      key={`${day}-${p}`}
                      className="py-1 px-1 min-w-[34px] border-r border-slate-200 text-center"
                    >
                      {p}
                    </th>
                  ));
                })}
              </tr>
            </thead>

            {/* Body: Classes */}
            <tbody className="divide-y divide-slate-200">
              {filteredClasses.map(c => (
                <tr key={c.id} className="hover:bg-slate-50 transition">
                  {/* Sticky Class Name Column */}
                  <td
                    onClick={() => setPaletteClassId(c.id)}
                    className={`py-1 px-2 font-extrabold border-r border-slate-300 sticky left-0 z-10 text-xs shadow-xs cursor-pointer transition ${
                      paletteClassId === c.id
                        ? 'bg-emerald-100 text-emerald-900 font-black'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                    }`}
                    title="Klik untuk memilih kelas pada kuas penempel"
                  >
                    {c.name}
                  </td>

                  {/* Period Cells */}
                  {days.map(day => {
                    const maxPeriods = getPeriodsForDay(day);
                    const periods = Array.from({ length: maxPeriods }, (_, i) => i + 1);

                    return periods.map(p => {
                      const item = schedule.find(
                        s => s.classId === c.id && s.day === day && s.period === p
                      );

                      const isSpecial = item?.isSpecial;
                      const hasConflict = item && conflicts.has(item.id);
                      const conflictList = item ? conflicts.get(item.id) : undefined;

                      const subj = item?.subjectId ? subjectMap.get(item.subjectId) : null;
                      const teacher = item?.teacherId ? teacherMap.get(item.teacherId) : null;

                      // Is this cell currently selected as swap source?
                      const isSwapSource = swapSourceItem && swapSourceItem.id === item?.id;

                      // Calculate Swap / Brush Safety Status
                      let isSwapTargetCandidate = false;
                      let isSwapSafe = true;
                      let swapClashMsg = '';

                      if (swapSourceItem && !isSwapSource && !isSpecial) {
                        isSwapTargetCandidate = true;
                        if (swapSourceItem.teacherId) {
                          const check = isTeacherFree(swapSourceItem.teacherId, day, p, c.id);
                          isSwapSafe = check.isFree;
                          if (!check.isFree) {
                            swapClashMsg = `Guru ${teacherMap.get(swapSourceItem.teacherId)?.code} mengajar di ${check.clashingClassNames.join(', ')}`;
                          }
                        }
                      } else if (activeBrush && !isSpecial) {
                        isSwapTargetCandidate = c.id === paletteClassId;
                        const check = isTeacherFree(activeBrush.teacherId, day, p, c.id);
                        isSwapSafe = check.isFree;
                        if (!check.isFree) {
                          swapClashMsg = `Guru mengajar di ${check.clashingClassNames.join(', ')}`;
                        }
                      }

                      const isHighlighted = highlightTeacherId && item?.teacherId === highlightTeacherId;
                      const isDimmed = highlightTeacherId && item?.teacherId && item.teacherId !== highlightTeacherId;

                      let cellContent = '-';
                      let cellTitle = `${c.name} • ${day} Jam ke-${p}`;

                      if (isSpecial) {
                        cellContent = item?.specialLabel?.includes('UPACARA') ? 'UPACARA' : 'SENAM';
                        cellTitle += ` • ${item?.specialLabel}`;
                      } else if (subj && teacher) {
                        cellContent = `${subj.code}/${teacher.code}`;
                        cellTitle += ` • ${subj.name} (${teacher.name})`;
                      }

                      if (hasConflict && conflictList) {
                        cellTitle += `\n⚠️ BENTROK: ${conflictList.map(cf => cf.message).join('\n')}`;
                      }
                      if (swapClashMsg) {
                        cellTitle += `\n⛔ ${swapClashMsg}`;
                      }

                      // Dynamic styling based on smart interactive state
                      let cellStyle = 'hover:bg-slate-100 text-slate-300';

                      if (isSpecial) {
                        cellStyle = 'bg-amber-100/70 text-amber-900 cursor-default text-[9px] font-sans font-extrabold';
                      } else if (isSwapSource) {
                        cellStyle = 'bg-amber-400 text-slate-950 font-black ring-2 ring-amber-500 scale-105 z-20 shadow-md';
                      } else if (isSwapTargetCandidate) {
                        if (isSwapSafe) {
                          cellStyle = 'bg-emerald-100/90 text-emerald-900 hover:bg-emerald-200 border-2 border-emerald-500 font-extrabold cursor-pointer animate-pulse';
                        } else {
                          cellStyle = 'bg-red-100 text-red-700 border-2 border-red-300 font-bold opacity-80';
                        }
                      } else if (hasConflict) {
                        cellStyle = 'bg-red-500 text-white animate-pulse font-black';
                      } else if (isHighlighted) {
                        cellStyle = 'bg-emerald-500 text-white ring-2 ring-emerald-600 font-black z-10 shadow-xs';
                      } else if (isDimmed) {
                        cellStyle = 'opacity-25 bg-slate-50';
                      } else if (subj) {
                        cellStyle = 'hover:bg-emerald-100 hover:text-emerald-950 text-slate-800 font-bold';
                      }

                      return (
                        <td
                          key={`${c.id}-${day}-${p}`}
                          onClick={() => handleCellClick(c.id, day, p)}
                          onContextMenu={e => {
                            e.preventDefault();
                            if (!isSpecial) openEditModal(c.id, day, p);
                          }}
                          title={cellTitle}
                          className={`py-1 px-0.5 border-r border-slate-200 font-mono text-[11px] transition cursor-pointer select-none relative group ${cellStyle}`}
                        >
                          <div className="truncate px-0.5">
                            {cellContent}
                          </div>

                          {/* Quick Actions Hover Pill for Filled Cells */}
                          {subj && !isSpecial && !swapSourceItem && !activeBrush && (
                            <div className="absolute inset-0 bg-slate-900/90 text-white opacity-0 group-hover:opacity-100 transition flex items-center justify-center space-x-1 z-30 rounded">
                              <button
                                onClick={e => {
                                  e.stopPropagation();
                                  setSwapSourceItem(item!);
                                  setPaletteClassId(c.id);
                                }}
                                className="p-0.5 hover:text-amber-300 transition"
                                title="Pindah / Tukar Jam ini"
                              >
                                <ArrowLeftRight className="w-3 h-3" />
                              </button>
                              <button
                                onClick={e => {
                                  e.stopPropagation();
                                  openEditModal(c.id, day, p);
                                }}
                                className="p-0.5 hover:text-emerald-300 transition"
                                title="Edit Detail"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={e => {
                                  e.stopPropagation();
                                  clearSingleSlot(c.id, day, p);
                                  showToast('Jam dikosongkan', 'info');
                                }}
                                className="p-0.5 hover:text-red-300 transition"
                                title="Kosongkan Jam"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </td>
                      );
                    });
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend & Instructions Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-2">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center space-x-2">
            <Info className="w-4 h-4 text-emerald-600" />
            <span>Panduan Cepat Menyusun Jadwal</span>
          </h3>
          <div className="flex items-center space-x-3 text-[11px] text-slate-500 font-medium">
            <span className="flex items-center space-x-1">
              <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-400"></span>
              <span>Slot Hijau = Bebas & Aman</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-3 h-3 rounded bg-red-200 border border-red-400"></span>
              <span>Slot Merah = Guru Bentrok</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-3 h-3 rounded bg-amber-400 border border-amber-500"></span>
              <span>Kuning = Jam Terpilih</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
          {/* Subjects Legend */}
          <div>
            <h4 className="font-bold text-slate-700 border-b border-slate-200 pb-1 mb-2">
              KODE MATA PELAJARAN:
            </h4>
            <div className="grid grid-cols-1 gap-1 text-[11px]">
              {subjects.map(s => (
                <div key={s.id} className="flex items-center space-x-2">
                  <span
                    className="w-6 text-center font-bold text-white rounded text-[10px] py-0.5 shadow-2xs"
                    style={{ backgroundColor: s.color }}
                  >
                    {s.code}
                  </span>
                  <span className="text-slate-700 font-medium">{s.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Teachers Legend (Part 1 & 2) */}
          <div className="lg:col-span-2">
            <h4 className="font-bold text-slate-700 border-b border-slate-200 pb-1 mb-2">
              KODE GURU:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
              {teachers.map(t => (
                <div key={t.id} className="flex items-center space-x-2">
                  <span className="w-5 text-right font-bold text-slate-500 text-[10px]">
                    {t.code}.
                  </span>
                  <span className="text-slate-800 font-medium truncate">
                    {t.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Click to Edit Cell / Consecutive Blocks */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">
                  Atur Jam Pelajaran
                </h3>
                <p className="text-xs text-slate-500">
                  {classMap.get(editingSlot.classId)?.name} • {editingSlot.day} Jam ke-{editingSlot.period}
                </p>
              </div>
              <button
                onClick={() => setEditingSlot(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 space-y-4 text-xs">
              {/* Conflict warning if detected */}
              {selectedTeacherId && (
                (() => {
                  const check = isTeacherFree(selectedTeacherId, editingSlot.day, editingSlot.period, editingSlot.classId);
                  if (!check.isFree) {
                    return (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start space-x-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                        <span className="font-semibold text-[11px]">
                          Peringatan: Guru ini sudah mengajar di kelas {check.clashingClassNames.join(', ')} pada {editingSlot.day} Jam ke-{editingSlot.period}!
                        </span>
                      </div>
                    );
                  }
                  return (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center space-x-2 text-[11px] font-semibold">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Guru bebas & siap mengajar di jam ini (tanpa bentrok).</span>
                    </div>
                  );
                })()
              )}

              {/* Subject Selection */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Pilih Mata Pelajaran
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={e => handleModalSubjectSelect(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-semibold"
                >
                  <option value="">-- Kosongkan Mata Pelajaran --</option>
                  {subjects.map(s => {
                    const currentCls = classMap.get(editingSlot.classId);
                    const classSubjAsgs = assignments.filter(a => a.classId === editingSlot.classId && a.subjectId === s.id);
                    const alloc = classSubjAsgs.length > 0
                      ? classSubjAsgs.reduce((sum, a) => sum + (a.totalJp || 0), 0)
                      : (s ? getSubjectJpForGrade(s, currentCls?.grade) : 3);
                    const placed = schedule.filter(
                      it => it.classId === editingSlot.classId && it.subjectId === s.id && !it.isSpecial
                    ).length;
                    const rem = alloc - placed;
                    const statusText = rem <= 0 ? `(Penuh: ${placed}/${alloc} JP)` : `(Sisa ${rem}/${alloc} JP)`;

                    return (
                      <option key={s.id} value={s.id}>
                        {s.code}. {s.name} — {statusText}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Deteksi Alokasi Waktu Kelas Real-Time */}
              {selectedSubjectId && editingSlot && (
                (() => {
                  const currentCls = classMap.get(editingSlot.classId);
                  const s = subjectMap.get(selectedSubjectId);
                  const classSubjAsgs = assignments.filter(a => a.classId === editingSlot.classId && a.subjectId === selectedSubjectId);
                  const alloc = classSubjAsgs.length > 0
                    ? classSubjAsgs.reduce((sum, a) => sum + (a.totalJp || 0), 0)
                    : (s ? getSubjectJpForGrade(s, currentCls?.grade) : 3);
                  const placedWithoutSlot = schedule.filter(
                    it => it.classId === editingSlot.classId && it.subjectId === selectedSubjectId && !it.isSpecial && it.id !== editingSlot.currentItem?.id
                  ).length;
                  const projectedTotal = placedWithoutSlot + modalBlockCount;
                  const isExceeded = projectedTotal > alloc;
                  const isExact = projectedTotal === alloc;

                  if (isExceeded) {
                    return (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 space-y-1 text-xs">
                        <div className="flex items-center space-x-1.5 font-bold">
                          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                          <span>Peringatan Kelebihan Alokasi Waktu!</span>
                        </div>
                        <p className="text-[11px] leading-relaxed">
                          Alokasi <strong>{s?.name}</strong> di kelas <strong>{currentCls?.name}</strong> adalah <strong>{alloc} JP</strong>. Di kelas ini sudah terisi <strong>{placedWithoutSlot} JP</strong>. Jika ditambah <strong>{modalBlockCount} JP</strong>, akan menjadi <strong>{projectedTotal} JP (Kelebihan {projectedTotal - alloc} JP)</strong>.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-[11px] font-semibold">
                      <div className="flex items-center space-x-1.5">
                        <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Alokasi {currentCls?.name}: {alloc} JP per minggu</span>
                      </div>
                      <span className="font-bold">
                        {projectedTotal}/{alloc} JP {isExact ? '(Pas)' : `(Sisa ${alloc - projectedTotal} JP)`}
                      </span>
                    </div>
                  );
                })()
              )}

              {/* Teacher Selection */}
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Pilih Guru Pengajar
                </label>
                <select
                  value={selectedTeacherId}
                  onChange={e => setSelectedTeacherId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs"
                >
                  <option value="">-- Kosongkan Guru --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.code}. {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Multi-JP block option */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-700 font-bold">
                    Jumlah Jam Sekaligus (Blok Jam Berurutan)
                  </label>
                  <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Otomatis Alokasi: {modalBlockCount} JP
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map(cnt => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setModalBlockCount(cnt)}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition ${
                        modalBlockCount === cnt
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {cnt} JP
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleClearModal}
                  className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-xl font-semibold transition"
                >
                  Kosongkan Slot
                </button>

                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingSlot(null)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-semibold transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-sm"
                  >
                    Simpan {modalBlockCount} JP Sekaligus
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Reset Jadwal & Mulai dari Awal */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-400">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">
                    Reset Jadwal Pelajaran
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Opsi untuk memulai penyusunan jadwal dari awal
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="text-slate-400 hover:text-white text-base font-bold transition p-1"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 text-xs">
              {/* Safety notice */}
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 text-emerald-900">
                <div className="flex items-center space-x-1.5 font-bold text-xs text-emerald-800">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>Data Master Anda Tetap Aman:</span>
                </div>
                <p className="text-[11px] text-emerald-700 leading-relaxed">
                  Semua <strong>34 Guru</strong>, <strong>20 Mapel</strong>, dan <strong>17 Rombel</strong> tetap tersimpan aman. Kegiatan rutin <em>Upacara Bendera (Senin Jam 1)</em> tetap dipertahankan, sedangkan seluruh jam lainnya dapat disusun dari nol.
                </p>
              </div>

              {/* Action Choices */}
              <div className="space-y-3 pt-1">
                {/* Choice 1: Start From Scratch */}
                <div className="p-4 rounded-xl border-2 border-rose-200 bg-rose-50/50 hover:bg-rose-50 transition space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs flex items-center space-x-1.5">
                      <FileX2 className="w-4 h-4 text-rose-600" />
                      <span>1. Kosongkan Seluruh Jam (Mulai dari Nol)</span>
                    </span>
                    <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">
                      Direkomendasikan
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Menghapus seluruh mata pelajaran di tabel 17 kelas sehingga matriks menjadi bersih. Anda bisa leluasa menyusun jadwal baru menggunakan <strong>Kuas Penempel</strong>, <strong>Auto-Generate</strong>, atau klik sel secara bertahap.
                  </p>
                  <div className="pt-1">
                    <button
                      onClick={() => {
                        clearSchedule();
                        setIsResetModalOpen(false);
                        showToast('Jadwal berhasil dikosongkan. Anda dapat mulai menyusun dari awal!', 'success');
                      }}
                      className="w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs transition shadow-sm flex items-center justify-center space-x-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Kosongkan Jadwal & Mulai Susun Baru</span>
                    </button>
                  </div>
                </div>

                {/* Choice 2: Restore Original Template */}
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/70 transition space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-xs flex items-center space-x-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <span>2. Muat Ulang Jadwal Standar SMAN 1 Lasolo</span>
                    </span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 font-medium px-2 py-0.5 rounded-full">
                      Preset Acuan
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Mengembalikan susunan jam pelajaran penuh sesuai dokumen jadwal asli SMAN 1 Lasolo Tahun Ajaran 2026/2027.
                  </p>
                  <div className="pt-1">
                    <button
                      onClick={() => {
                        restoreOriginalSchedule();
                        setIsResetModalOpen(false);
                        showToast('Jadwal standar SMAN 1 Lasolo berhasil dimuat ulang!', 'success');
                      }}
                      className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs transition shadow-xs flex items-center justify-center space-x-2"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Muat Ulang Jadwal Asli SMAN 1 Lasolo</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Undo hint */}
              <p className="text-[10px] text-slate-400 text-center pt-1">
                💡 Tidak perlu khawatir salah klik, aksi ini dapat langsung dibatalkan dengan tombol <strong>Batalkan (Undo / Ctrl + Z)</strong>.
              </p>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-100 font-bold transition text-xs"
              >
                Tutup / Batal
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
                      showToast(
                        `Berhasil! Mapel ${subjectMap.get(resolvingDuplicate.subjectId)?.name} di kelas ${classMap.get(resolvingDuplicate.classId)?.name} kini tunggal diampu oleh ${teacherMap.get(chosenTeacherId)?.name}`,
                        'success'
                      );
                    } else {
                      resolveDuplicateAssignment(resolvingDuplicate.classId, resolvingDuplicate.subjectId, '', 'split', splitJps);
                      showToast(
                        `Pembagian jam guru berhasil diperbarui!`,
                        'success'
                      );
                    }
                    setResolvingDuplicate(null);
                  }}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-sm"
                >
                  Simpan & Sinkronkan Jadwal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
