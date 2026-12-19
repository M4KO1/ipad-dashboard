# ipad-dashboard

Dashboard jam, cuaca, waktu solat dan kalendar sekolah untuk iPad lama (iPad 2, iOS 9.3.5).
Lokasi: Lahad Datu, Sabah.

**Alamat dashboard:** https://m4ko1.github.io/ipad-dashboard/

## Apa yang ada
- Jam, tarikh dan tarikh Hijrah
- Cuaca semasa (Open-Meteo, tanpa API key)
- Waktu solat zon JAKIM **SBH03** (data e-Solat melalui api.waktusolat.app)
- Kalendar yang boleh ditekan: takwim sekolah Sabah (Kumpulan B), cuti umum dan cuti ganti
- Dua tema: `mainan` dan `piksel`
- Mod malap waktu malam

Cuaca dan waktu solat dimuat terus oleh iPad melalui Wi-Fi.
Takwim sekolah dan senarai cuti tersimpan dalam `index.html` dan perlu dikemas kini sendiri.

## Lokasi automatik (GPS)
Cuaca, zon waktu solat dan nama tempat mengikut lokasi peranti.
- Kali pertama dibuka, peranti akan minta izin lokasi. Tekan **Allow / Benarkan**.
- Zon JAKIM dan nama daerah dikesan melalui `api.waktusolat.app/zones/{lat}/{long}`.
- 📍 di sebelah nama tempat bermaksud lokasi automatik sedang digunakan.
- **Tekan nama tempat** dalam kad cuaca untuk tukar antara automatik dan lokasi tetap.
  Tetapan ini berasingan bagi setiap peranti.
- Jika izin ditolak atau lokasi gagal dikesan, dashboard guna lokasi tetap dalam `CONFIG`.
- Takwim sekolah, cuti umum dan hujung minggu **tidak** berubah ikut lokasi (kekal Sabah).

## Pasang pada iPad
1. Buka alamat di atas dalam **Safari** pada iPad.
2. Tekan **Share (□↑) → Add to Home Screen**.
3. Buka dashboard dari ikon di skrin utama.
4. **Settings → General → Auto-Lock → Never**, dan hidupkan **Guided Access** (tekan Home 3 kali).

## Buka pada telefon Android
Tiada tetapan khas diperlukan. Pada skrin kecil, dashboard bertukar kepada susun atur satu lajur yang boleh ditatal.
1. Buka alamat di atas dalam **Chrome**.
2. Tekan menu **⋮ → Add to Home screen** (atau **Install app**) untuk ikon skrin penuh.
3. Skrin kekal hidup selagi dashboard dibuka (tetapan `skrinSentiasaHidup`).
   Untuk paparan 24 jam, hidupkan juga **Developer options → Stay awake** (semasa dicas).

Nota: Android memerlukan internet setiap kali dashboard dibuka. Salinan luar talian hanya disokong oleh Safari iPad.

## Kemas kini takwim, cuti atau tetapan
Semua tetapan berada dalam bahagian `CONFIG` di bahagian atas skrip dalam `index.html`:

| Tetapan | Kegunaan |
|---|---|
| `lokasiAuto` | `true` = ikut lokasi peranti (lalai) |
| `namaLokasi`, `latitud`, `longitud` | Lokasi tetap / sandaran untuk cuaca |
| `zonSolat`, `namaZonSolat` | Zon waktu solat tetap / sandaran |
| `acaraTahunan` | Cuti umum bertarikh tetap (berulang setiap tahun) |
| `acara` | Cuti/acara tarikh tertentu. Tambah `cuti: false` untuk acara yang bukan cuti |
| `takwim` | Penggal dan cuti sekolah |
| `tema` | `"mainan"` atau `"piksel"` |
| `malapDari`, `malapHingga`, `kekuatanMalap` | Mod malap waktu malam |
| `skrinSentiasaHidup` | Elak skrin padam di Android/Chrome |

Cara mengubah terus di GitHub (boleh dari telefon):
1. Buka `index.html` dalam repositori ini dan tekan ikon pensel (Edit).
2. Ubah bahagian `CONFIG`, kemudian tekan **Commit changes**.
3. Buka `dashboard.appcache`, naikkan nombor `# versi`, dan **Commit changes**.
   *Tanpa langkah ini iPad akan terus memaparkan versi lama.*
4. Tunggu beberapa minit. iPad akan muat versi baru dengan sendirinya
   (atau tutup dan buka semula dashboard).

## Peringatan tahunan
- Takwim sekolah dan cuti umum yang tarikhnya berubah (Tahun Baru Cina, Hari Raya, Wesak,
  Deepavali dll.) dimasukkan hingga **31 Disember 2027**. Tambah tarikh 2028 bila diumumkan.
- Tarikh bertanda *(tentatif)* belum disahkan dengan warta rasmi Sabah.

## Jalankan dari PC (pilihan)
`serve.py` menghantar dashboard dari PC melalui Wi-Fi rumah, sebagai cadangan jika GitHub Pages tidak dapat dibuka pada iPad:

```
python serve.py
```

## Lesen fon
- VT323 dan Lilita One: SIL Open Font License 1.1 (lihat folder `fonts`).
- Ikon cuaca dan tekstur dilukis khas untuk dashboard ini.
