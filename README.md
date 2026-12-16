# Aplikasi Perangkat Kerja Wakasek Kurikulum & Penjadwalan Pelajaran
**SMA Negeri 1 Lasolo — Semester Ganjil Tahun Pelajaran 2026/2027**

Aplikasi khusus dan mandiri untuk membantu Wakil Kepala Sekolah Bidang Kurikulum dalam menyusun jadwal pelajaran, membagi beban kerja guru (standar 24 JP sertifikasi), mengelola guru piket harian / substitusi, serta mencetak dokumen resmi sekolah.

---

### ✨ Keunggulan & Fitur Utama:
1. **100% Permanen & Bebas Biaya**:
   - Berjalan mandiri di laptop/komputer tanpa batasan masa uji coba (trial) atau langganan bulanan.
   - Bekerja secara offline tanpa perlu koneksi internet.

2. **Preloaded Data SMAN 1 Lasolo 2026/2027**:
   - **34 Guru Lengkap**: Dilengkapi Kode Guru (1 s/d 34), NIP, nama lengkap beserta gelar akademik.
   - **20 Mata Pelajaran**: Dilengkapi Kode Mapel (A s/d S), kategori umum/pilihan Kurikulum Merdeka, dan kode warna.
   - **17 Rombongan Belajar (Rombel)**: Kelas X.A s/d X.E (Fase E), Kelas XI.A s/d XI.F (Fase F), Kelas XII.A s/d XII.F (Fase F).
   - **Jadwal Asli Terisi**: Matriks jadwal asli dari dokumen sekolah sudah terisi penuh dan siap diedit/disesuaikan.

3. **Pilihan Format Hari Kerja (5 Hari Full Day vs 6 Hari Normal)**:
   - **Full Day School (5 Hari Kerja: Senin - Jumat)**: Senin - Kamis 9 JP (07.15 - 15.05 WITA), Jumat 8 JP (07.15 - 15.15 WITA dengan jeda Sholat Jumat panjang), Sabtu libur KBM.
   - **Reguler / Normal (6 Hari Kerja: Senin - Sabtu)**: Senin - Kamis & Sabtu 8 JP (07.15 - 13.45 WITA), Jumat 5 JP (07.30 - 11.30 WITA).
   - Dilengkapi fitur **Auto-Rebalance** cerdas yang otomatis mendistribusikan jam pelajaran saat berpindah format tanpa menghilangkan alokasi mapel kelas.
   - Terdapat quick switcher format langsung di Jadwal Master maupun di menu Pengaturan.

4. **Menu Manajemen Jadwal Piket Guru & Jurnal Harian**:
   - **Jadwal Piket Mingguan**: Pembagian guru piket Senin s.d. Jumat/Sabtu dengan peran spesifik (Koordinator Piket, Piket Gerbang & 5S, Piket KBM & Monitoring Kelas, Piket Pelayanan Tamu & Izin, Anggota Piket).
   - **Indikator Beban Mengajar Harian**: Otomatis mendeteksi beban JP mengajar guru di hari piketnya (🟢 0 JP - Hari Bebas, 🔵 Ringan, 🟡 Sedang, 🟠 Padat).
   - **Susun Otomatis Jadwal Piket (Smart Free-Time Scheduler)**: Membagi guru ke hari di mana mereka memiliki jam mengajar kosong atau paling sedikit.
   - **Buku Jurnal Piket Harian**: Pencatatan keterlaksanaan KBM, kondisi sekolah, data siswa terlambat/izin, serta penanganan kelas kosong.
   - **Cetak Lembar SK Piket Resmi**: Format dokumen resmi lengkap dengan Kop Sekolah, nomor SK, tabel piket, rincian SOP 5 butir tugas piket, dan tanda tangan Kepala Sekolah & Wakasek Kurikulum.

5. **Deteksi Bentrok Otomatis (Realtime Anti-Clash)**:
   - Guru yang dijadwalkan mengajar di 2 kelas berbeda pada jam yang sama akan langsung diberi tanda highlight merah menyala dengan rincian kelas mana yang bentrok.
   - Pengecekan otomatis saat memilih guru di setiap jam pelajaran dan hanya mengevaluasi hari-hari aktif.

6. **Algoritma Auto-Generate**:
   - Fitur otomatis untuk menyusun slot kosong tanpa bentrok dengan 1 klik yang adaptif terhadap format 5 hari maupun 6 hari.

7. **Multi-View Timetable Interaktif**:
   - **Jadwal Master**: Tampilan matriks penuh 17 kelas x hari kerja aktif persis format resmi sekolah.
   - **Sorot Guru (Spotlight)**: Klik untuk melihat persebaran jam mengajar satu guru tertentu di seluruh kelas.
   - **Jadwal per Kelas**: Tampilan tabel jadwal per rombel untuk dicetak dan ditempel di ruang kelas.
   - **Jadwal per Guru**: Slip jadwal personal guru untuk pegangan mengajar dan melihat jam bebas.

8. **SK Pembagian Tugas Mengajar & Monitoring 24 JP**:
   - Rekapitulasi otomatis beban jam tatap muka setiap guru.
   - Indikator status kelayakan sertifikasi (Memenuhi $\ge 24$ JP atau Kurang $< 24$ JP).

9. **Tabel Substitusi Guru Izin / Inval**:
   - Pencatatan izin guru (Sakit, Izin, Dinas Luar).
   - **Rekomendasi Cerdas**: Otomatis mendeteksi guru mana saja yang sedang memiliki **jam kosong (free period)** pada jam tersebut untuk ditugaskan sebagai guru pengganti.

10. **Cetak Resmi & Ekspor Excel**:
    - Format cetak A3 / F4 Landscape sesuai standar dokumen resmi SMAN 1 Lasolo (lengkap dengan Legenda Kode Mapel, Kode Guru, Jam Belajar, dan Kolom Tanda Tangan Kepala Sekolah Surasdin, S.Pd., M.M).
    - Ekspor 1-klik ke format Microsoft Excel (.xlsx) yang dinamis mengikuti format 5 hari atau 6 hari.
    - Backup & Restore data JSON ke penyimpanan lokal.

---

### 🚀 Cara Menjalankan Aplikasi:

1. **Cara Cepat (1 Klik)**:
   - Cukup klik ganda (double-click) file: **`JALANKAN_APLIKASI.bat`**
   - Aplikasi akan otomatis berjalan dan membuka browser di `http://localhost:3000`.

2. **Atau melalui Terminal / PowerShell**:
   ```bash
   npm run dev
   ```
