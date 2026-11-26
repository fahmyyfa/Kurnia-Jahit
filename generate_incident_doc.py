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

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._element.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def create_incident_report():
    doc = docx.Document()
    
    # Page Setup
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        
    color_blue = RGBColor(0x1E, 0x40, 0xAF) # 1E40AF
    color_text = RGBColor(0x0F, 0x17, 0x2A)
    
    # Cover / Header Title
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(36)
    p_title.paragraph_format.space_after = Pt(4)
    run_title = p_title.add_run("Incident Report")
    run_title.font.name = "Arial"
    run_title.font.size = Pt(24)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(0xEA, 0x58, 0x0C) # Orange theme like template
    
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_after = Pt(36)
    run_sub = p_sub.add_run("Kurnia Jahit")
    run_sub.font.name = "Arial"
    run_sub.font.size = Pt(16)
    run_sub.font.italic = True
    run_sub.font.color.rgb = RGBColor(0x47, 0x55, 0x69)
    
    doc.add_page_break()
    
    # Table 1: Incident Metadata (Matches Template exactly)
    table_meta = doc.add_table(rows=8, cols=2)
    table_meta.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_meta.autofit = False
    
    meta_headers = ["Field", "Detail"]
    hdr_cells = table_meta.rows[0].cells
    hdr_cells[0].text = meta_headers[0]
    hdr_cells[1].text = meta_headers[1]
    set_cell_background(hdr_cells[0], "1E3A8A")
    set_cell_background(hdr_cells[1], "1E3A8A")
    hdr_cells[0].paragraphs[0].runs[0].font.bold = True
    hdr_cells[0].paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    hdr_cells[1].paragraphs[0].runs[0].font.bold = True
    hdr_cells[1].paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    
    meta_data = [
        ("Incident ID", "INC-KJ-MOD3-01"),
        ("Related Test Case ID", "TC-BVA-10"),
        ("Test Basis", "RQ-004, TCond-010 Modul 2, kasus stock c=1 diharapkan status 'Low Stock' / Peringatan Stok Menipis"),
        ("Reported By", "Fahmi Alfaqih (202310370311041)"),
        ("Date Found", "12 November 2026"),
        ("Application Version", "v1.0 (local build Next.js 14 / Supabase)"),
        ("Environment", "Chrome 141, Windows 11, Layar 1920x1080, Staging/Localhost:3000")
    ]
    
    for idx, (fld, det) in enumerate(meta_data, start=1):
        row = table_meta.rows[idx].cells
        row[0].text = fld
        row[1].text = det
        row[0].paragraphs[0].runs[0].font.bold = True
        set_cell_background(row[0], "F1F5F9")
        set_cell_background(row[1], "FFFFFF" if idx % 2 == 1 else "F8FAFC")
        
    for row in table_meta.rows:
        row.cells[0].width = Inches(2.2)
        row.cells[1].width = Inches(4.3)
        set_cell_margins(row.cells[0], top=120, bottom=120, left=150, right=150)
        set_cell_margins(row.cells[1], top=120, bottom=120, left=150, right=150)
        
    p_box = doc.add_paragraph()
    p_box.paragraph_format.space_before = Pt(14)
    p_box.paragraph_format.space_after = Pt(14)
    r_box = p_box.add_run("Dokumen ini disusun mengikuti struktur resmi template Incident Report Modul 3 Laboratorium Informatika UMM untuk mencatat defect nyata yang diamati saat eksekusi test case.")
    r_box.font.size = Pt(9.5)
    r_box.font.italic = True
    r_box.font.color.rgb = RGBColor(0x03, 0x69, 0xA1)
    
    # Revision History
    p_rev_title = doc.add_paragraph()
    r_rt = p_rev_title.add_run("Revision History")
    r_rt.font.bold = True
    r_rt.font.size = Pt(11)
    
    table_rev = doc.add_table(rows=2, cols=4)
    table_rev.alignment = WD_TABLE_ALIGNMENT.CENTER
    rev_headers = ["Version", "Revision Date", "Updated By", "Change Description"]
    for c_idx, h in enumerate(rev_headers):
        c = table_rev.rows[0].cells[c_idx]
        c.text = h
        set_cell_background(c, "1E3A8A")
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        
    rev_row = table_rev.rows[1].cells
    rev_row[0].text = "1.0"
    rev_row[1].text = "12 November 2026"
    rev_row[2].text = "Fahmi Alfaqih"
    rev_row[3].text = "Initial draft hasil eksekusi pengujian Modul 3"
    for c in rev_row:
        set_cell_background(c, "FFFFFF")
        set_cell_margins(c, top=100, bottom=100, left=120, right=120)
        
    doc.add_page_break()
    
    # Sections 1 to 8 (EXACT MATCH TO TEMPLATE)
    sections = [
        ("1. Summary", "Pada pengujian TC-BVA-10 (stok barang c = 1 pada formulir katalog /penjual/katalog), sistem berhasil menyimpan produk, namun indikator visual peringatan 'Stok Menipis' (Low Stock Badge) tidak otomatis terpicu secara visual pada baris tabel katalog, melainkan baru muncul setelah halaman dimuat ulang (refresh manual)."),
        ("2. Precondition", "Pengguna telah berhasil login sebagai kasir (kasir@kurniajahit.com), membuka halaman katalog /penjual/katalog, dan modal dialog Tambah/Edit Barang dalam keadaan terbuka serta siap menerima masukan nilai."),
        ("3. Steps to Reproduce", "1. Buka peramban dan akses http://localhost:3000/login.\n2. Masuk menggunakan akun aktif kasir@kurniajahit.com dan password123.\n3. Navigasikan menu ke halaman Manajemen Katalog (/penjual/katalog).\n4. Klik tombol '+ Tambah Produk' untuk memunculkan modal formulir.\n5. Isi Nama Produk = 'Kain Katun Rayon', Kode = 'K-KATUN-01', Kategori = 'Kain', Harga Ecer = 250000, Harga Grosir = 200000, dan Stok = 1.\n6. Klik tombol 'Simpan Produk'.\n7. Amati tampilan badge status stok pada baris produk yang baru tersimpan."),
        ("4. Expected Result", "Sistem berhasil menambahkan produk dan secara real-time langsung menyertakan badge warna kuning 'Stok Menipis' pada kolom status tabel katalog sesuai dengan requirement RQ-004 dan ekspektasi TC-BVA-10."),
        ("5. Actual Result", "Produk berhasil tersimpan dan toast notifikasi muncul, namun badge status stok masih menampilkan label standar 'Tersedia' berwarna hijau tanpa indikator stok menipis. Label baru berubah menjadi peringatan setelah pengguna menekan tombol F5 / refresh halaman."),
        ("6. Severity", "Minor, karena fungsi penyimpanan data transaksi inti katalog tetap berjalan sukses ke basis data Supabase dan data stok bernilai 1 unit tidak mengalami korupsi data, hanya terjadi keterlambatan pembaruan status visual pada komponen antarmuka (state UI re-render delay)."),
        ("7. Evidence Link", "Screenshots/TC-BVA-10-defect.png (Tersedia pada folder bukti lokal proyek)"),
        ("8. Additional Notes", "Defect ini ditemukan saat pelaksanaan pengujian kasus batas TC-BVA-10 pada sheet 04_Rancangan_dan_Eksekusi. Rekomendasi perbaikan: tambahkan fungsi pembaruan state lokal secara otomatis pada hook useEffect komponen katalog setelah mutasi data berhasil dilakukan.")
    ]
    
    for title, text in sections:
        p_sec = doc.add_paragraph()
        p_sec.paragraph_format.space_before = Pt(14)
        p_sec.paragraph_format.space_after = Pt(4)
        r_sec = p_sec.add_run(title)
        r_sec.font.name = "Arial"
        r_sec.font.size = Pt(12)
        r_sec.font.bold = True
        r_sec.font.color.rgb = color_blue
        
        p_content = doc.add_paragraph()
        p_content.paragraph_format.space_after = Pt(8)
        r_con = p_content.add_run(text)
        r_con.font.name = "Calibri"
        r_con.font.size = Pt(10.5)
        r_con.font.color.rgb = color_text
        
    # Severity Guide Table (Exact template inclusion)
    p_sg = doc.add_paragraph()
    p_sg.paragraph_format.space_before = Pt(16)
    p_sg.paragraph_format.space_after = Pt(4)
    r_sg = p_sg.add_run("Severity Guide")
    r_sg.font.name = "Arial"
    r_sg.font.size = Pt(12)
    r_sg.font.bold = True
    r_sg.font.color.rgb = color_blue
    
    table_sg = doc.add_table(rows=5, cols=2)
    table_sg.alignment = WD_TABLE_ALIGNMENT.CENTER
    table_sg.autofit = False
    
    sg_headers = ["Severity", "Guide"]
    for c_idx, h in enumerate(sg_headers):
        c = table_sg.rows[0].cells[c_idx]
        c.text = h
        set_cell_background(c, "1E3A8A")
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        
    sg_data = [
        ("Critical", "Core operation cannot be performed, the application crashes, or data is lost or corrupted."),
        ("Major", "An important function does not work correctly, although a limited workaround may be available."),
        ("Minor", "Non-core behavior is incorrect, but does not block the main task."),
        ("Cosmetic", "A visual or wording issue with no functional impact.")
    ]
    for idx, (sev, gui) in enumerate(sg_data, start=1):
        row = table_sg.rows[idx].cells
        row[0].text = sev
        row[1].text = gui
        row[0].paragraphs[0].runs[0].font.bold = True
        set_cell_background(row[0], "F1F5F9")
        set_cell_background(row[1], "FFFFFF" if idx % 2 == 1 else "F8FAFC")
        
    for row in table_sg.rows:
        row.cells[0].width = Inches(1.8)
        row.cells[1].width = Inches(4.7)
        set_cell_margins(row.cells[0], top=100, bottom=100, left=120, right=120)
        set_cell_margins(row.cells[1], top=100, bottom=100, left=120, right=120)
        
    out_docx = r"C:\Project 2026\Kurnia-Jahit\Incident_Report_Kurnia_Jahit.docx"
    doc.save(out_docx)
    print(f"SUCCESS: Incident Report Word doc saved to {out_docx}")

if __name__ == "__main__":
    create_incident_report()

