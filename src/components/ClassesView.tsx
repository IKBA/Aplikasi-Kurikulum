import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ClassGroup } from '../types';
import { GraduationCap, Plus, Edit2, Trash2 } from 'lucide-react';

export const ClassesView: React.FC = () => {
  const { classes, addClass, updateClass, deleteClass, teachers, schedule } = useApp();
  const [selectedGrade, setSelectedGrade] = useState<'ALL' | 'X' | 'XI' | 'XII'>('ALL');
  const [editingClass, setEditingClass] = useState<ClassGroup | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<'X' | 'XI' | 'XII'>('X');
  const [roomName, setRoomName] = useState('');
  const [homeroomTeacherId, setHomeroomTeacherId] = useState('');

  const filteredClasses = classes.filter(
    c => selectedGrade === 'ALL' || c.grade === selectedGrade
  );

  const openCreateModal = () => {
    setEditingClass(null);
    setName('');
    setGrade('X');
    setRoomName('');
    setHomeroomTeacherId('');
    setIsModalOpen(true);
  };

  const openEditModal = (c: ClassGroup) => {
    setEditingClass(c);
    setName(c.name);
    setGrade(c.grade);
    setRoomName(c.roomName || '');
    setHomeroomTeacherId(c.homeroomTeacherId || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingClass) {
      updateClass({
        ...editingClass,
        name: name.trim(),
        grade,
        roomName: roomName.trim(),
        homeroomTeacherId: homeroomTeacherId || undefined
      });
    } else {
      addClass({
        name: name.trim(),
        grade,
        roomName: roomName.trim(),
        homeroomTeacherId: homeroomTeacherId || undefined
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (c: ClassGroup) => {
    if (window.confirm(`Hapus kelas ${c.name}? Seluruh jadwal untuk kelas ini juga akan terhapus.`)) {
      deleteClass(c.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
            <GraduationCap className="w-5 h-5 text-emerald-600" />
            <span>Rombongan Belajar (Rombel) & Ruang</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Daftar 17 rombongan belajar Fase E (Kelas X) dan Fase F (Kelas XI & XII).
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kelas</span>
        </button>
      </div>

      {/* Grade Filter Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 pb-2 text-xs font-bold">
        {[
          { id: 'ALL', label: `Semua Kelas (${classes.length})` },
          { id: 'X', label: `Kelas X / Fase E (${classes.filter(c => c.grade === 'X').length})` },
          { id: 'XI', label: `Kelas XI / Fase F (${classes.filter(c => c.grade === 'XI').length})` },
          { id: 'XII', label: `Kelas XII / Fase F (${classes.filter(c => c.grade === 'XII').length})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedGrade(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-lg transition ${
              selectedGrade === tab.id
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Class Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredClasses.map(c => {
          const filledSlots = schedule.filter(
            s => s.classId === c.id && ((s.subjectId && s.teacherId) || s.isSpecial)
          ).length;
          const homeroom = teachers.find(t => t.id === c.homeroomTeacherId);

          return (
            <div
              key={c.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 hover:border-emerald-400 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-base font-extrabold text-slate-800 bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {c.name}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    Tingkat {c.grade}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-slate-600 mt-2">
                  <p>
                    <span className="text-slate-400">Ruangan:</span>{' '}
                    <span className="font-semibold text-slate-700">{c.roomName || 'Kelas Tetap'}</span>
                  </p>
                  <p className="truncate">
                    <span className="text-slate-400">Wali Kelas:</span>{' '}
                    <span className="font-semibold text-slate-700">
                      {homeroom ? homeroom.name : '-'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-emerald-700 font-bold text-[11px]">
                  {filledSlots} JP Terisi
                </span>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => openEditModal(c)}
                    className="p-1 text-slate-400 hover:text-emerald-600 rounded transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(c)}
                    className="p-1 text-slate-400 hover:text-red-600 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">
                {editingClass ? 'Edit Rombongan Belajar' : 'Tambah Rombel Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Nama Kelas</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: X.A"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Tingkatan</label>
                  <select
                    value={grade}
                    onChange={e => setGrade(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="X">Kelas X (Fase E)</option>
                    <option value="XI">Kelas XI (Fase F)</option>
                    <option value="XII">Kelas XII (Fase F)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Nama Ruang Kelas</label>
                <input
                  type="text"
                  placeholder="Contoh: Ruang 01 / Lab Komputer"
                  value={roomName}
                  onChange={e => setRoomName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Wali Kelas</label>
                <select
                  value={homeroomTeacherId}
                  onChange={e => setHomeroomTeacherId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  <option value="">-- Pilih Wali Kelas (Opsional) --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.code}. {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-sm"
                >
                  Simpan Kelas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
