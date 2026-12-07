# Form Pemeliharaan Offline PMS (FR.04-TRS.16)
Aplikasi web statis (HTML + JS) + Supabase (database & login). Tanpa build.

## 1. Supabase
1. Buat project di supabase.com.
2. SQL Editor → tempel isi `supabase/schema.sql` → Run.
3. Authentication → Users → *Add user* (email + password) untuk tiap petugas. Matikan "Allow new users to sign up" di Auth settings.
4. Project Settings → API → salin **Project URL** dan **anon public key** ke `config.js`.

## 2. GitHub Pages
1. Buat repo baru, upload semua isi folder ini.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
3. Buka URL `https://<user>.github.io/<repo>/`.

Catatan: anon key memang publik; keamanan data dijaga oleh Row Level Security (hanya user yang login yang bisa akses).
