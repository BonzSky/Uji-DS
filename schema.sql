-- Jalankan di Supabase > SQL Editor
create table titik_ukur (
  id int primary key, urutan int, grup text, kode text, nama text, acuan text, satuan text);
create table laporan (
  id uuid primary key default gen_random_uuid(),
  ultg text, lokasi_gi text, bay text, tanggal date,
  merk text, tipe text, teg_nom text, thn_buat int, thn_operasi int, no_seri text,
  catatan text, mgr_ultg text, pengawas text, pelaksana text,
  status text default 'draft', created_by uuid default auth.uid(), created_at timestamptz default now());
create table laporan_item (
  id uuid primary key default gen_random_uuid(),
  laporan_id uuid references laporan(id) on delete cascade,
  titik_ukur_id int references titik_ukur(id),
  prev_r numeric, prev_s numeric, prev_t numeric,
  awal_r numeric, awal_s numeric, awal_t numeric,
  tindakan text,
  akhir_r numeric, akhir_s numeric, akhir_t numeric,
  kesimpulan text,
  unique (laporan_id, titik_ukur_id));

alter table titik_ukur enable row level security;
alter table laporan enable row level security;
alter table laporan_item enable row level security;
create policy "auth all" on titik_ukur for all to authenticated using (true) with check (true);
create policy "auth all" on laporan for all to authenticated using (true) with check (true);
create policy "auth all" on laporan_item for all to authenticated using (true) with check (true);

insert into titik_ukur values
(1,1,'A. TAHANAN PENTANAHAN','','Tahanan Pentanahan grounding PMS','R < 1 Ω (terlepas dari struktur)','Ω'),
(2,2,'A. TAHANAN PENTANAHAN','','Tahanan Pentanahan PMS tanah','R < 1 Ω (terlepas dari struktur)','Ω'),
(3,3,'B. TAHANAN KONTAK','','Tahanan kontak pisau-pisau (PMS posisi masuk)','R ≤ 120% nilai pabrikan / FAT / komisioning','Ω'),
(4,4,'B. TAHANAN KONTAK','','Tahanan kontak klem-klem (PMS posisi masuk)','R ≤ 120% nilai pabrikan / FAT / komisioning','Ω'),
(5,5,'C. TAHANAN ISOLASI','','Terminal utama - body (base plate)','1 MΩ/1 kV','MΩ'),
(6,6,'D. TEGANGAN AC/DC','a.','Tegangan AC di MCB lemari kontrol PMS','85% < Vn < 110% (IEC 56-2 kl.17)','V'),
(7,7,'D. TEGANGAN AC/DC','b.','Tegangan DC di terminal lemari kontrol PMS','85% < Vn < 110% (IEC 56-2 kl.17)','V'),
(8,8,'E. PENGUKURAN MOTOR PENGGERAK PMS','a.','Arus running motor penggerak','','A'),
(9,9,'E. PENGUKURAN MOTOR PENGGERAK PMS','b.','Waktu buka PMS','','ms'),
(10,10,'E. PENGUKURAN MOTOR PENGGERAK PMS','c.','Waktu tutup PMS','','ms');
