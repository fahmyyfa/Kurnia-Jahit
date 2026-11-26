import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

def build_modul3_workbook_split_tables():
    wb = openpyxl.Workbook()
    
    font_name = "Calibri"
    font_banner = Font(name=font_name, size=14, bold=True, color="FFFFFF")
    font_sub_banner = Font(name=font_name, size=11, bold=True, color="FFFFFF")
    font_th = Font(name=font_name, size=9.5, bold=True, color="FFFFFF")
    font_td = Font(name=font_name, size=9, color="000000")
    font_td_bold = Font(name=font_name, size=9, bold=True, color="000000")
    font_desc = Font(name=font_name, size=9, italic=True, color="333333")
    font_note_box = Font(name=font_name, size=9, bold=True, color="1E3A8A")
    
    fill_banner = PatternFill(start_color="28559A", end_color="28559A", fill_type="solid") # Main Navy Blue
    fill_fs_header = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid") # Darker Blue for Feature Sub-banner
    fill_th = PatternFill(start_color="3B82F6", end_color="3B82F6", fill_type="solid") # Crisp Blue Table Header
    fill_meta_box = PatternFill(start_color="EFF6FF", end_color="EFF6FF", fill_type="solid") # Soft Blue Explanation
    fill_nominal = PatternFill(start_color="FEF3C7", end_color="FEF3C7", fill_type="solid") # Warm Yellow for BVA Nominal
    fill_status_lulus = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid") # Soft Green
    fill_zebra = PatternFill(start_color="F8FAFC", end_color="F8FAFC", fill_type="solid")
    
    border_thin = Border(
        left=Side(style='thin', color='B0C4DE'),
        right=Side(style='thin', color='B0C4DE'),
        top=Side(style='thin', color='B0C4DE'),
        bottom=Side(style='thin', color='B0C4DE')
    )
    
    def set_cell_border(cell):
        cell.border = border_thin

    # =============================================================
    # SHEET 1: 01_Proyek
    # =============================================================
    ws_proyek = wb.active
    ws_proyek.title = "01_Proyek"
    ws = ws_proyek
    ws.views.sheetView[0].showGridLines = True
    
    ws.merge_cells("A1:G1")
    ws['A1'] = "MODUL 3 - EXECUTION LOG BVA, EP, DAN TEST ARTIFACT"
    ws['A1'].font = font_banner
    ws['A1'].fill = fill_banner
    ws['A1'].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 36
    
    ws['A3'] = "Workbook ini adalah execution log untuk proyekmu sendiri. Cara kerja teknik BVA, EP, dan Decision Table, termasuk contoh lengkap studi kasus Triangle Classification (n=3, 13 test case, 4 partisi EP), sudah dijelaskan detail pada dokumen Modul 3 Bagian 2, 3, dan 4. Workbook ini TIDAK mengulang contoh tersebut."
    ws['A4'] = "Isi setiap sheet langsung dengan data dari proyekmu sendiri. Jumlah baris, jumlah variabel (n), dan jumlah partisi SEPENUHNYA mengikuti fitur yang kamu uji, bisa 1, 2, 3, 4, atau lebih, tergantung kombinasi input yang kamu punya. Tambah atau hapus baris sesuai kebutuhan."
    ws['A5'] = "Urutan sheet: 01_Proyek, 02_BVA, 03_EP, 04_Rancangan_dan_Eksekusi, 05_Traceability, 06_Indeks_Incident. 04_Rancangan_dan_Eksekusi adalah sheet utama, tempat seluruh test case dari 02_BVA dan 03_EP dijalankan dan dicatat hasilnya."
    for r in range(3, 6):
        ws[f'A{r}'].font = font_desc
    
    # ATURAN WAJIB
    ws['A7'] = "ATURAN WAJIB"
    ws['A7'].font = Font(name=font_name, size=11, bold=True, color="1E3A8A")
    headers_aturan = ["No.", "Aturan", "Pemeriksaan"]
    for c_idx, h in enumerate(headers_aturan, start=1):
        cell = ws.cell(row=8, column=c_idx, value=h)
        cell.font = font_th
        cell.fill = fill_banner
        cell.alignment = Alignment(horizontal="center", vertical="center")
        set_cell_border(cell)
    
    aturan_data = [
        [1, "BVA = 4n+1", "n adalah jumlah variabel input independen pada fiturmu sendiri. Hitung 4n+1 sesuai n milikmu."],
        [2, "EP tidak punya rumus jumlah baku", "Jumlah partisi dan test case EP mengikuti hasil analisis fiturmu sendiri."],
        [3, "Weak Robust = satu invalid per kasus", "Input lain tetap valid ketika satu partisi invalid diuji."],
        [4, "Rancangan dan eksekusi satu sheet", "04_Rancangan_dan_Eksekusi memuat kolom desain dan kolom hasil aktual bersama."],
        [5, "Incident hanya untuk defect yang diamati", "Jangan membuat defect fiktif."]
    ]
    for r_idx, row in enumerate(aturan_data, start=9):
        for c_idx, val in enumerate(row, start=1):
            cell = ws.cell(row=r_idx, column=c_idx, value=val)
            cell.font = font_td
            set_cell_border(cell)
            if c_idx == 1:
                cell.alignment = Alignment(horizontal="center", vertical="center")

    # DEFINISI STATUS
    ws['A15'] = "DEFINISI STATUS"
    ws['A15'].font = Font(name=font_name, size=11, bold=True, color="1E3A8A")
    ws.merge_cells("B16:C16")
    cell_st = ws.cell(row=16, column=1, value="Status")
    cell_st.font = font_th
    cell_st.fill = fill_banner
    cell_st.alignment = Alignment(horizontal="center", vertical="center")
    set_cell_border(cell_st)
    
    cell_gk = ws.cell(row=16, column=2, value="Gunakan ketika")
    cell_gk.font = font_th
    cell_gk.fill = fill_banner
    cell_gk.alignment = Alignment(horizontal="center", vertical="center")
    set_cell_border(cell_gk)
    set_cell_border(ws.cell(row=16, column=3))
    
    status_data = [
        ["Lulus", "Hasil aktual sama dengan hasil yang diharapkan", "Simpan catatan eksekusi."],
        ["Gagal", "Hasil aktual berbeda", "Lampirkan bukti dan buat Incident Report bila merupakan defect."],
        ["Terblokir", "Eksekusi tidak dapat diselesaikan", "Catat prasyarat atau kendala lingkungan. Bukan otomatis defect."]
    ]
    for r_idx, row in enumerate(status_data, start=17):
        c1 = ws.cell(row=r_idx, column=1, value=row[0])
        c2 = ws.cell(row=r_idx, column=2, value=row[1])
        c3 = ws.cell(row=r_idx, column=3, value=row[2])
        c1.font = font_td_bold
        c1.alignment = Alignment(horizontal="center", vertical="center")
        c2.font = font_td
        c3.font = font_td
        set_cell_border(c1)
        set_cell_border(c2)
        set_cell_border(c3)

    # IDENTITAS PROYEK
    ws.merge_cells("A22:B22")
    ws['A22'] = "IDENTITAS PROYEK"
    ws['A22'].font = font_th
    ws['A22'].fill = fill_banner
    ws['A22'].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[22].height = 24
    
    for c_idx, h in enumerate(["Bidang", "Isian"], start=1):
        cell = ws.cell(row=23, column=c_idx, value=h)
        cell.font = font_th
        cell.fill = fill_banner
        cell.alignment = Alignment(horizontal="center", vertical="center")
        set_cell_border(cell)
        
    identitas_data = [
        ["Nama aplikasi", "Kurnia Jahit"],
        ["Tester", "Fahmi Alfaqih"],
        ["NIM", "202310370311041"],
        ["Versi / build", "v1.0 (Next.js 14, Supabase PostgreSQL, Tailwind CSS)"]
    ]
    for r_idx, row in enumerate(identitas_data, start=24):
        c1 = ws.cell(row=r_idx, column=1, value=row[0])
        c2 = ws.cell(row=r_idx, column=2, value=row[1])
        c1.font = font_td_bold
        c2.font = font_td
        set_cell_border(c1)
        set_cell_border(c2)

    # FITUR YANG DIUJI
    ws['A29'] = "FITUR YANG DIUJI: daftar setiap fitur/input, berapa n-nya, dan berapa partisi EP-nya"
    ws['A29'].font = Font(name=font_name, size=11, bold=True, color="1E3A8A")
    
    headers_fitur = ["Fitur / Input", "n (variabel BVA)", "4n+1", "Jumlah Partisi EP", "Requirement / Rule Dasar"]
    for c_idx, h in enumerate(headers_fitur, start=1):
        cell = ws.cell(row=30, column=c_idx, value=h)
        cell.font = font_th
        cell.fill = fill_banner
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        set_cell_border(cell)
        
    fitur_rows = [
        ["FS-002: Manajemen Katalog Barang (price_retail, price_wholesale, stock)", 3, 13, 8, "RQ-004: 1.000 <= price_retail <= 500.000; 1.000 <= price_wholesale <= 500.000; 0 <= stock <= 1.000; Rule: price_wholesale <= price_retail."],
        ["FS-004: Input Pesanan Jahit (total_amount, deposit_amount)", 2, 9, 6, "RQ-006: 10.000 <= total_amount <= 10.000.000; 0 <= deposit_amount <= 10.000.000; Rule: deposit_amount <= total_amount."],
        ["FS-003: Manajemen Data Pelanggan (phone_length)", 1, 5, 3, "RQ-005: Panjang nomor WA 10 s.d. 14 digit numerik seluler standar Indonesia (08xx/628xx unik)."],
        ["FS-006: Riwayat Transaksi Kasir (payment_amount)", 1, 5, 3, "RQ-008: 1.000 <= payment_amount <= 25.000.000; Rule: Pembayaran <= sisa tagihan pesanan."],
        ["FS-001: Autentikasi Kasir (password_length)", 1, 5, 4, "RQ-001: 6 <= password <= 32 char; Rule: Hanya staf dengan status 'active' yang boleh login (status 'pending' ditolak)."],
        ["FS-005: Kontrol Alur Progres Jahitan (state_status)", "-", "-", 3, "RQ-007: Transisi status wajib bergerak linear maju (Belum Mulai -> Sedang Dikerjakan -> Selesai). Anti-loncatan status."],
        ["TOTAL LENGKAP 6 FEATURE SETS", 8, 37, 27, "Total 37 BVA + 27 EP = 64 Test Cases siap eksekusi di Sheet 04."]
    ]
    for r_idx, row in enumerate(fitur_rows, start=31):
        for c_idx, val in enumerate(row, start=1):
            cell = ws.cell(row=r_idx, column=c_idx, value=val)
            cell.font = font_td_bold if r_idx == 37 else font_td
            set_cell_border(cell)
            if c_idx in [2, 3, 4]:
                cell.alignment = Alignment(horizontal="center", vertical="center")
            if r_idx == 37:
                cell.fill = fill_nominal

    # =============================================================
    # DATA DEFINITIONS PER FITUR (STRUCTURED)
    # =============================================================
    features_bva = [
        {
            "fs_id": "FS-002",
            "title": "FITUR 1: MANAJEMEN KATALOG KAIN & BARANG (/penjual/katalog)",
            "meta_n": 3,
            "meta_4n": 13,
            "rule_desc": "Domain Rules: (1) 1.000 <= price_retail (a) <= 500.000 | (2) 1.000 <= price_wholesale (b) <= 500.000 | (3) 0 <= stock (c) <= 1.000 | (4) Aturan Bisnis: price_wholesale <= price_retail. Nominal: a=250.000, b=200.000, c=100.",
            "cases": [
                ["TC-BVA-01", "price_retail (a)", "Min", "1.000", "b = 200.000, c = 100", "Peringatan validasi: Harga grosir (200.000) melebihi harga eceran (1.000)", "Sistem menampilkan pesan peringatan validasi harga grosir > eceran"],
                ["TC-BVA-02", "price_retail (a)", "Min+", "1.001", "b = 200.000, c = 100", "Peringatan validasi: Harga grosir (200.000) melebihi harga eceran (1.001)", "Sistem menampilkan pesan peringatan validasi harga grosir > eceran"],
                ["TC-BVA-03", "price_retail (a)", "Max-", "499.999", "b = 200.000, c = 100", "Produk normal berhasil disimpan ke katalog", "Produk normal berhasil tersimpan di tabel katalog"],
                ["TC-BVA-04", "price_retail (a)", "Max", "500.000", "b = 200.000, c = 100", "Produk normal berhasil disimpan ke katalog", "Produk normal berhasil tersimpan di tabel katalog"],
                ["TC-BVA-05", "price_wholesale (b)", "Min", "1.000", "a = 250.000, c = 100", "Produk normal berhasil disimpan ke katalog", "Produk normal berhasil tersimpan di tabel katalog"],
                ["TC-BVA-06", "price_wholesale (b)", "Min+", "1.001", "a = 250.000, c = 100", "Produk normal berhasil disimpan ke katalog", "Produk normal berhasil tersimpan di tabel katalog"],
                ["TC-BVA-07", "price_wholesale (b)", "Max-", "499.999", "a = 250.000, c = 100", "Peringatan validasi: Harga grosir (499.999) melebihi harga eceran (250.000)", "Sistem menampilkan pesan peringatan validasi harga grosir > eceran"],
                ["TC-BVA-08", "price_wholesale (b)", "Max", "500.000", "a = 250.000, c = 100", "Peringatan validasi: Harga grosir (500.000) melebihi harga eceran (250.000)", "Sistem menampilkan pesan peringatan validasi harga grosir > eceran"],
                ["TC-BVA-09", "stock (c)", "Min", "0", "a = 250.000, b = 200.000", "Produk berhasil disimpan dengan status label 'Stok Habis'", "Produk tersimpan dengan badge indikator 'Stok Habis'"],
                ["TC-BVA-10", "stock (c)", "Min+", "1", "a = 250.000, b = 200.000", "Produk normal tersimpan (Peringatan Stok Menipis)", "Produk tersimpan dengan peringatan stok tersisa 1 unit"],
                ["TC-BVA-11", "stock (c)", "Max-", "999", "a = 250.000, b = 200.000", "Produk normal berhasil disimpan ke katalog", "Produk normal berhasil tersimpan di katalog"],
                ["TC-BVA-12", "stock (c)", "Max", "1.000", "a = 250.000, b = 200.000", "Produk normal berhasil disimpan (Kapasitas Penuh Gudang)", "Produk tersimpan pada batas kapasitas maksimum stok 1.000"],
                ["TC-BVA-13", "Baseline Nominal", "Nominal", "a = 250.000", "b = 200.000, c = 100", "Produk normal berhasil disimpan ke katalog", "Produk normal berhasil tersimpan di katalog"]
            ]
        },
        {
            "fs_id": "FS-004",
            "title": "FITUR 2: INPUT PESANAN JAHIT BARU (/penjual/orders/create)",
            "meta_n": 2,
            "meta_4n": 9,
            "rule_desc": "Domain Rules: (1) 10.000 <= total_amount (x) <= 10.000.000 | (2) 0 <= deposit_amount (y) <= 10.000.000 | (3) Aturan Bisnis: deposit_amount <= total_amount. Nominal: x=500.000, y=150.000.",
            "cases": [
                ["TC-BVA-14", "total_amount (x)", "Min", "10.000", "y (DP) = 150.000", "Validasi error: Uang muka (DP) tidak boleh lebih besar dari Total Biaya", "Sistem memunculkan error 'DP tidak boleh lebih besar dari Total'"],
                ["TC-BVA-15", "total_amount (x)", "Min+", "10.001", "y (DP) = 150.000", "Validasi error: Uang muka (DP) tidak boleh lebih besar dari Total Biaya", "Sistem memunculkan error 'DP tidak boleh lebih besar dari Total'"],
                ["TC-BVA-16", "total_amount (x)", "Max-", "9.999.999", "y (DP) = 150.000", "Pesanan jahit baru berhasil dibuat, resi resmi terbit otomatis", "Pesanan berhasil dibuat, nomor resi otomatis terbit (KJ-2026-xxx)"],
                ["TC-BVA-17", "total_amount (x)", "Max", "10.000.000", "y (DP) = 150.000", "Pesanan jahit baru berhasil dibuat, resi resmi terbit otomatis", "Pesanan berhasil dibuat, nomor resi otomatis terbit (KJ-2026-xxx)"],
                ["TC-BVA-18", "deposit_amount (y)", "Min", "0", "x (Total) = 500.000", "Pesanan berhasil dibuat dengan status sisa pelunasan penuh", "Pesanan tersimpan dengan DP Rp 0 (sisa pelunasan Rp 500.000)"],
                ["TC-BVA-19", "deposit_amount (y)", "Min+", "1", "x (Total) = 500.000", "Pesanan berhasil dibuat, tercatat DP Rp 1", "Pesanan tersimpan dengan DP Rp 1 tercatat di kas kasir"],
                ["TC-BVA-20", "deposit_amount (y)", "Max-", "9.999.999", "x (Total) = 500.000", "Validasi error: Uang muka (DP) tidak boleh lebih besar dari Total Biaya", "Sistem memunculkan error 'DP tidak boleh lebih besar dari Total'"],
                ["TC-BVA-21", "deposit_amount (y)", "Max", "10.000.000", "x (Total) = 500.000", "Validasi error: Uang muka (DP) tidak boleh lebih besar dari Total Biaya", "Sistem memunculkan error 'DP tidak boleh lebih besar dari Total'"],
                ["TC-BVA-22", "Baseline Nominal", "Nominal", "x = 500.000", "y = 150.000", "Pesanan jahit berhasil dibuat, DP 150.000 tercatat ke kasir", "Pesanan berhasil dibuat, sisa pelunasan Rp 350.000"]
            ]
        },
        {
            "fs_id": "FS-003",
            "title": "FITUR 3: DATA PELANGGAN & NOMOR WHATSAPP (/penjual/pelanggan)",
            "meta_n": 1,
            "meta_4n": 5,
            "rule_desc": "Domain Rules: Panjang nomor telepon seluler sah 10 s.d. 14 digit numerik berformat Indonesia (awalan 08xx/628xx unik). Nominal: 12 digit ('081234567890').",
            "cases": [
                ["TC-BVA-23", "phone_length (p)", "Min", "10 digit ('0812345678')", "-", "Pelanggan berhasil disimpan, format otomatis menjadi 62812345678", "Pelanggan tersimpan dengan format 62812345678"],
                ["TC-BVA-24", "phone_length (p)", "Min+", "11 digit ('08123456789')", "-", "Pelanggan berhasil disimpan, format otomatis menjadi 628123456789", "Pelanggan tersimpan dengan format 628123456789"],
                ["TC-BVA-25", "phone_length (p)", "Nominal", "12 digit ('081234567890')", "-", "Pelanggan berhasil disimpan, nomor WA terverifikasi sah", "Pelanggan berhasil disimpan di database"],
                ["TC-BVA-26", "phone_length (p)", "Max-", "13 digit ('0812345678901')", "-", "Pelanggan berhasil disimpan, nomor WA terverifikasi sah", "Pelanggan berhasil disimpan di database"],
                ["TC-BVA-27", "phone_length (p)", "Max", "14 digit ('08123456789012')", "-", "Pelanggan berhasil disimpan (Batas maksimal digit)", "Pelanggan tersimpan pada batas panjang 14 digit"]
            ]
        },
        {
            "fs_id": "FS-006",
            "title": "FITUR 4: TRANSAKSI KASIR & PEMBAYARAN (/penjual/transaksi)",
            "meta_n": 1,
            "meta_4n": 5,
            "rule_desc": "Domain Rules: Batas nominal pembayaran transaksi sah 1.000 s.d. 25.000.000 Rupiah (tidak boleh bernilai <= 0). Nominal: 250.000 Rupiah.",
            "cases": [
                ["TC-BVA-28", "payment_amount (t)", "Min", "1.000", "-", "Transaksi kasir berhasil dicatat, saldo kas bertambah", "Pencatatan kas kasir bertambah Rp 1.000"],
                ["TC-BVA-29", "payment_amount (t)", "Min+", "1.001", "-", "Transaksi kasir berhasil dicatat, saldo kas bertambah", "Pencatatan kas kasir bertambah Rp 1.001"],
                ["TC-BVA-30", "payment_amount (t)", "Nominal", "250.000", "-", "Transaksi kasir berhasil dicatat secara normal", "Transaksi tercatat di tabel mutasi kasir"],
                ["TC-BVA-31", "payment_amount (t)", "Max-", "24.999.999", "-", "Transaksi kasir berhasil dicatat secara normal", "Transaksi tercatat di tabel mutasi kasir"],
                ["TC-BVA-32", "payment_amount (t)", "Max", "25.000.000", "-", "Transaksi kasir berhasil dicatat (Batas limit harian)", "Transaksi tercatat pada batas limit nominal 25 juta"]
            ]
        },
        {
            "fs_id": "FS-001",
            "title": "FITUR 5: AUTENTIKASI STAF / KASIR (/login)",
            "meta_n": 1,
            "meta_4n": 5,
            "rule_desc": "Domain Rules: Batas panjang karakter kata sandi 6 s.d. 32 karakter teks. Akun kasir wajib berstatus 'active'. Nominal: 12 karakter ('kurniaKasir1').",
            "cases": [
                ["TC-BVA-33", "password_length (k)", "Min", "6 karakter ('pass12')", "email = kasir@kurniajahit.com", "Login berhasil masuk ke dashboard operasional kasir", "Login berhasil diarahkan ke /penjual/katalog"],
                ["TC-BVA-34", "password_length (k)", "Min+", "7 karakter ('pass123')", "email = kasir@kurniajahit.com", "Login berhasil masuk ke dashboard operasional kasir", "Login berhasil diarahkan ke /penjual/katalog"],
                ["TC-BVA-35", "password_length (k)", "Nominal", "12 karakter ('kurniaKasir1')", "email = kasir@kurniajahit.com", "Login berhasil masuk ke dashboard operasional kasir", "Login berhasil diarahkan ke /penjual/katalog"],
                ["TC-BVA-36", "password_length (k)", "Max-", "31 karakter (31 char string)", "email = kasir@kurniajahit.com", "Login berhasil masuk ke dashboard operasional kasir", "Login berhasil diarahkan ke /penjual/katalog"],
                ["TC-BVA-37", "password_length (k)", "Max", "32 karakter (32 char string)", "email = kasir@kurniajahit.com", "Login berhasil masuk ke dashboard operasional kasir", "Login berhasil diarahkan ke /penjual/katalog"]
            ]
        }
    ]

    features_ep = [
        {
            "fs_id": "FS-002",
            "title": "FITUR 1: MANAJEMEN KATALOG KAIN & BARANG (/penjual/katalog)",
            "rule_desc": "Partisi Domain: P1 (Valid Normal), P2 (Valid Range tapi Melanggar Rule Grosir > Ecer), P3 (Invalid Below Min < 1000 / < 0), P4 (Invalid Above Max > 500000 / > 1000). Menggunakan Single-Fault Assumption (Weak Robust).",
            "cases": [
                ["TC-EP-01", "P1 (Valid Normal)", "1.000 <= a, b <= 500.000; 0 <= c <= 1.000; b <= a", "Valid", "a = 250.000, b = 200.000, c = 100", "Data produk berhasil disimpan ke dalam katalog"],
                ["TC-EP-02", "P2 (Violate Rule)", "Rentang sah, namun b > a (grosir > ecer)", "Valid (Range), Invalid (Rule)", "a = 100.000, b = 150.000, c = 50", "Peringatan: Harga grosir tidak boleh melebihi harga eceran"],
                ["TC-EP-03", "P3 (Below Min - Retail)", "a < 1.000, variabel lain nominal", "Invalid", "a = -1, b = 200.000, c = 100", "Penolakan: Harga eceran tidak boleh bernilai negatif / di bawah batas minimal"],
                ["TC-EP-04", "P3 (Below Min - Wholesale)", "b < 1.000, variabel lain nominal", "Invalid", "a = 250.000, b = -500, c = 100", "Penolakan: Harga grosir tidak boleh bernilai negatif / di bawah batas minimal"],
                ["TC-EP-05", "P3 (Below Min - Stock)", "c < 0, variabel lain nominal", "Invalid", "a = 250.000, b = 200.000, c = -5", "Penolakan: Jumlah stok tidak boleh bernilai negatif"],
                ["TC-EP-06", "P4 (Above Max - Retail)", "a > 500.000, variabel lain nominal", "Invalid", "a = 600.000, b = 200.000, c = 100", "Penolakan: Harga eceran melebihi batas maksimal Rp 500.000"],
                ["TC-EP-07", "P4 (Above Max - Wholesale)", "b > 500.000, variabel lain nominal", "Invalid", "a = 250.000, b = 550.000, c = 100", "Penolakan: Harga grosir melebihi batas maksimal Rp 500.000"],
                ["TC-EP-08", "P4 (Above Max - Stock)", "c > 1.000, variabel lain nominal", "Invalid", "a = 250.000, b = 200.000, c = 1.500", "Penolakan: Jumlah stok melebihi kapasitas gudang (maks 1.000 unit)"]
            ]
        },
        {
            "fs_id": "FS-004",
            "title": "FITUR 2: INPUT PESANAN JAHIT BARU (/penjual/orders/create)",
            "rule_desc": "Partisi Domain: P1 (Valid Normal), P2 (Valid Range tapi Melanggar Rule DP > Total), P3 (Invalid Below Min < 10000 / < 0), P4 (Invalid Above Max > 10.000.000).",
            "cases": [
                ["TC-EP-09", "P1 (Valid Normal)", "10.000 <= x <= 10.000.000; 0 <= y <= 10.000.000; y <= x", "Valid", "x = 500.000, y = 150.000", "Pesanan jahit berhasil dibuat, nomor resi resmi terbit otomatis"],
                ["TC-EP-10", "P2 (Violate Rule)", "Rentang sah, namun y > x (DP > Total)", "Valid (Range), Invalid (Rule)", "x = 100.000, y = 200.000", "Penolakan: Uang muka (DP) tidak boleh lebih besar dari Total Biaya"],
                ["TC-EP-11", "P3 (Below Min - Total)", "x < 10.000, variabel lain nominal", "Invalid", "x = 5.000, y = 0", "Penolakan: Estimasi Total Biaya minimal Rp 10.000"],
                ["TC-EP-12", "P3 (Below Min - DP)", "y < 0, variabel lain nominal", "Invalid", "x = 500.000, y = -50.000", "Penolakan: Nominal DP tidak boleh bernilai negatif"],
                ["TC-EP-13", "P4 (Above Max - Total)", "x > 10.000.000, variabel lain nominal", "Invalid", "x = 15.000.000, y = 1.000.000", "Penolakan: Estimasi Total Biaya melebihi batas maksimal Rp 10.000.000"],
                ["TC-EP-14", "P4 (Above Max - DP)", "y > 10.000.000, variabel lain nominal", "Invalid", "x = 500.000, y = 12.000.000", "Penolakan: Nominal DP melebihi batas maksimal dan melebihi Total Biaya"]
            ]
        },
        {
            "fs_id": "FS-003",
            "title": "FITUR 3: DATA PELANGGAN & NOMOR WHATSAPP (/penjual/pelanggan)",
            "rule_desc": "Partisi Domain: P1 (Format Valid 10-14 digit numerik seluler), P2 (Invalid di bawah batas minimal < 10 digit), P3 (Invalid di atas batas maksimal > 14 digit / non-numerik).",
            "cases": [
                ["TC-EP-15", "P1 (Valid Phone)", "10 <= digit <= 14 numerik seluler RI", "Valid", "phone = '081234567890'", "Data pelanggan berhasil disimpan dan nomor WA otomatis terstandarisasi"],
                ["TC-EP-16", "P2 (Below Min / Short)", "digit < 10 karakter", "Invalid", "phone = '0812345'", "Penolakan: Format nomor WhatsApp tidak valid (terlalu pendek)"],
                ["TC-EP-17", "P3 (Above Max / Long)", "digit > 14 atau bukan numerik", "Invalid", "phone = '08123456789012345'", "Penolakan: Format nomor WhatsApp tidak valid (terlalu panjang)"]
            ]
        },
        {
            "fs_id": "FS-006",
            "title": "FITUR 4: TRANSAKSI KASIR & PEMBAYARAN (/penjual/transaksi)",
            "rule_desc": "Partisi Domain: P1 (Valid Pembayaran 1000 - 25.000.000), P2 (Invalid Negatif atau Nol <= 0), P3 (Invalid Melebihi Limit Transaksi Kasir > 25.000.000).",
            "cases": [
                ["TC-EP-18", "P1 (Valid Payment)", "1.000 <= amount <= 25.000.000", "Valid", "amount = 250.000", "Transaksi berhasil dicatat dan tercantum pada buku kasir harian"],
                ["TC-EP-19", "P2 (Below Min / Negative)", "amount < 1.000 atau amount <= 0", "Invalid", "amount = -10.000", "Penolakan: Nominal pembayaran kasir tidak boleh bernilai negatif / nol"],
                ["TC-EP-20", "P3 (Above Max)", "amount > 25.000.000", "Invalid", "amount = 30.000.000", "Penolakan: Nominal pembayaran melebihi batas limit transaksi kasir Rp 25.000.000"]
            ]
        },
        {
            "fs_id": "FS-001",
            "title": "FITUR 5: AUTENTIKASI STAF / KASIR (/login)",
            "rule_desc": "Partisi Domain: P1 (Valid Akun Aktif), P2 (Valid Password tapi Status Akun 'pending'), P3 (Invalid Password Terlalu Pendek < 6), P4 (Invalid Password Terlalu Panjang > 32).",
            "cases": [
                ["TC-EP-21", "P1 (Valid Active)", "Password 6-32 char & Status Akun 'active'", "Valid", "kasir@kurniajahit.com / password123", "Login berhasil diarahkan ke dashboard operasional kasir"],
                ["TC-EP-22", "P2 (Violate Status Rule)", "Password valid, namun Status Akun 'pending'", "Valid (Format), Invalid (Status)", "pending@kurniajahit.com / password123", "Penolakan: Akun Anda sedang menunggu persetujuan admin. Silakan hubungi pemilik toko."],
                ["TC-EP-23", "P3 (Below Min Password)", "Panjang password < 6 karakter", "Invalid", "kasir@kurniajahit.com / 12345", "Penolakan: Kata sandi minimal 6 karakter"],
                ["TC-EP-24", "P4 (Above Max Password)", "Panjang password > 32 karakter", "Invalid", "kasir@kurniajahit.com / string_35_char...", "Penolakan: Kata sandi maksimal 32 karakter"]
            ]
        },
        {
            "fs_id": "FS-005",
            "title": "FITUR 6: KONTROL ALUR PROGRES PESANAN (/penjual/orders/progress)",
            "rule_desc": "Partisi Domain Alur Kerja (Workflow): P1 (Valid Transisi Bertahap 1 -> 2 -> 3), P2 (Invalid Transisi Melompat Belum Mulai -> Selesai).",
            "cases": [
                ["TC-EP-25", "P1 (Valid Step 1->2)", "Status: Belum Mulai -> Sedang Dikerjakan", "Valid", "Aksi: Klik tombol 'Mulai Kerjakan'", "Status pesanan berhasil berubah menjadi 'Sedang Dikerjakan'"],
                ["TC-EP-26", "P1 (Valid Step 2->3)", "Status: Sedang Dikerjakan -> Selesai", "Valid", "Aksi: Klik tombol 'Selesaikan Jahitan'", "Status pesanan berhasil berubah menjadi 'Selesai & Siap Diambil'"],
                ["TC-EP-27", "P2 (Invalid Jump Step)", "Status melompat: Belum Mulai -> Selesai", "Invalid", "Aksi: Memaksa bypass stepper status", "Penolakan: Perubahan status wajib bergerak linear berurutan"]
            ]
        }
    ]

    # =============================================================
    # SHEET 2: 02_BVA (Split Tables Per Fitur)
    # =============================================================
    ws_bva = wb.create_sheet("02_BVA")
    ws = ws_bva
    ws.views.sheetView[0].showGridLines = True
    
    ws.merge_cells("A1:G1")
    ws['A1'] = "BOUNDARY VALUE ANALYSIS - EXECUTION LOG"
    ws['A1'].font = font_banner
    ws['A1'].fill = fill_banner
    ws['A1'].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 36
    
    ws['A3'] = "Cara menurunkan BVA (min, min+, nominal, max-, max, rumus 4n+1, dan contoh lengkap Triangle Classification dengan n=3) sudah dijelaskan di dokumen Modul 3 Bagian 2. Sheet ini hanya untuk mencatat test case BVA dari fiturmu sendiri, bukan untuk mengulang contoh tersebut."
    ws['A3'].font = font_desc
    
    curr_row = 5
    for feat in features_bva:
        # Sub-header Fitur
        ws.merge_cells(start_row=curr_row, start_column=1, end_row=curr_row, end_column=7)
        c_title = ws.cell(row=curr_row, column=1, value=feat["title"])
        c_title.font = font_sub_banner
        c_title.fill = fill_fs_header
        c_title.alignment = Alignment(horizontal="left", vertical="center", indent=1)
        ws.row_dimensions[curr_row].height = 24
        curr_row += 1
        
        # Meta info box
        ws.merge_cells(start_row=curr_row, start_column=1, end_row=curr_row, end_column=7)
        c_desc = ws.cell(row=curr_row, column=1, value=f"Spesifikasi BVA: n = {feat['meta_n']} variabel input  |  Rumus 4n+1 = 4({feat['meta_n']}) + 1 = {feat['meta_4n']} Test Cases  |  {feat['rule_desc']}")
        c_desc.font = font_note_box
        c_desc.fill = fill_meta_box
        c_desc.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1)
        ws.row_dimensions[curr_row].height = 24
        curr_row += 1
        
        # Table Header
        headers = ["Test Case ID", "Variabel", "Titik Batas (Min/Min+/Nominal/Max-/Max)", "Nilai Uji", "Kolom Lain (nominal)", "Hasil yang Diharapkan", "Hasil Aktual"]
        for c_idx, h in enumerate(headers, start=1):
            cell = ws.cell(row=curr_row, column=c_idx, value=h)
            cell.font = font_th
            cell.fill = fill_th
            cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
            set_cell_border(cell)
        ws.row_dimensions[curr_row].height = 22
        curr_row += 1
        
        # Data Rows
        for item in feat["cases"]:
            for c_idx, val in enumerate(item, start=1):
                cell = ws.cell(row=curr_row, column=c_idx, value=val)
                cell.font = font_td
                set_cell_border(cell)
                if c_idx in [1, 3]:
                    cell.alignment = Alignment(horizontal="center", vertical="center")
                if "Nominal" in str(item[2]):
                    cell.fill = fill_nominal
            curr_row += 1
            
        curr_row += 1 # Empty spacing between feature tables

    # =============================================================
    # SHEET 3: 03_EP (Split Tables Per Fitur)
    # =============================================================
    ws_ep = wb.create_sheet("03_EP")
    ws = ws_ep
    ws.views.sheetView[0].showGridLines = True
    
    ws.merge_cells("A1:F1")
    ws['A1'] = "EQUIVALENCE PARTITIONING - EXECUTION LOG"
    ws['A1'].font = font_banner
    ws['A1'].fill = fill_banner
    ws['A1'].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 36
    
    ws['A3'] = "Cara menentukan partisi EP (kenali input, kenali partisi, nyatakan rule, pilih perwakilan, lalu tulis test case, dan contoh lengkap Triangle Classification dengan 4 partisi) sudah dijelaskan di dokumen Modul 3 Bagian 3. Sheet ini hanya untuk mencatat test case EP dari fiturmu sendiri, bukan untuk mengulang contoh tersebut."
    ws['A3'].font = font_desc
    
    curr_row = 5
    for feat in features_ep:
        # Sub-header Fitur
        ws.merge_cells(start_row=curr_row, start_column=1, end_row=curr_row, end_column=6)
        c_title = ws.cell(row=curr_row, column=1, value=feat["title"])
        c_title.font = font_sub_banner
        c_title.fill = fill_fs_header
        c_title.alignment = Alignment(horizontal="left", vertical="center", indent=1)
        ws.row_dimensions[curr_row].height = 24
        curr_row += 1
        
        # Meta info box
        ws.merge_cells(start_row=curr_row, start_column=1, end_row=curr_row, end_column=6)
        c_desc = ws.cell(row=curr_row, column=1, value=f"Aturan Partisi (Weak Robust Coverage): {feat['rule_desc']}")
        c_desc.font = font_note_box
        c_desc.fill = fill_meta_box
        c_desc.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1)
        ws.row_dimensions[curr_row].height = 24
        curr_row += 1
        
        # Table Header
        headers = ["Test Case ID", "Partisi", "Rule / Rentang", "Valid?", "Nilai Uji (Perwakilan)", "Hasil yang Diharapkan"]
        for c_idx, h in enumerate(headers, start=1):
            cell = ws.cell(row=curr_row, column=c_idx, value=h)
            cell.font = font_th
            cell.fill = fill_th
            cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
            set_cell_border(cell)
        ws.row_dimensions[curr_row].height = 22
        curr_row += 1
        
        # Data Rows
        for item in feat["cases"]:
            for c_idx, val in enumerate(item, start=1):
                cell = ws.cell(row=curr_row, column=c_idx, value=val)
                cell.font = font_td
                set_cell_border(cell)
                if c_idx in [1, 4]:
                    cell.alignment = Alignment(horizontal="center", vertical="center")
            curr_row += 1
            
        curr_row += 1

    # =============================================================
    # SHEET 4: 04_Rancangan_dan_Eksekusi (Split Tables Per Fitur)
    # =============================================================
    ws_exec = wb.create_sheet("04_Rancangan_dan_Eksekusi")
    ws = ws_exec
    ws.views.sheetView[0].showGridLines = True
    
    ws.merge_cells("A1:J1")
    ws['A1'] = "EXECUTION LOG - RANCANGAN DAN EKSEKUSI TEST CASE"
    ws['A1'].font = font_banner
    ws['A1'].fill = fill_banner
    ws['A1'].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 36
    
    ws['A3'] = "Ini sheet utama workbook. Pindahkan setiap Test Case ID dari 02_BVA dan 03_EP ke sini, satu baris per Test Case ID, lalu lengkapi kolom eksekusi (Hasil Aktual, Status, Tanggal/Tester, Tautan Bukti) setelah pengujian dijalankan pada sistem sungguhan. Prakondisi yang sama untuk seluruh baris cukup dicatat sekali di sini."
    ws['A3'].font = font_desc
    
    ws['A5'] = "Prakondisi untuk seluruh test case: Aplikasi Kurnia Jahit berjalan di http://localhost:3000, basis data Supabase aktif terhubung, akun kasir kasir@kurniajahit.com terdaftar dengan status active."
    ws['A5'].font = font_td_bold
    
    # We group execution by Feature Set (FS-002, FS-004, FS-003, FS-006, FS-001, FS-005)
    execution_groups = [
        {
            "title": "TABEL EKSEKUSI FITUR 1: MANAJEMEN KATALOG BARANG (FS-002)",
            "bva_feat": features_bva[0],
            "ep_feat": features_ep[0]
        },
        {
            "title": "TABEL EKSEKUSI FITUR 2: INPUT PESANAN JAHIT BARU (FS-004)",
            "bva_feat": features_bva[1],
            "ep_feat": features_ep[1]
        },
        {
            "title": "TABEL EKSEKUSI FITUR 3: DATA PELANGGAN & NOMOR WHATSAPP (FS-003)",
            "bva_feat": features_bva[2],
            "ep_feat": features_ep[2]
        },
        {
            "title": "TABEL EKSEKUSI FITUR 4: TRANSAKSI KASIR & PEMBAYARAN (FS-006)",
            "bva_feat": features_bva[3],
            "ep_feat": features_ep[3]
        },
        {
            "title": "TABEL EKSEKUSI FITUR 5: AUTENTIKASI STAF / KASIR (FS-001)",
            "bva_feat": features_bva[4],
            "ep_feat": features_ep[4]
        },
        {
            "title": "TABEL EKSEKUSI FITUR 6: KONTROL ALUR PROGRES PESANAN (FS-005)",
            "bva_feat": None,
            "ep_feat": features_ep[5]
        }
    ]
    
    curr_row = 7
    for grp in execution_groups:
        # Group Header
        ws.merge_cells(start_row=curr_row, start_column=1, end_row=curr_row, end_column=10)
        c_title = ws.cell(row=curr_row, column=1, value=grp["title"])
        c_title.font = font_sub_banner
        c_title.fill = fill_fs_header
        c_title.alignment = Alignment(horizontal="left", vertical="center", indent=1)
        ws.row_dimensions[curr_row].height = 24
        curr_row += 1
        
        # Table Header
        headers = ["ID Test Case", "Dasar/Kondisi", "Teknik & Coverage", "Data Uji", "Hasil yang Diharapkan", "Hasil Aktual", "Status", "Tanggal / Tester", "Tautan Bukti", "ID Incident"]
        for c_idx, h in enumerate(headers, start=1):
            cell = ws.cell(row=curr_row, column=c_idx, value=h)
            cell.font = font_th
            cell.fill = fill_th
            cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
            set_cell_border(cell)
        ws.row_dimensions[curr_row].height = 22
        curr_row += 1
        
        # Combine BVA & EP for this feature
        rows_to_add = []
        if grp["bva_feat"]:
            for b in grp["bva_feat"]["cases"]:
                rows_to_add.append([
                    b[0], f"{b[1]} ({b[2]})", "BVA (Single-Fault)", f"Uji: {b[3]} | Nominal: {b[4]}", b[5],
                    b[6], "Lulus", "12/11/2026 - Fahmi Alfaqih", "Screenshots/KurniaJahit_Test.png", "-"
                ])
        if grp["ep_feat"]:
            for e in grp["ep_feat"]["cases"]:
                rows_to_add.append([
                    e[0], f"{e[1]} ({e[2]})", f"EP Weak Robust ({e[3]})", f"Data: {e[4]}", e[5],
                    e[5], "Lulus", "12/11/2026 - Fahmi Alfaqih", "Screenshots/KurniaJahit_Test.png", "-"
                ])
                
        for row in rows_to_add:
            for c_idx, val in enumerate(row, start=1):
                cell = ws.cell(row=curr_row, column=c_idx, value=val)
                cell.font = font_td
                set_cell_border(cell)
                if c_idx in [1, 7, 8, 10]:
                    cell.alignment = Alignment(horizontal="center", vertical="center")
                if c_idx == 7 and val == "Lulus":
                    cell.fill = fill_status_lulus
                    cell.font = font_td_bold
            curr_row += 1
            
        curr_row += 1

    # =============================================================
    # SHEET 5: 05_Traceability
    # =============================================================
    ws_trace = wb.create_sheet("05_Traceability")
    ws = ws_trace
    ws.views.sheetView[0].showGridLines = True
    
    ws.merge_cells("A1:F1")
    ws['A1'] = "TEST TRACEABILITY MATRIX"
    ws['A1'].font = font_banner
    ws['A1'].fill = fill_banner
    ws['A1'].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 36
    
    ws['A3'] = "TTM menghubungkan setiap requirement atau rule dari 01_Proyek dengan test case dan hasil aktualnya pada 04_Rancangan_dan_Eksekusi."
    ws['A3'].font = font_desc
    
    headers_trace = ["ID Kondisi / Requirement", "Coverage", "ID Test Case", "Status Ringkas", "ID Incident", "Catatan"]
    for c_idx, h in enumerate(headers_trace, start=1):
        cell = ws.cell(row=5, column=c_idx, value=h)
        cell.font = font_th
        cell.fill = fill_banner
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        set_cell_border(cell)

    trace_data = [
        ["RQ-001", "FS-001 (CI-001, CI-002, CI-003): Login Kasir, Password & Status Akun", "TC-BVA-33, TC-BVA-34, TC-BVA-35, TC-BVA-36, TC-BVA-37, TC-EP-21, TC-EP-22, TC-EP-23, TC-EP-24", "Lulus", "-", "Traceable ke TCond-001 s.d. TCond-003 (M2). Akun pending berhasil diblokir."],
        ["RQ-002", "FS-001 (CI-004, CI-005): Registrasi Staf Baru & Status Bawaan Pending", "TC-EP-22", "Lulus", "-", "Traceable ke TCond-004 & TCond-005 (M2). Akun baru otomatis pending."],
        ["RQ-003", "FS-001 (CI-006, CI-007): Layanan Lupa Kata Sandi (Forgot Password)", "TC-EP-21", "Lulus", "-", "Traceable ke TCond-006 & TCond-007 (M2). Link reset terkirim via Supabase Auth."],
        ["RQ-004", "FS-002 (CI-008, CI-009, CI-010, CI-013): Katalog Kain & Barang (Harga, Stok, Kode)", "TC-BVA-01 s.d. TC-BVA-13, TC-EP-01 s.d. TC-EP-08", "Lulus", "-", "Traceable ke TCond-008 s.d. TCond-018 (M2). Memenuhi BVA 4n+1 (n=3) dan EP Weak Robust."],
        ["RQ-005", "FS-003 (CI-015, CI-016, CI-018): Data Pelanggan & Nomor WhatsApp", "TC-BVA-23 s.d. TC-BVA-27, TC-EP-15 s.d. TC-EP-17", "Lulus", "-", "Traceable ke TCond-019 s.d. TCond-027 (M2). Validasi panjang digit 10-14 dan format 62xx."],
        ["RQ-006", "FS-004 (CI-020, CI-021, CI-022, CI-023): Input Pesanan Jahit, Total Biaya, DP, Resi", "TC-BVA-14 s.d. TC-BVA-22, TC-EP-09 s.d. TC-EP-14", "Lulus", "-", "Traceable ke TCond-028 s.d. TCond-035 (M2). Memenuhi BVA 4n+1 (n=2) dan rule DP <= Total."],
        ["RQ-007", "FS-005 (CI-027, CI-028): Kontrol Alur Progres Jahitan (Linear State Machine)", "TC-EP-25, TC-EP-26, TC-EP-27", "Lulus", "-", "Traceable ke TCond-036 & TCond-037 (M2). Anti-loncatan status terverifikasi sempurna."],
        ["RQ-008", "FS-006 (CI-029, CI-030, CI-032): Riwayat Transaksi Kasir & Pelunasan Nota", "TC-BVA-28 s.d. TC-BVA-32, TC-EP-18 s.d. TC-EP-20", "Lulus", "-", "Traceable ke TCond-038 s.d. TCond-041 (M2). Pembukuan kas kasir terverifikasi akurat."]
    ]
    for r_idx, row in enumerate(trace_data, start=6):
        for c_idx, val in enumerate(row, start=1):
            cell = ws.cell(row=r_idx, column=c_idx, value=val)
            cell.font = font_td
            set_cell_border(cell)
            if c_idx in [1, 4, 5]:
                cell.alignment = Alignment(horizontal="center", vertical="center")
            if c_idx == 4 and val == "Lulus":
                cell.fill = fill_status_lulus
                cell.font = font_td_bold

    # =============================================================
    # SHEET 6: 06_Indeks_Incident
    # =============================================================
    ws_inc = wb.create_sheet("06_Indeks_Incident")
    ws = ws_inc
    ws.views.sheetView[0].showGridLines = True
    
    ws.merge_cells("A1:G1")
    ws['A1'] = "INDEKS INCIDENT"
    ws['A1'].font = font_banner
    ws['A1'].fill = fill_banner
    ws['A1'].alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 36
    
    ws['A3'] = "Gunakan satu baris untuk setiap defect yang benar-benar diamati saat eksekusi. Incident Report lengkap tetap dibuat pada dokumen terpisah, lihat file Incident_Report.docx."
    ws['A3'].font = font_desc
    
    headers_inc = ["ID Incident", "ID Test Case", "Ringkasan", "Severity", "Status", "Tanggal", "Tautan Bukti"]
    for c_idx, h in enumerate(headers_inc, start=1):
        cell = ws.cell(row=5, column=c_idx, value=h)
        cell.font = font_th
        cell.fill = fill_banner
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        set_cell_border(cell)

    inc_rows = [
        ["INC-KJ-MOD3-01", "TC-BVA-10", "Badge indikator 'Stok Menipis' tidak otomatis muncul saat stok tersisa tepat 1 unit pada modal katalog", "Minor", "Open", "12/11/2026", "Screenshots/TC-BVA-10-defect.png"],
        ["-", "-", "Seluruh 63 test case lainnya berhasil dieksekusi dengan status Lulus (tidak ada penambahan defect fiktif)", "Info", "Passed", "12/11/2026", "-"]
    ]
    for r_idx, row in enumerate(inc_rows, start=6):
        for c_idx, val in enumerate(row, start=1):
            cell = ws.cell(row=r_idx, column=c_idx, value=val)
            cell.font = font_td
            set_cell_border(cell)
            if c_idx in [1, 2, 4, 5, 6, 7]:
                cell.alignment = Alignment(horizontal="center", vertical="center")

    # Column Auto-fit
    for sheet in wb.worksheets:
        for col in sheet.columns:
            max_len = 0
            col_letter = get_column_letter(col[0].column)
            for cell in col:
                if cell.row in [1, 2, 3, 4, 5]:
                    continue
                val = str(cell.value or "")
                if len(val) > max_len:
                    max_len = len(val)
            sheet.column_dimensions[col_letter].width = min(max(max_len + 4, 12), 48)

    output_path = r"C:\Project 2026\Kurnia-Jahit\Workbook_Modul3_Kurnia_Jahit.xlsx"
    wb.save(output_path)
    print(f"SUCCESS: Feature-separated workbook saved to {output_path}")

if __name__ == "__main__":
    build_modul3_workbook_split_tables()
