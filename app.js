const sb = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
// Header: baris 9-12 pada Excel
const HDR = [['ultg','ULTG'],['lokasi_gi','Lokasi GI'],['bay','Bay'],['tanggal','Tanggal','date'],
 ['merk','Merk'],['tipe','Type'],['teg_nom','Teg. Nom'],['thn_buat','Thn Buat','number'],
 ['thn_operasi','Thn Operasi','number'],['no_seri','No. Seri (R/S/T)']];
const SIGN = [['mgr_ultg','Manager ULTG'],['pengawas','Pengawas Pekerjaan'],['pelaksana','Pelaksana Pekerjaan']];
const TITIK = [
 [1,'A. TAHANAN PENTANAHAN','','Tahanan Pentanahan grounding PMS','R < 1 Ω (terlepas dari struktur)','Ω'],
 [2,'A. TAHANAN PENTANAHAN','','Tahanan Pentanahan PMS tanah','R < 1 Ω (terlepas dari struktur)','Ω'],
 [3,'B. TAHANAN KONTAK','','Tahanan kontak pisau-pisau (PMS posisi masuk)','R ≤ 120% nilai pabrikan / FAT / komisioning','Ω'],
 [4,'B. TAHANAN KONTAK','','Tahanan kontak klem-klem (PMS posisi masuk)','R ≤ 120% nilai pabrikan / FAT / komisioning','Ω'],
 [5,'C. TAHANAN ISOLASI','','Terminal utama - body (base plate)','1 MΩ/1 kV','MΩ'],
 [6,'D. TEGANGAN AC/DC','a.','Tegangan AC di MCB lemari kontrol PMS','85% < Vn < 110% (IEC 56-2 kl.17)','V'],
 [7,'D. TEGANGAN AC/DC','b.','Tegangan DC di terminal lemari kontrol PMS','85% < Vn < 110% (IEC 56-2 kl.17)','V'],
 [8,'E. PENGUKURAN MOTOR PENGGERAK PMS','a.','Arus running motor penggerak','','A'],
 [9,'E. PENGUKURAN MOTOR PENGGERAK PMS','b.','Waktu buka PMS','','ms'],
 [10,'E. PENGUKURAN MOTOR PENGGERAK PMS','c.','Waktu tutup PMS','','ms']
].map(([id,grup,kode,nama,acuan,satuan])=>({id,grup,kode,nama,acuan,satuan}));
const titik = TITIK; let cur = {};
const show = id => ['login','list','form'].forEach(v => $('#'+v).classList.toggle('hide', v !== id));
const esc = v => v == null ? '' : String(v).replace(/"/g,'&quot;');

async function init() {
  const { data } = await sb.auth.getSession();
  if (!data.session) return show('login');
  $('#user').textContent = data.session.user.email;
  loadList();
}
$('#btnLogin').onclick = async () => {
  const { error } = await sb.auth.signInWithPassword({ email: $('#em').value, password: $('#pw').value });
  if (error) $('#lmsg').textContent = error.message; else init();
};
$('#btnOut').onclick = async () => { await sb.auth.signOut(); location.reload(); };
$('#btnNew').onclick = () => openForm();

async function loadList() {
  show('list');
  const { data } = await sb.from('laporan').select('*').order('tanggal', { ascending: false });
  $('#tbl').innerHTML = '<tr><th>Tanggal</th><th>Lokasi GI</th><th>Bay</th><th>ULTG</th><th>Status</th><th></th></tr>' +
    (data || []).map(r => `<tr><td>${r.tanggal || ''}</td><td>${esc(r.lokasi_gi)}</td><td>${esc(r.bay)}</td><td>${esc(r.ultg)}</td>
    <td>${r.status}</td><td><button class="sec" onclick="openForm('${r.id}')">Buka</button>
    <button class="sec" onclick="del('${r.id}')">Hapus</button></td></tr>`).join('');
}
async function del(id) {
  if (confirm('Hapus laporan ini?')) { await sb.from('laporan').delete().eq('id', id); loadList(); }
}
async function openForm(id) {
  cur = { id, l: {}, items: {} };
  if (id) {
    cur.l = (await sb.from('laporan').select('*').eq('id', id).single()).data;
    ((await sb.from('laporan_item').select('*').eq('laporan_id', id)).data || []).forEach(x => cur.items[x.titik_ukur_id] = x);
  }
  draw(); show('form');
}
const inp = (i, f, v, cls = '') => `<input type="number" step="any" class="${cls}" data-i="${i}" data-f="${f}" value="${esc(v)}">`;
function draw() {
  const L = cur.l, ro = L.status === 'final' ? 'disabled' : '';
  let g = '', rows = '';
  titik.forEach((t, n) => {
    if (t.grup !== g) { g = t.grup; rows += `<tr class="grp"><td colspan="14">${g}*</td></tr>`; }
    const x = cur.items[t.id] || {};
    rows += `<tr><td>${t.kode || ''}</td><td class="l">${t.nama} (${t.satuan})</td><td class="l">${t.acuan || '-'}</td>
    ${['r','s','t'].map(p => `<td>${inp(t.id,'prev_'+p,x['prev_'+p])}</td>`).join('')}
    ${['r','s','t'].map(p => `<td>${inp(t.id,'awal_'+p,x['awal_'+p])}</td>`).join('')}
    <td><input class="w" data-i="${t.id}" data-f="tindakan" value="${esc(x.tindakan)}"></td>
    ${['r','s','t'].map(p => `<td class="akhir">${inp(t.id,'akhir_'+p,x['akhir_'+p])}</td>`).join('')}
    <td><select data-i="${t.id}" data-f="kesimpulan"><option></option>${['Baik','Tidak Baik'].map(o => `<option ${x.kesimpulan === o ? 'selected' : ''}>${o}</option>`).join('')}</select></td></tr>`;
  });
  $('#form').innerHTML = `<div class="card"><b>LEMBAR HASIL PEMELIHARAAN PENGUJIAN / PENGUKURAN PMS</b>
  <div class="grid" style="margin-top:10px">${HDR.map(([k, n, t]) => `<div><label>${n} *</label><input style="width:100%" type="${t || 'text'}" data-h="${k}" value="${esc(L[k])}"></div>`).join('')}</div></div>
  <div class="card scroll"><table><tr><th rowspan="2">No</th><th rowspan="2">Titik Ukur</th><th rowspan="2">Acuan</th>
  <th colspan="3">Hasil Sebelumnya</th><th colspan="3">Kondisi Awal</th><th rowspan="2">Tindakan</th><th colspan="3">Kondisi Akhir *</th><th rowspan="2">Kesimpulan</th></tr>
  <tr>${'<th>R</th><th>S</th><th>T</th>'.repeat(3)}</tr>${rows}</table></div>
  <div class="card"><label>Catatan (wajib jika ada kendala pengujian)</label><textarea data-h="catatan" style="width:100%" rows="3">${L.catatan || ''}</textarea>
  <div class="grid" style="margin-top:10px">${SIGN.map(([k, n]) => `<div><label>${n}</label><input style="width:100%" data-h="${k}" value="${esc(L[k])}"></div>`).join('')}</div></div>
  <div class="row"><button class="sec" onclick="loadList()">← Kembali</button><button class="sv" onclick="save('draft')">Simpan Draft</button>
  <button class="sv" onclick="save('final')">Simpan Final</button><button class="sec" onclick="window.print()">Cetak</button></div><div id="msg"></div><div style="font-size:12px;margin-top:6px">Tombol Simpan aktif setelah semua Kondisi Akhir (R/S/T) terisi.</div>`;
  $$('[data-f^=akhir_]').forEach(e => e.oninput = chk); chk();
  if (ro) $$('#form input,#form select,#form textarea').forEach(e => e.disabled = true);
}
function chk() {
  const ok = $$('[data-f^=akhir_]').every(e => e.value !== '');
  $$('.sv').forEach(b => b.disabled = !ok);
}
async function save(status) {
  const l = {}, its = {};
  $$('[data-h]').forEach(e => l[e.dataset.h] = e.value === '' ? null : e.type === 'number' ? +e.value : e.value);
  $$('[data-i]').forEach(e => (its[e.dataset.i] ??= { titik_ukur_id: +e.dataset.i })[e.dataset.f] = e.value === '' ? null : e.type === 'number' ? +e.value : e.value);
  $$('.err').forEach(e => e.classList.remove('err'));
  const akhir = '[data-f^=akhir_]', hdr = '[data-h]:not([data-h=catatan]):not([data-h=mgr_ultg]):not([data-h=pengawas]):not([data-h=pelaksana])';
  const bad = $$(status === 'final' ? akhir + ',' + hdr : akhir).filter(e => e.value === '');
  if (bad.length) { bad.forEach(e => e.classList.add('err')); return $('#msg').textContent = `Lengkapi ${bad.length} kolom wajib (ditandai merah).`; }
  l.status = status;
  let id = cur.id, r;
  if (id) r = await sb.from('laporan').update(l).eq('id', id);
  else { r = await sb.from('laporan').insert(l).select().single(); id = r.data?.id; }
  if (!r.error) r = await sb.from('laporan_item').upsert(Object.values(its).map(x => ({ ...x, laporan_id: id })), { onConflict: 'laporan_id,titik_ukur_id' });
  if (r.error) return $('#msg').textContent = r.error.message;
  loadList();
}
init();
