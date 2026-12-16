import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Subject, getSubjectJpForGrade } from '../types';
import { BookOpen, Plus, Search, Edit2, Trash2, Info, Check, Sparkles, AlertTriangle } from 'lucide-react';

export const SubjectsView: React.FC = () => {
  const { subjects, addSubject, updateSubject, deleteSubject, schedule } = useApp();
  const [search, setSearch] = useState('');
  const [editingSubj, setEditingSubj] = useState<Subject | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'umum' | 'pilihan' | 'kejuruan' | 'muatan_lokal' | 'bk'>('umum');
  const [color, setColor] = useState('#10b981');
  const [jpGradeX, setJpGradeX] = useState<number>(3);
  const [jpGradeXI, setJpGradeXI] = useState<number>(5);
  const [jpGradeXII, setJpGradeXII] = useState<number>(5);
  const [allowSplit, setAllowSplit] = useState<boolean>(true);
  const [splitPattern, setSplitPattern] = useState<'auto' | '2+2' | '3+2' | '2+1' | 'single'>('auto');

  // Deteksi kode mapel duplikat
  const duplicateCodes = useMemo(() => {
    const counts = new Map<string, number>();
    subjects.forEach(s => {
      const c = s.code.toUpperCase();
      counts.set(c, (counts.get(c) || 0) + 1);
    });
    return new Set(Array.from(counts.entries()).filter(([_, cnt]) => cnt > 1).map(([c]) => c));
  }, [subjects]);

  const filteredSubjects = subjects.filter(
    s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase())
  );

  const openCreateModal = () => {
    setEditingSubj(null);
    setCode('');
    setName('');
    setCategory('umum');
    setColor('#10b981');
    setJpGradeX(3);
    setJpGradeXI(5);
    setJpGradeXII(5);
    setAllowSplit(true);
    setSplitPattern('auto');
    setIsModalOpen(true);
  };

  const openEditModal = (s: Subject) => {
    setEditingSubj(s);
    setCode(s.code);
    setName(s.name);
    setCategory(s.category);
    setColor(s.color);
    setJpGradeX(s.jpGradeX ?? s.defaultJp);
    setJpGradeXI(s.jpGradeXI ?? s.defaultJp);
    setJpGradeXII(s.jpGradeXII ?? s.defaultJp);
    setAllowSplit(s.allowSplit !== false);
    setSplitPattern(s.splitPattern || 'auto');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const cleanName = name.trim();
    if (!cleanCode || !cleanName) return;

    // Validasi pencegahan kode mapel duplikat
    const duplicateCode = subjects.find(
      s => s.code.toUpperCase() === cleanCode && (!editingSubj || s.id !== editingSubj.id)
    );
    if (duplicateCode) {
      alert(`Kode mata pelajaran "${cleanCode}" sudah digunakan oleh mapel "${duplicateCode.name}"!\nHarap gunakan kode yang berbeda untuk menghindari kebingungan kuas mapel di jadwal.`);
      return;
    }

    const baseDefaultJp = jpGradeX || jpGradeXI || 3;

    if (editingSubj) {
      updateSubject({
        ...editingSubj,
        code: cleanCode,
        name: cleanName,
        category,
        color,
        defaultJp: baseDefaultJp,
        jpGradeX,
        jpGradeXI,
        jpGradeXII,
        allowSplit,
        splitPattern
      });
    } else {
      addSubject({
        code: cleanCode,
        name: cleanName,
        category,
        color,
        defaultJp: baseDefaultJp,
        jpGradeX,
        jpGradeXI,
        jpGradeXII,
        allowSplit,
        splitPattern
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (s: Subject) => {
    if (window.confirm(`Hapus mata pelajaran ${s.code} - ${s.name}?`)) {
      deleteSubject(s.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <span>Mata Pelajaran & Alokasi JP Tiap Jenjang</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Pengaturan alokasi waktu mata pelajaran per tingkatan: Kelas X (Fase E) dan Kelas XI & XII (Fase F).
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Mapel</span>
        </button>
      </div>

      {/* Info Callout for Grade Allocation Difference */}
      <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-start space-x-3 text-xs text-emerald-900">
        <Info className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Perbedaan Alokasi Waktu per Jenjang (Kurikulum Merdeka):</strong>
          <span className="text-emerald-800 block mt-0.5">
            Mata pelajaran IPA/IPS di <strong>Kelas 10 (Fase E)</strong> dialokasikan <strong>3 JP/minggu</strong> (Dasar), sedangkan di <strong>Kelas 11 & 12 (Peminatan Fase F)</strong> dialokasikan <strong>5 JP/minggu</strong>. Sistem akan otomatis menerapkan alokasi yang tepat saat penugasan guru dan penyusunan jadwal!
          </span>
        </div>
      </div>

      {/* Peringatan jika terdeteksi kode ganda */}
      {duplicateCodes.size > 0 && (
        <div className="p-3.5 bg-rose-50 border border-rose-300 rounded-xl flex items-start space-x-3 text-xs text-rose-900 shadow-2xs">
          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="block font-bold">Peringatan: Terdeteksi Kode Mata Pelajaran Ganda!</strong>
            <span className="text-rose-800 block mt-0.5">
              Kode mapel berikut digunakan lebih dari 1 mata pelajaran: <strong>{Array.from(duplicateCodes).join(', ')}</strong>. Hal ini dapat menimbulkan duplikasi kuas mapel di jadwal master. Silakan ubah kode mapel agar masing-masing memiliki kode unik.
            </span>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Cari kode atau nama mata pelajaran..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition shadow-sm"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 border-collapse">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 w-16 text-center">Kode</th>
                <th className="py-3 px-4">Nama Mata Pelajaran</th>
                <th className="py-3 px-4">Kelompok</th>
                <th className="py-3 px-3 text-center bg-emerald-50/50">Kelas X (Fase E)</th>
                <th className="py-3 px-3 text-center bg-teal-50/50">Kelas XI (Fase F)</th>
                <th className="py-3 px-3 text-center bg-blue-50/50">Kelas XII (Fase F)</th>
                <th className="py-3 px-4 text-center">Di Jadwal</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredSubjects.map(s => {
                const totalInSchedule = schedule.filter(it => it.subjectId === s.id).length;
                const jpX = s.jpGradeX ?? s.defaultJp;
                const jpXI = s.jpGradeXI ?? s.defaultJp;
                const jpXII = s.jpGradeXII ?? s.defaultJp;

                return (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 text-center">
                      <span
                        className="inline-flex items-center justify-center min-w-[32px] px-2 py-1 rounded-md text-white font-bold text-xs shadow-xs"
                        style={{ backgroundColor: s.color }}
                      >
                        {s.code}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-800">
                      <div className="flex items-center space-x-2">
                        <span>{s.name}</span>
                        {s.allowSplit !== false && (jpX >= 4 || jpXI >= 4 || jpXII >= 4) && (
                          <span
                            className="inline-flex items-center text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-800 border border-indigo-200"
                            title="Alokasi jam dipecah ke 2 hari berbeda (misal 2+2 JP atau 3+2 JP) agar tidak menumpuk"
                          >
                            🔀 Pecah Hari
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="capitalize px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                        {s.category === 'umum' ? 'Wajib / Umum' : s.category === 'pilihan' ? 'Pilihan Peminatan' : s.category.toUpperCase()}
                      </span>
                    </td>

                    {/* Grade X */}
                    <td className="py-3 px-3 text-center font-bold text-emerald-800 bg-emerald-50/30">
                      <span className="px-2 py-0.5 bg-emerald-100/70 rounded-md">
                        {jpX > 0 ? `${jpX} JP` : '-'}
                      </span>
                    </td>

                    {/* Grade XI */}
                    <td className="py-3 px-3 text-center font-bold text-teal-800 bg-teal-50/30">
                      <span className="px-2 py-0.5 bg-teal-100/70 rounded-md">
                        {jpXI > 0 ? `${jpXI} JP` : '-'}
                      </span>
                    </td>

                    {/* Grade XII */}
                    <td className="py-3 px-3 text-center font-bold text-blue-800 bg-blue-50/30">
                      <span className="px-2 py-0.5 bg-blue-100/70 rounded-md">
                        {jpXII > 0 ? `${jpXII} JP` : '-'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center font-bold text-slate-700">
                      {totalInSchedule} JP
                    </td>

                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => openEditModal(s)}
                        className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                        title="Edit Alokasi Mapel"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(s)}
                        className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                        title="Hapus Mapel"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">
                {editingSubj ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-1">
                  <label className="block text-slate-600 font-semibold mb-1">Kode</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: K"
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-center font-bold"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-slate-600 font-semibold mb-1">Nama Mata Pelajaran</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Fisika"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Kelompok</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="umum">Umum / Wajib</option>
                    <option value="pilihan">Pilihan Peminatan</option>
                    <option value="muatan_lokal">Muatan Lokal</option>
                    <option value="bk">Bimbingan & Konseling</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Warna Label</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={color}
                      onChange={e => setColor(e.target.value)}
                      className="w-9 h-9 rounded-lg border border-slate-200 cursor-pointer p-0.5"
                    />
                    <span className="font-mono text-slate-500 text-xs">{color}</span>
                  </div>
                </div>
              </div>

              {/* Dedicated Section: Alokasi JP per Jenjang */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <span className="block font-bold text-slate-800 text-xs">
                  Alokasi Waktu per Jenjang (JP / Minggu):
                </span>
                <p className="text-[11px] text-slate-500">
                  Tentukan alokasi jam untuk masing-masing tingkatan kelas secara terpisah:
                </p>

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="bg-white p-2.5 rounded-lg border border-emerald-200 text-center">
                    <span className="block text-[11px] font-bold text-emerald-800 mb-1">
                      Kelas 10 (Fase E)
                    </span>
                    <div className="flex items-center justify-center space-x-1">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        required
                        value={jpGradeX}
                        onChange={e => setJpGradeX(parseInt(e.target.value, 10) || 0)}
                        className="w-14 px-2 py-1 border border-slate-200 rounded font-bold text-center text-xs"
                      />
                      <span className="text-slate-500 font-medium">JP</span>
                    </div>
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-teal-200 text-center">
                    <span className="block text-[11px] font-bold text-teal-800 mb-1">
                      Kelas 11 (Fase F)
                    </span>
                    <div className="flex items-center justify-center space-x-1">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        required
                        value={jpGradeXI}
                        onChange={e => setJpGradeXI(parseInt(e.target.value, 10) || 0)}
                        className="w-14 px-2 py-1 border border-slate-200 rounded font-bold text-center text-xs"
                      />
                      <span className="text-slate-500 font-medium">JP</span>
                    </div>
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-blue-200 text-center">
                    <span className="block text-[11px] font-bold text-blue-800 mb-1">
                      Kelas 12 (Fase F)
                    </span>
                    <div className="flex items-center justify-center space-x-1">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        required
                        value={jpGradeXII}
                        onChange={e => setJpGradeXII(parseInt(e.target.value, 10) || 0)}
                        className="w-14 px-2 py-1 border border-slate-200 rounded font-bold text-center text-xs"
                      />
                      <span className="text-slate-500 font-medium">JP</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dedicated Section: Pemecahan Pertemuan Mapel Besar (Anti-Menumpuk) */}
              <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-950 text-xs flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Distribusi Pertemuan (Anti-Menumpuk di 1 Hari)</span>
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${allowSplit ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-700'}`}>
                    {allowSplit ? 'Pecah Hari Aktif' : 'Disatukan'}
                  </span>
                </div>
                <p className="text-[11px] text-indigo-900/80 leading-relaxed">
                  Jika alokasi jam mapel ini besar (misal 4 JP atau 5 JP), alokasi waktunya dapat dibagi ke hari yang berbeda (contoh: 2+2 JP atau 3+2 JP) agar siswa tidak jenuh.
                </p>

                <label className="flex items-center space-x-2.5 cursor-pointer pt-1 select-none">
                  <input
                    type="checkbox"
                    checked={allowSplit}
                    onChange={e => setAllowSplit(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                  />
                  <span className="font-semibold text-slate-800 text-xs">
                    Izinkan dan bagi alokasi mapel ini ke hari yang berbeda
                  </span>
                </label>

                {allowSplit && (
                  <div className="pt-2 border-t border-indigo-200/60 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Pola Pemecahan Pertemuan</label>
                      <select
                        value={splitPattern}
                        onChange={e => setSplitPattern(e.target.value as any)}
                        className="w-full px-2 py-1.5 bg-white border border-indigo-200 rounded-lg font-semibold text-slate-800"
                      >
                        <option value="auto">Otomatis (4 JP → 2+2, 5 JP → 3+2)</option>
                        <option value="2+2">2 JP + 2 JP (Untuk 4 JP)</option>
                        <option value="3+2">3 JP + 2 JP (Untuk 5 JP)</option>
                        <option value="2+1">2 JP + 1 JP (Untuk 3 JP)</option>
                      </select>
                    </div>

                    <div className="bg-white/80 p-2 rounded-lg border border-indigo-100 flex items-center text-[10px] text-slate-600">
                      <span>
                        Jadwal otomatis akan menempatkan pecahan jam pada 2 hari yang berbeda.
                      </span>
                    </div>
                  </div>
                )}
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
                  Simpan Mapel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
