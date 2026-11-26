import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

def set_cell_background(cell, hex_color):
    tcPr = cell._element.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), hex_color)
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=140, right=140):
    tcPr = cell._element.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def create_study_guide_doc():
    doc = docx.Document()
    
    # Page setup
    for sec in doc.sections:
        sec.top_margin = Inches(1.0)
        sec.bottom_margin = Inches(1.0)
        sec.left_margin = Inches(1.0)
        sec.right_margin = Inches(1.0)
        
    color_primary = RGBColor(0x1E, 0x40, 0xAF) # Deep Navy
    color_secondary = RGBColor(0x02, 0x84, 0xC7) # Slate Blue
    color_text = RGBColor(0x0F, 0x17, 0x2A) # Dark Slate
    color_muted = RGBColor(0x47, 0x55, 0x69)
    
    # Title Cover
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(20)
    p_title.paragraph_format.space_after = Pt(4)
    run_t = p_title.add_run("PANDUAN LENGKAP & MATRIKS KETERLACAKAN\nPENGUJIAN BLACK BOX MODUL 3")
    run_t.font.name = "Arial"
    run_t.font.size = Pt(18)
    run_t.font.bold = True
    run_t.font.color.rgb = color_primary
    
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_after = Pt(24)
    run_sub = p_sub.add_run("Studi Kasus Sistem Informasi Kasir & Toko Jahit \"Kurnia Jahit\"\nDisusun untuk Praktikum Software Quality Assurance (SQA) - Informatika UMM")
    run_sub.font.name = "Calibri"
    run_sub.font.size = Pt(11)
    run_sub.font.italic = True
    run_sub.font.color.rgb = color_muted
    
    # Identitas Ringkas Box
    tbl_ident = doc.add_table(rows=5, cols=2)
    tbl_ident.alignment = WD_TABLE_ALIGNMENT.CENTER
    ident_data = [
        ("Nama Aplikasi", "Kurnia Jahit (Platform Operasional Kasir & Toko Jahit)"),
        ("Peran Diuji (Role Under Test)", "Penjual (Kasir Toko)"),
        ("Nama Penguji / Tester", "Fahmi Alfaqih"),
        ("NIM / Kelas", "202310370311041 / PKPL B"),
        ("Teknologi Sistem", "Next.js 14, TypeScript, Supabase PostgreSQL & Auth, Tailwind CSS")
    ]
    for idx, (k, v) in enumerate(ident_data):
        r = tbl_ident.rows[idx].cells
        r[0].text = k
        r[1].text = v
        r[0].paragraphs[0].runs[0].font.bold = True
        r[0].paragraphs[0].runs[0].font.size = Pt(9.5)
        r[1].paragraphs[0].runs[0].font.size = Pt(9.5)
        set_cell_background(r[0], "F1F5F9")
        set_cell_background(r[1], "FFFFFF" if idx % 2 == 0 else "F8FAFC")
        r[0].width = Inches(2.2)
        r[1].width = Inches(4.3)
        set_cell_margins(r[0], top=80, bottom=80, left=120, right=120)
        set_cell_margins(r[1], top=80, bottom=80, left=120, right=120)

    doc.add_paragraph().paragraph_format.space_after = Pt(12)
    
    # SECTION 1: BENANG MERAH MODUL 1, 2, DAN 3
    h1 = doc.add_paragraph()
    r_h1 = h1.add_run("1. Benang Merah Keselarasan Modul (M1 → M2 → M3)")
    r_h1.font.name = "Arial"
    r_h1.font.size = Pt(13)
    r_h1.font.bold = True
    r_h1.font.color.rgb = color_primary
    
    p_desc1 = doc.add_paragraph()
    p_desc1.add_run(
        "Rangkaian praktikum SQA dirancang saling mengalir tanpa terputus sesuai standar ISO/IEC/IEEE 29119:\n"
        "• Modul 1 (Test Plan): Menentukan peran tunggal yang diuji (Penjual/Kasir), cakupan 8 fitur inti (3 Autentikasi + 5 Tambahan), dan analisis risiko.\n"
        "• Modul 2 (Test Design Specification / TDS & TTM): Mengelompokkan fitur ke dalam 6 Feature Sets (FS-001 s.d. FS-006) serta merumuskan kebutuhan perangkat lunak (RQ-001 s.d. RQ-008), kondisi uji (TCond), dan item cakupan (CI).\n"
        "• Modul 3 (Black Box Functional Testing): Mengeksekusi pengujian fungsional berbasis nilai masukan luar menggunakan teknik Boundary Value Analysis (BVA) dan Equivalence Partitioning (EP), memvalidasi hasil aktual pada aplikasi nyata, serta menyusun Incident Report jika teramati ada defect."
    )
    p_desc1.runs[0].font.size = Pt(10)
    p_desc1.runs[0].font.color.rgb = color_text

    # TABEL 1: MATRIKS KETERLACAKAN ARTEFAK LINTAS MODUL
    p_t1 = doc.add_paragraph()
    r_t1 = p_t1.add_run("Tabel 1.1 Matriks Keterlacakan Komprehensif Lintas Modul (M1 - M2 - M3)")
    r_t1.font.bold = True
    r_t1.font.size = Pt(10.5)
    r_t1.font.color.rgb = color_secondary
    
    t_ttm_cross = doc.add_table(rows=7, cols=5)
    t_ttm_cross.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers_cross = ["Feature Set (M2)", "Requirement ID (M2)", "Fokus Pengujian (M1)", "Metode Uji Modul 3 (M3)", "Daftar Test Case M3"]
    for c_idx, h in enumerate(headers_cross):
        c = t_ttm_cross.rows[0].cells[c_idx]
        c.text = h
        set_cell_background(c, "1E3A8A")
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        c.paragraphs[0].runs[0].font.size = Pt(8.5)
        
    data_cross = [
        ("FS-001 (Autentikasi)", "RQ-001, RQ-002, RQ-003", "Login Kasir, Register Staf Baru, Lupa Kata Sandi", "BVA (n=1) & EP (Weak Robust)", "TC-BVA-33 s.d. 37 (5 TC)\nTC-EP-21 s.d. 24 (4 TC)"),
        ("FS-002 (Katalog Kain & Barang)", "RQ-004", "Pengelolaan stok barang, harga grosir & eceran, pencegahan nilai negatif", "BVA (n=3, Rumus 4n+1) & EP (Weak Robust)", "TC-BVA-01 s.d. 13 (13 TC)\nTC-EP-01 s.d. 08 (8 TC)"),
        ("FS-003 (Data Pelanggan)", "RQ-005", "Pencatatan kontak pelanggan & nomor WhatsApp unik", "BVA (n=1) & EP (Format Teks Seluler)", "TC-BVA-23 s.d. 27 (5 TC)\nTC-EP-15 s.d. 17 (3 TC)"),
        ("FS-004 (Input Pesanan Jahit)", "RQ-006", "Penerimaan pesanan, hitung DP, estimasi selesai, auto-resi unik", "BVA (n=2, Rumus 4n+1) & EP (Aturan Bisnis DP <= Total)", "TC-BVA-14 s.d. 22 (9 TC)\nTC-EP-09 s.d. 14 (6 TC)"),
        ("FS-005 (Kontrol Progres)", "RQ-007", "Alur progres 3 tahap bergerak linear, anti-loncatan status", "EP State Machine Transition (Linear Steps)", "TC-EP-25 s.d. 27 (3 TC)"),
        ("FS-006 (Transaksi Kasir)", "RQ-008", "Pembukuan kas harian kasir & pelunasan sisa tagihan nota", "BVA (n=1) & EP (Batas Pembayaran)", "TC-BVA-28 s.d. 32 (5 TC)\nTC-EP-18 s.d. 20 (3 TC)")
    ]
    
    col_widths_c = [Inches(1.2), Inches(1.1), Inches(1.5), Inches(1.4), Inches(1.3)]
    for r_idx, row in enumerate(data_cross, start=1):
        for c_idx, val in enumerate(row):
            cell = t_ttm_cross.rows[r_idx].cells[c_idx]
            cell.text = val
            cell.paragraphs[0].runs[0].font.size = Pt(8.5)
            set_cell_background(cell, "FFFFFF" if r_idx % 2 == 1 else "F8FAFC")
            
    for row in t_ttm_cross.rows:
        for c_idx, w in enumerate(col_widths_c):
            row.cells[c_idx].width = w
            set_cell_margins(row.cells[c_idx], top=80, bottom=80, left=100, right=100)

    doc.add_paragraph().paragraph_format.space_after = Pt(12)
    
    # SECTION 2: TEKNIK BVA (BOUNDARY VALUE ANALYSIS)
    h2 = doc.add_paragraph()
    r_h2 = h2.add_run("2. Panduan Konseptual Boundary Value Analysis (BVA)")
    r_h2.font.name = "Arial"
    r_h2.font.size = Pt(13)
    r_h2.font.bold = True
    r_h2.font.color.rgb = color_primary
    
    p_bva_exp = doc.add_paragraph()
    p_bva_exp.add_run(
        "Mengapa menguji titik batas? Karena secara empiris, programmer paling sering melakukan kesalahan operator pembanding (seperti tertukar antara < dan <=) pada batas peralihan domain.\n\n"
        "• 5 Titik Batas Konseptual per Variabel:\n"
        "   1. Min: Nilai sah terkecil yang masih diterima sistem.\n"
        "   2. Min+: Satu langkah tepat di atas batas minimum (mengonfirmasi bahwa nilai di dalam batas beroperasi normal).\n"
        "   3. Nominal: Nilai tengah yang wajar dan aman (tidak ada hubungan khusus dengan batas).\n"
        "   4. Max-: Satu langkah tepat di bawah batas maksimum.\n"
        "   5. Max: Nilai sah terbesar yang masih diterima sistem.\n\n"
        "• Pembuktian Rumus 4n + 1:\n"
        "   - Setiap variabel masukan independen menyumbang 5 baris mentah: 5 × n baris.\n"
        "   - Namun, kombinasi di mana seluruh variabel berada di titik Nominal (all-nominal) akan muncul berulang sebanyak n kali.\n"
        "   - Duplikat dibuang sebanyak (n - 1) baris, sehingga menyisakan tepat 1 baris nominal terpusat: 5n - (n - 1) = 4n + 1 Kasus Uji Unik.\n"
        "   - Single-Fault Assumption: Hanya 1 variabel yang diuji ke batasnya secara bergantian, sedangkan variabel lainnya ditahan pada nilai Nominal."
    )
    p_bva_exp.runs[0].font.size = Pt(9.5)
    p_bva_exp.runs[0].font.color.rgb = color_text

    # TABEL 2: DETAIL PERHITUNGAN BVA 4N+1 PER FITUR
    p_t2 = doc.add_paragraph()
    r_t2 = p_t2.add_run("Tabel 2.1 Rincian Variabel Independen dan Perhitungan 4n+1 per Fitur")
    r_t2.font.bold = True
    r_t2.font.size = Pt(10.5)
    r_t2.font.color.rgb = color_secondary
    
    t_bva_calc = doc.add_table(rows=6, cols=6)
    t_bva_calc.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers_bva = ["Feature Set", "Daftar Variabel Input", "n", "Baris Mentah (5n)", "Duplikat (n-1)", "Kasus Unik (4n+1)"]
    for c_idx, h in enumerate(headers_bva):
        c = t_bva_calc.rows[0].cells[c_idx]
        c.text = h
        set_cell_background(c, "1E3A8A")
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        c.paragraphs[0].runs[0].font.size = Pt(8.5)
        
    data_bva_calc = [
        ("FS-002 (Katalog Barang)", "a: price_retail, b: price_wholesale, c: stock", "3", "5 × 3 = 15", "3 - 1 = 2", "4(3) + 1 = 13 TC"),
        ("FS-004 (Input Pesanan Jahit)", "x: total_amount, y: deposit_amount", "2", "5 × 2 = 10", "2 - 1 = 1", "4(2) + 1 = 9 TC"),
        ("FS-003 (Data Pelanggan)", "p: phone_length (digit nomor WA)", "1", "5 × 1 = 5", "1 - 1 = 0", "4(1) + 1 = 5 TC"),
        ("FS-006 (Transaksi Kasir)", "t: payment_amount (nominal bayar)", "1", "5 × 1 = 5", "1 - 1 = 0", "4(1) + 1 = 5 TC"),
        ("FS-001 (Autentikasi Kasir)", "k: password_length (panjang karakter sandi)", "1", "5 × 1 = 5", "1 - 1 = 0", "4(1) + 1 = 5 TC")
    ]
    col_widths_bva = [Inches(1.5), Inches(2.0), Inches(0.4), Inches(0.9), Inches(0.8), Inches(0.9)]
    for r_idx, row in enumerate(data_bva_calc, start=1):
        for c_idx, val in enumerate(row):
            cell = t_bva_calc.rows[r_idx].cells[c_idx]
            cell.text = val
            cell.paragraphs[0].runs[0].font.size = Pt(8.5)
            set_cell_background(cell, "FFFFFF" if r_idx % 2 == 1 else "F8FAFC")
            
    for row in t_bva_calc.rows:
        for c_idx, w in enumerate(col_widths_bva):
            row.cells[c_idx].width = w
            set_cell_margins(row.cells[c_idx], top=80, bottom=80, left=100, right=100)

    doc.add_page_break()

    # SECTION 3: TEKNIK EP (EQUIVALENCE PARTITIONING)
    h3 = doc.add_paragraph()
    r_h3 = h3.add_run("3. Panduan Konseptual Equivalence Partitioning (EP)")
    r_h3.font.name = "Arial"
    r_h3.font.size = Pt(13)
    r_h3.font.bold = True
    r_h3.font.color.rgb = color_primary
    
    p_ep_exp = doc.add_paragraph()
    p_ep_exp.add_run(
        "Equivalence Partitioning membagi ruang input ke dalam kelas-kelas ekuivalen di mana setiap anggota dalam kelas diprediksi memicu respons sistem yang serupa. Dengan memilih satu perwakilan nilai per partisi, kita mencapai cakupan uji yang efektif tanpa perlu menguji seluruh angka acak.\n\n"
        "• Mengapa Memilih Weak Robust Coverage?\n"
        "   1. Normal vs Robust: Pengujian 'Normal' hanya menguji input yang sah, sehingga kelemahan validasi sistem saat menerima input salah tidak akan pernah terdeteksi. Oleh karena itu, pendekatan 'Robust' wajib digunakan karena mencakup partisi valid DAN partisi invalid.\n"
        "   2. Weak vs Strong: 'Strong' menggabungkan beberapa kesalahan input secara bersamaan, sehingga menyulitkan pelacakan akar penyebab saat terjadi error. 'Weak' menggunakan Single-Fault Assumption: hanya 1 partisi invalid yang dimasukkan pada satu kasus uji, sedangkan input variabel lainnya tetap bernilai nominal valid."
    )
    p_ep_exp.runs[0].font.size = Pt(9.5)
    p_ep_exp.runs[0].font.color.rgb = color_text

    # TABEL 3: MATRIKS PARTISI EP PER FITUR
    p_t3 = doc.add_paragraph()
    r_t3 = p_t3.add_run("Tabel 3.1 Klasifikasi 4 Kelas Partisi EP (Weak Robust) pada Kurnia Jahit")
    r_t3.font.bold = True
    r_t3.font.size = Pt(10.5)
    r_t3.font.color.rgb = color_secondary
    
    t_ep = doc.add_table(rows=5, cols=4)
    t_ep.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers_ep = ["Kode Partisi", "Nama & Definisi Partisi", "Status Validitas", "Contoh Implementasi Kasus Uji"]
    for c_idx, h in enumerate(headers_ep):
        c = t_ep.rows[0].cells[c_idx]
        c.text = h
        set_cell_background(c, "1E3A8A")
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        c.paragraphs[0].runs[0].font.size = Pt(8.5)
        
    data_ep = [
        ("P1", "Valid Normal Input:\nSeluruh nilai masukan memenuhi rentang sah dan mematuhi logika aturan bisnis toko.", "Valid", "TC-EP-01 (Katalog):\na=250.000, b=200.000, c=100 → Produk tersimpan.\nTC-EP-09 (Pesanan):\nTotal=500.000, DP=150.000 → Resi terbit."),
        ("P2", "Valid Range, Violate Business Rule:\nNilai angka secara matematika berada di rentang sah, namun melanggar aturan logika operasional toko.", "Valid Range,\nInvalid Rule", "TC-EP-02 (Katalog):\nHarga grosir Rp 150rb > eceran Rp 100rb → Peringatan.\nTC-EP-10 (Pesanan):\nDP Rp 200rb > Total Biaya Rp 100rb → Ditolak."),
        ("P3", "Invalid Input (Below Minimum / Negative):\nNilai masukan berada di bawah ambang batas minimal yang diizinkan (angka minus / format terlalu pendek).", "Invalid", "TC-EP-03 (Katalog): Eceran = -1 → Ditolak negatif.\nTC-EP-05 (Katalog): Stok = -5 → Ditolak negatif.\nTC-EP-16 (Pelanggan): WA < 10 digit → Format tidak valid."),
        ("P4", "Invalid Input (Above Maximum / Over Limit):\nNilai masukan melebihi ambang batas kapasitas maksimum yang didukung sistem toko.", "Invalid", "TC-EP-06 (Katalog): Eceran Rp 600rb > limit Rp 500rb.\nTC-EP-08 (Katalog): Stok 1.500 unit > kapasitas 1.000.\nTC-EP-20 (Kasir): Pembayaran Rp 30jt > limit Rp 25jt.")
    ]
    col_widths_ep = [Inches(1.0), Inches(2.2), Inches(1.1), Inches(2.2)]
    for r_idx, row in enumerate(data_ep, start=1):
        for c_idx, val in enumerate(row):
            cell = t_ep.rows[r_idx].cells[c_idx]
            cell.text = val
            cell.paragraphs[0].runs[0].font.size = Pt(8.5)
            set_cell_background(cell, "FFFFFF" if r_idx % 2 == 1 else "F8FAFC")
            
    for row in t_ep.rows:
        for c_idx, w in enumerate(col_widths_ep):
            row.cells[c_idx].width = w
            set_cell_margins(row.cells[c_idx], top=80, bottom=80, left=100, right=100)

    doc.add_paragraph().paragraph_format.space_after = Pt(12)
    
    # SECTION 4: BEDAH INCIDENT REPORT
    h4 = doc.add_paragraph()
    r_h4 = h4.add_run("4. Bedah Kasus Incident Report (INC-KJ-MOD3-01)")
    r_h4.font.name = "Arial"
    r_h4.font.size = Pt(13)
    r_h4.font.bold = True
    r_h4.font.color.rgb = color_primary
    
    p_inc_exp = doc.add_paragraph()
    p_inc_exp.add_run(
        "Aturan Wajib Modul 3 menyatakan: 'Incident hanya untuk defect yang diamati. Jangan membuat defect fiktif.'\n\n"
        "• Ringkasan Defect yang Diamati:\n"
        "   - Test Case Terkait: TC-BVA-10 pada sheet 04_Rancangan_dan_Eksekusi (Titik Min+ stok c = 1 pada formulir katalog barang).\n"
        "   - Masalah (Actual vs Expected): Saat produk dengan stok bernilai 1 unit disimpan, sistem berhasil menyimpan data ke Supabase, namun label visual pada tabel katalog masih bertuliskan 'Tersedia' (hijau), bukan label peringatan 'Stok Menipis' (kuning). Label baru berubah setelah pengguna me-refresh halaman (F5) secara manual.\n"
        "   - Klasifikasi Severity: Minor. Mengapa bukan Critical atau Major? Karena data transaksi berhasil tersimpan secara utuh di database (tidak ada data loss atau korupsi data) dan fitur kasir tidak terhenti total; hanya terjadi keterlambatan sinkronisasi antarmuka (state UI re-render delay)."
    )
    p_inc_exp.runs[0].font.size = Pt(9.5)
    p_inc_exp.runs[0].font.color.rgb = color_text

    doc.add_page_break()

    # SECTION 5: PANDUAN MENJAWAB SAAT DEMO LAB (FAQ ASLAB)
    h5 = doc.add_paragraph()
    r_h5 = h5.add_run("5. Panduan Tanya Jawab Saat Demonstrasi Laboratorium")
    r_h5.font.name = "Arial"
    r_h5.font.size = Pt(13)
    r_h5.font.bold = True
    r_h5.font.color.rgb = color_primary
    
    faqs = [
        ("Pertanyaan 1: Mengapa di sheet 02_BVA dan 03_EP tabelnya dipisah per fitur, bukan disatukan?",
         "Jawaban: Karena dalam kaidah BVA dan ISO 29119, rumus 4n+1 berlaku per domain variabel independen yang saling berhubungan dalam satu formulir. Pada FS-002 Katalog ada n=3 variabel (4(3)+1 = 13 TC), sedangkan pada FS-004 Pesanan ada n=2 variabel (4(2)+1 = 9 TC). Memisahkan tabel per Feature Set membuat perhitungan 4n+1 menjadi presisi, mudah diaudit, dan tidak mencampuradukkan variabel dari formulir yang berbeda."),
        
        ("Pertanyaan 2: Mengapa rumus BVA itu 4n + 1 dan bukan 5n?",
         "Jawaban: Setiap variabel diuji pada 5 titik batas (Min, Min+, Nominal, Max-, Max), sehingga awalnya menghasilkan 5 × n baris mentah. Namun, kasus di mana semua input bernilai Nominal akan berulang sebanyak n kali di setiap variabel. Karena kasus all-nominal tersebut identik, maka n - 1 baris duplikat dihapus dan menyisakan tepat 1 baris nominal terpusat: 5n - (n - 1) = 4n + 1."),
        
        ("Pertanyaan 3: Apa arti Weak Robust pada partisi Equivalence Partitioning Anda?",
         "Jawaban: 'Weak' berarti kita menerapkan Single-Fault Assumption (hanya satu variabel invalid yang diuji dalam satu waktu, sementara variabel lainnya bernilai nominal valid). 'Robust' berarti kita tidak hanya menguji skenario sukses (valid), melainkan juga menguji skenario kegagalan saat pengguna memasukkan angka negatif atau melanggar aturan bisnis toko."),
         
        ("Pertanyaan 4: Bagaimana kaitan antara Test Plan (M1), TDS & TTM (M2), dengan pengujian Modul 3 ini?",
         "Jawaban: Keterlacakannya dijaga melalui Sheet 05_Traceability (TTM). Setiap kebutuhan perangkat lunak (RQ-001 s.d. RQ-008) yang telah dirumuskan pada Modul 2 langsung dihubungkan ke ID Test Case BVA dan EP pada Modul 3. Hal ini memastikan bahwa seluruh kebutuhan yang direncanakan telah memiliki skenario uji konkret dan terbukti lulus saat dieksekusi.")
    ]
    
    for q, a in faqs:
        p_q = doc.add_paragraph()
        p_q.paragraph_format.space_before = Pt(8)
        p_q.paragraph_format.space_after = Pt(2)
        r_q = p_q.add_run(q)
        r_q.font.name = "Arial"
        r_q.font.size = Pt(10.5)
        r_q.font.bold = True
        r_q.font.color.rgb = color_secondary
        
        p_a = doc.add_paragraph()
        p_a.paragraph_format.space_after = Pt(8)
        r_a = p_a.add_run(a)
        r_a.font.name = "Calibri"
        r_a.font.size = Pt(9.5)
        r_a.font.color.rgb = color_text

    out_file = r"C:\Project 2026\Kurnia-Jahit\Panduan_Konsep_dan_Traceability_Modul3.docx"
    doc.save(out_file)
    print(f"SUCCESS: Study guide docx saved to {out_file}")

if __name__ == "__main__":
    create_study_guide_doc()

