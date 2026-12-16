import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Teacher } from '../types';
import {
  Users,
  Plus,
  Search,
  Edit2,
  Trash2,
  Phone,
  Award,
  CheckCircle,
  CheckCircle2,
  AlertCircle,
  ArrowUpDown,
  Sparkles,
  Briefcase
} from 'lucide-react';

export const TeachersView: React.FC = () => {
  const {
    teachers,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    renumberTeacherCodes,
    schedule,
    getTeacherWorkload,
    setActiveTab
  } = useApp();
  const [search, setSearch] = useState('');
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [degree, setDegree] = useState('');
  const [nip, setNip] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState<number>(1);

  // Always keep teachers sorted by code sequentially
  const sortedTeachers = useMemo(() => {
    return [...teachers].sort((a, b) => a.code - b.code);
  }, [teachers]);

  const filteredTeachers = sortedTeachers.filter(
    t =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.code.toString().includes(search) ||
      (t.nip && t.nip.includes(search))
  );

  const openCreateModal = () => {
    setEditingTeacher(null);
    setName('');
    setDegree('');
    setNip('');
    setPhone('');
    const nextCode = teachers.length > 0 ? Math.max(...teachers.map(t => t.code)) + 1 : 1;
    setCode(nextCode);
    setIsModalOpen(true);
  };

  const openEditModal = (t: Teacher) => {
    setEditingTeacher(t);
    setName(t.name);
    setDegree(t.degree || '');
    setNip(t.nip || '');
    setPhone(t.phone || '');
    setCode(t.code);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingTeacher) {
      updateTeacher({
        ...editingTeacher,
        name: name.trim(),
        degree: degree.trim(),
        nip: nip.trim(),
        phone: phone.trim(),
        code
      });
      setNotice(`Data guru ${name.trim()} berhasil diperbarui!`);
    } else {
      addTeacher({
        name: name.trim(),
        degree: degree.trim(),
        nip: nip.trim(),
        phone: phone.trim(),
        code
      });
      setNotice(`Guru baru ${name.trim()} berhasil ditambahkan dengan Kode ${code}!`);
    }
    setTimeout(() => setNotice(null), 3500);
    setIsModalOpen(false);
  };

  const handleDelete = (t: Teacher) => {
    if (
      window.confirm(
        `Hapus guru "${t.name}" (Kode ${t.code})?\n\n` +
        `Nomor kode seluruh guru lainnya akan otomatis disesuaikan agar tetap berurutan rapi (1 s.d. ${teachers.length - 1}). Jam mengajar guru ini di jadwal juga akan dibersihkan.`
      )
    ) {
      deleteTeacher(t.id);
      setNotice(`Guru "${t.name}" berhasil dihapus. Nomor kode guru telah disesuaikan berurutan (1 s.d. ${teachers.length - 1}).`);
      setTimeout(() => setNotice(null), 4000);
    }
  };

  const handleRenumberCodes = () => {
    if (
      window.confirm(
        `Susun ulang nomor kode seluruh (${teachers.length}) guru agar berurutan rapi dari 1 s.d. ${teachers.length}?`
      )
    ) {
      renumberTeacherCodes();
      setNotice(`Nomor kode seluruh guru berhasil dirapikan berurutan (1 s.d. ${teachers.length})!`);
      setTimeout(() => setNotice(null), 3500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notice */}
      {notice && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-700 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center space-x-2.5 text-xs font-bold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{notice}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
            <Users className="w-5 h-5 text-emerald-600" />
            <span>Data Guru & Beban Mengajar</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Kelola data guru dan nomor kode pengenal berurutan (1 s.d. {teachers.length}). Saat guru dihapus, kode otomatis menyesuaikan urutan.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleRenumberCodes}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
            title="Susun ulang semua nomor kode guru agar berurutan rapi dari 1 s.d. N"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span>Rapikan Kode (1 - {teachers.length})</span>
          </button>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Guru</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Cari nama guru, NIP, atau kode guru..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition shadow-sm"
        />
      </div>

      {/* Teacher Grid / Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 border-collapse">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 w-16 text-center">Kode</th>
                <th className="py-3 px-4">Nama Lengkap & Gelar</th>
                <th className="py-3 px-4">NIP</th>
                <th className="py-3 px-4 text-center">KBM (Mengajar)</th>
                <th className="py-3 px-4 text-center">Tugas Tambahan</th>
                <th className="py-3 px-4 text-center bg-slate-100/50">Total Beban</th>
                <th className="py-3 px-4 text-center">Status 24 JP</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredTeachers.map(t => {
                const wl = getTeacherWorkload(t.id);
                const kbmJp = wl?.kbmJp || 0;
                const additionalJp = wl?.additionalJp || 0;
                const totalJp = wl?.totalJp || 0;
                const meetsStandard = wl?.meetsStandard || false;
                const hasDuties = (wl?.duties?.length || 0) > 0;

                return (
                  <tr key={t.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 text-emerald-800 font-bold border border-emerald-200 text-xs">
                        {t.code}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 text-xs">{t.name}</div>
                      {t.degree && <span className="text-[11px] text-slate-400">{t.degree}</span>}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                      {t.nip || '-'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-bold text-slate-800 text-xs">{kbmJp}</span>
                      <span className="text-[11px] text-slate-400 ml-1">JP</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {hasDuties ? (
                        <button
                          onClick={() => setActiveTab('tugas-tambahan')}
                          className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold hover:bg-teal-100 transition"
                          title="Lihat rincian tugas tambahan di menu Tugas Tambahan"
                        >
                          <Briefcase className="w-3 h-3 text-teal-600" />
                          <span>+{additionalJp} JP ({wl?.duties.length})</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => setActiveTab('tugas-tambahan')}
                          className="text-[10px] text-slate-400 hover:text-teal-600 transition"
                        >
                          + Tambah
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center bg-slate-50/50">
                      <span className="font-black text-slate-900 text-xs">{totalJp}</span>
                      <span className="text-[11px] text-slate-400 ml-1">JP</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          meetsStandard
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {meetsStandard ? (
                          <>
                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                            <span>Memenuhi ({totalJp} JP)</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3 h-3 text-amber-600" />
                            <span>Kurang ({totalJp} / 24 JP)</span>
                          </>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => openEditModal(t)}
                        className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                        title="Edit Guru"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(t)}
                        className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                        title="Hapus Guru"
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
                {editingTeacher ? 'Edit Data Guru' : 'Tambah Guru Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-1">
                  <label className="block text-slate-600 font-semibold mb-1">Kode</label>
                  <input
                    type="number"
                    required
                    value={code}
                    onChange={e => setCode(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-center font-bold"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-slate-600 font-semibold mb-1">Nama Lengkap & Gelar</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Surasdin, S.Pd., M.M"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">NIP (Nomor Induk Pegawai)</label>
                <input
                  type="text"
                  placeholder="Contoh: 197309082000121003"
                  value={nip}
                  onChange={e => setNip(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">No. HP / WhatsApp (Opsional)</label>
                <input
                  type="text"
                  placeholder="Contoh: 08123456789"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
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
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
