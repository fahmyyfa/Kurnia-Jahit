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

def create_whitebox_prelab_doc():
    doc = docx.Document()
    
    # Page setup
    for sec in doc.sections:
        sec.top_margin = Inches(1.0)
        sec.bottom_margin = Inches(1.0)
        sec.left_margin = Inches(1.0)
        sec.right_margin = Inches(1.0)
        
    color_title = RGBColor(0xEA, 0x58, 0x0C) # Orange theme like official template
    color_navy = RGBColor(0x1E, 0x3A, 0x8A) # Deep Navy
    color_sub = RGBColor(0x47, 0x55, 0x69)
    color_text = RGBColor(0x0F, 0x17, 0x2A)
    
    # -------------------------------------------------------------
    # Cover / Header Title (Matches White Box Testing Template)
    # -------------------------------------------------------------
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(36)
    p_title.paragraph_format.space_after = Pt(4)
    run_t = p_title.add_run("White-box Test Document")
    run_t.font.name = "Arial"
    run_t.font.size = Pt(24)
    run_t.font.bold = True
    run_t.font.color.rgb = color_title
    
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_after = Pt(48)
    run_sub = p_sub.add_run("<Kurnia Jahit>")
    run_sub.font.name = "Arial"
    run_sub.font.size = Pt(16)
    run_sub.font.bold = True
    run_sub.font.color.rgb = color_navy
    
    # Metadata Table (Version, Author, Description)
    tbl_meta = doc.add_table(rows=2, cols=3)
    tbl_meta.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_meta.autofit = False
    
    headers_meta = ["Version", "Author", "Description"]
    for c_idx, h in enumerate(headers_meta):
        c = tbl_meta.rows[0].cells[c_idx]
        c.text = h
        set_cell_background(c, "1E40AF")
        c.paragraphs[0].runs[0].font.name = "Calibri"
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        c.paragraphs[0].runs[0].font.size = Pt(10)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        
    meta_row = tbl_meta.rows[1].cells
    meta_row[0].text = "1"
    meta_row[1].text = "Fahmi Alfaqih (202310370311041)"
    meta_row[2].text = "Pre-Lab Module 4: Analisis Manual Statement Coverage & Branch Coverage pada fungsi validateWhatsApp (FS-003 Data Pelanggan)"
    
    for c_idx in range(3):
        cell = meta_row[c_idx]
        cell.paragraphs[0].runs[0].font.name = "Calibri"
        cell.paragraphs[0].runs[0].font.size = Pt(9.5)
        set_cell_background(cell, "FFFFFF")
        set_cell_margins(cell, top=100, bottom=100, left=140, right=140)
        if c_idx == 0:
            cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
            
    meta_widths = [Inches(1.0), Inches(2.3), Inches(3.2)]
    for row in tbl_meta.rows:
        for c_idx, w in enumerate(meta_widths):
            row.cells[c_idx].width = w
            
    doc.add_page_break()
    
    # -------------------------------------------------------------
    # 1. Statement Coverage Section
    # -------------------------------------------------------------
    h1 = doc.add_paragraph()
    r_h1 = h1.add_run("1. Statement Coverage")
    r_h1.font.name = "Arial"
    r_h1.font.size = Pt(13)
    r_h1.font.bold = True
    r_h1.font.color.rgb = color_navy
    
    # Code block container
    p_code = doc.add_paragraph()
    p_code.paragraph_format.space_before = Pt(6)
    p_code.paragraph_format.space_after = Pt(12)
    
    code_text = (
        "// File: src/lib/validators.ts\n"
        "// Fungsi: validateWhatsApp\n\n"
        "export const validateWhatsApp = (raw: string) => {\n"
        "  # S1: Evaluasi kondisi apakah input raw kosong atau hanya spasi\n"
        "  if (!raw || raw.trim().length === 0) {\n"
        "    # S2: Kembalikan objek error ketika nomor kosong\n"
        "    return { valid: false, error: 'Nomor WhatsApp wajib diisi.' };\n"
        "  }\n\n"
        "  # S3: Standarisasi format nomor seluler awalan 62\n"
        "  const formatted = formatWhatsAppNumber(raw);\n\n"
        "  # S4: Evaluasi regex format standar seluler Indonesia (62 + 9-13 digit)\n"
        "  if (!/^62[0-9]{9,13}$/.test(formatted)) {\n"
        "    # S5: Kembalikan objek error ketika format atau panjang digit salah\n"
        "    return { valid: false, error: 'Format nomor WhatsApp tidak valid (contoh: 08123456789 atau 628123456789).' };\n"
        "  }\n\n"
        "  # S6: Kembalikan status valid dan nomor yang sudah diformat\n"
        "  return { valid: true, formatted };\n"
        "};"
    )
    r_code = p_code.add_run(code_text)
    r_code.font.name = "Consolas"
    r_code.font.size = Pt(9)
    r_code.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)
    
    # Bullet points
    p_bp = doc.add_paragraph()
    r_bp1 = p_bp.add_run("• Function: ")
    r_bp1.font.bold = True
    p_bp.add_run("validateWhatsApp (FS-003 Data Pelanggan / RQ-005)\n")
    r_bp2 = p_bp.add_run("Target: ")
    r_bp2.font.bold = True
    p_bp.add_run("100% Statement Coverage\n")
    r_bp3 = p_bp.add_run("Total Statement: ")
    r_bp3.font.bold = True
    p_bp.add_run("6 (S1, S2, S3, S4, S5, S6)")
    for r in p_bp.runs:
        r.font.name = "Calibri"
        r.font.size = Pt(10)
        
    # Table Statement Coverage
    tbl_stmt = doc.add_table(rows=4, cols=5)
    tbl_stmt.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_stmt.autofit = False
    
    headers_stmt = ["ID Test", "Input (raw)", "Expected Output", "Covered Statements", "Cumulative Coverage"]
    for c_idx, h in enumerate(headers_stmt):
        c = tbl_stmt.rows[0].cells[c_idx]
        c.text = h
        set_cell_background(c, "1E40AF")
        c.paragraphs[0].runs[0].font.name = "Calibri"
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        c.paragraphs[0].runs[0].font.size = Pt(9)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        
    data_stmt = [
        ("TC-01", '""\n(string kosong)', '{\n  valid: false,\n  error: "Nomor WhatsApp wajib diisi."\n}', "S1, S2", "{S1, S2}"),
        ("TC-02", '"08123"\n(5 digit / invalid)', '{\n  valid: false,\n  error: "Format nomor WhatsApp tidak valid..."\n}', "S1, S3, S4, S5", "{S1, S2, S3, S4, S5}"),
        ("TC-03", '"081234567890"\n(12 digit / valid)', '{\n  valid: true,\n  formatted: "6281234567890"\n}', "S1, S3, S4, S6", "{S1, S2, S3, S4, S5, S6}")
    ]
    
    stmt_widths = [Inches(0.8), Inches(1.2), Inches(2.2), Inches(1.1), Inches(1.2)]
    for r_idx, row in enumerate(data_stmt, start=1):
        for c_idx, val in enumerate(row):
            c = tbl_stmt.rows[r_idx].cells[c_idx]
            c.text = val
            c.paragraphs[0].runs[0].font.name = "Calibri"
            c.paragraphs[0].runs[0].font.size = Pt(8.5)
            set_cell_background(c, "FFFFFF" if r_idx % 2 == 1 else "F8FAFC")
            if c_idx in [0, 3, 4]:
                c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
                
    for row in tbl_stmt.rows:
        for c_idx, w in enumerate(stmt_widths):
            row.cells[c_idx].width = w
            set_cell_margins(row.cells[c_idx], top=80, bottom=80, left=100, right=100)
            
    # Summary Box for Statement Coverage
    doc.add_paragraph().paragraph_format.space_before = Pt(8)
    tbl_sum_stmt = doc.add_table(rows=2, cols=2)
    tbl_sum_stmt.alignment = WD_TABLE_ALIGNMENT.CENTER
    
    r0 = tbl_sum_stmt.rows[0].cells
    r0[0].text = "Statements Covered After All Test Cases"
    r0[1].text = "{S1, S2, S3, S4, S5, S6}"
    r0[0].paragraphs[0].runs[0].font.bold = True
    r0[1].paragraphs[0].runs[0].font.bold = True
    r0[1].paragraphs[0].runs[0].font.color.rgb = RGBColor(0x16, 0xA3, 0x4A)
    
    r1 = tbl_sum_stmt.rows[1].cells
    r1[0].text = "Coverage Percentage"
    r1[1].text = "(6 / 6) * 100% = 100%"
    r1[0].paragraphs[0].runs[0].font.bold = True
    r1[1].paragraphs[0].runs[0].font.bold = True
    r1[1].paragraphs[0].runs[0].font.color.rgb = RGBColor(0x16, 0xA3, 0x4A)
    
    for r in tbl_sum_stmt.rows:
        r.cells[0].width = Inches(3.5)
        r.cells[1].width = Inches(3.0)
        set_cell_background(r.cells[0], "F1F5F9")
        set_cell_background(r.cells[1], "F1F5F9")
        set_cell_margins(r.cells[0], top=80, bottom=80, left=120, right=120)
        set_cell_margins(r.cells[1], top=80, bottom=80, left=120, right=120)

    doc.add_paragraph().paragraph_format.space_after = Pt(14)
    
    # -------------------------------------------------------------
    # 2. Branch Coverage Section
    # -------------------------------------------------------------
    h2 = doc.add_paragraph()
    r_h2 = h2.add_run("2. Branch Coverage")
    r_h2.font.name = "Arial"
    r_h2.font.size = Pt(13)
    r_h2.font.bold = True
    r_h2.font.color.rgb = color_navy
    
    p_b_desc = doc.add_paragraph()
    p_b_desc.add_run(
        "Fungsi validateWhatsApp memiliki 2 titik keputusan (Decision Points), menghasilkan total 4 cabang (Branches):\n"
        "1. Decision 1 (S1): if (!raw || raw.trim().length === 0)\n"
        "   • B1 (True branch): Input kosong / hanya spasi → mengeksekusi S2 (return error).\n"
        "   • B2 (False branch): Input terisi karakter → lanjut ke S3 dan S4.\n"
        "2. Decision 2 (S4): if (!/^62[0-9]{9,13}$/.test(formatted))\n"
        "   • B3 (True branch): Format tidak cocok regex (misal < 10 digit, > 14 digit, atau huruf) → mengeksekusi S5 (return error).\n"
        "   • B4 (False branch): Format cocok regex standar seluler RI → lanjut ke S6 (return valid sukses)."
    )
    for r in p_b_desc.runs:
        r.font.name = "Calibri"
        r.font.size = Pt(9.5)
        
    p_bp2 = doc.add_paragraph()
    r_bpt1 = p_bp2.add_run("• Function: ")
    r_bpt1.font.bold = True
    p_bp2.add_run("validateWhatsApp\n")
    r_bpt2 = p_bp2.add_run("Target: ")
    r_bpt2.font.bold = True
    p_bp2.add_run("100% Branch Coverage\n")
    r_bpt3 = p_bp2.add_run("Total Branches: ")
    r_bpt3.font.bold = True
    p_bp2.add_run("4 (B1, B2, B3, B4)")
    for r in p_bp2.runs:
        r.font.name = "Calibri"
        r.font.size = Pt(10)

    # Table Branch Coverage
    tbl_br = doc.add_table(rows=4, cols=6)
    tbl_br.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_br.autofit = False
    
    headers_br = ["ID Test", "Input (raw)", "Path Eksekusi", "Covered Branches", "Cumulative Branches", "Coverage %"]
    for c_idx, h in enumerate(headers_br):
        c = tbl_br.rows[0].cells[c_idx]
        c.text = h
        set_cell_background(c, "1E40AF")
        c.paragraphs[0].runs[0].font.name = "Calibri"
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        c.paragraphs[0].runs[0].font.size = Pt(9)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        
    data_br = [
        ("TC-01", '"" (kosong)', "S1(True) → S2", "B1", "{B1}", "25%"),
        ("TC-02", '"08123" (pendek)', "S1(False) → S3 → S4(True) → S5", "B2, B3", "{B1, B2, B3}", "75%"),
        ("TC-03", '"081234567890"', "S1(False) → S3 → S4(False) → S6", "B2, B4", "{B1, B2, B3, B4}", "100%")
    ]
    
    br_widths = [Inches(0.8), Inches(1.3), Inches(1.8), Inches(0.9), Inches(1.1), Inches(0.6)]
    for r_idx, row in enumerate(data_br, start=1):
        for c_idx, val in enumerate(row):
            c = tbl_br.rows[r_idx].cells[c_idx]
            c.text = val
            c.paragraphs[0].runs[0].font.name = "Calibri"
            c.paragraphs[0].runs[0].font.size = Pt(8.5)
            set_cell_background(c, "FFFFFF" if r_idx % 2 == 1 else "F8FAFC")
            if c_idx in [0, 3, 4, 5]:
                c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
                
    for row in tbl_br.rows:
        for c_idx, w in enumerate(br_widths):
            row.cells[c_idx].width = w
            set_cell_margins(row.cells[c_idx], top=80, bottom=80, left=100, right=100)

    # Summary Box for Branch Coverage
    doc.add_paragraph().paragraph_format.space_before = Pt(8)
    tbl_sum_br = doc.add_table(rows=2, cols=2)
    tbl_sum_br.alignment = WD_TABLE_ALIGNMENT.CENTER
    
    rb0 = tbl_sum_br.rows[0].cells
    rb0[0].text = "Branches Covered After All Test Cases"
    rb0[1].text = "{B1, B2, B3, B4}"
    rb0[0].paragraphs[0].runs[0].font.bold = True
    rb0[1].paragraphs[0].runs[0].font.bold = True
    rb0[1].paragraphs[0].runs[0].font.color.rgb = RGBColor(0x16, 0xA3, 0x4A)
    
    rb1 = tbl_sum_br.rows[1].cells
    rb1[0].text = "Branch Coverage Percentage"
    rb1[1].text = "(4 / 4) * 100% = 100%"
    rb1[0].paragraphs[0].runs[0].font.bold = True
    rb1[1].paragraphs[0].runs[0].font.bold = True
    rb1[1].paragraphs[0].runs[0].font.color.rgb = RGBColor(0x16, 0xA3, 0x4A)
    
    for r in tbl_sum_br.rows:
        r.cells[0].width = Inches(3.5)
        r.cells[1].width = Inches(3.0)
        set_cell_background(r.cells[0], "F1F5F9")
        set_cell_background(r.cells[1], "F1F5F9")
        set_cell_margins(r.cells[0], top=80, bottom=80, left=120, right=120)
        set_cell_margins(r.cells[1], top=80, bottom=80, left=120, right=120)

    # Catatan Kritis Perbedaan Coverage
    p_diff = doc.add_paragraph()
    p_diff.paragraph_format.space_before = Pt(12)
    p_diff.paragraph_format.space_after = Pt(4)
    r_d1 = p_diff.add_run("Catatan Kritis: Mengapa 100% Statement Coverage Belum Tentu Menjamin 100% Branch Coverage?\n")
    r_d1.font.bold = True
    r_d1.font.size = Pt(10)
    r_d1.font.color.rgb = color_navy
    r_d2 = p_diff.add_run(
        "Jika kita hanya mengeksekusi TC-01 dan TC-02, maka Statement Coverage sudah mencapai 83.3% (S1 s.d. S5 tercover). "
        "Namun, Branch Coverage baru mencapai 75% karena cabang B4 (jalur False dari Decision 2 / jalur sukses) belum pernah dilewati. "
        "Branch Coverage memaksa kita menguji seluruh alternatif keputusan (baik jalur benar maupun jalur salah), sehingga memberikan jaminan kualitas struktural logika yang jauh lebih ketat daripada Statement Coverage saja."
    )
    r_d2.font.size = Pt(9.5)
    r_d2.font.color.rgb = color_text

    doc.add_page_break()

    # -------------------------------------------------------------
    # 3. Lembar Simulasi Tanya-Jawab Pre-Lab (Cheatsheet Aslab)
    # -------------------------------------------------------------
    h3 = doc.add_paragraph()
    r_h3 = h3.add_run("3. Rangkuman Presentasi & Tanya-Jawab Pre-Lab dengan Asisten")
    r_h3.font.name = "Arial"
    r_h3.font.size = Pt(13)
    r_h3.font.bold = True
    r_h3.font.color.rgb = color_navy
    
    qa_list = [
        ("T: Fitur apa yang Anda analisis pada Pre-Lab Module 4 ini dan mengapa?",
         "J: Saya menganalisis fungsi validasi nomor WhatsApp (validateWhatsApp) yang berada di file src/lib/validators.ts. Fungsi ini merepresentasikan kebutuhan RQ-005 pada Feature Set FS-003 (Manajemen Data Pelanggan) dari modul sebelumnya. Fungsi ini dipilih karena merupakan pure logic function dengan percabangan yang jelas sehingga sangat ideal dan akurat untuk dianalisis secara manual menggunakan Statement Testing dan Branch Testing."),
        
        ("T: Berapa jumlah executable statement dan bagaimana Anda menghitung persentase coverage-nya?",
         "J: Fungsi ini memiliki 6 executable statement (S1 sampai S6). Dengan merancang 3 kasus uji manual (TC-01 untuk string kosong, TC-02 untuk nomor terlalu pendek, dan TC-03 untuk nomor valid), seluruh 6 statement berhasil dieksekusi setidaknya satu kali. Persentase Statement Coverage dihitung dengan rumus: (6 / 6) * 100% = 100%."),
         
        ("T: Berapa titik keputusan (decision points) dan jumlah cabang (branches) yang ada pada kode ini?",
         "J: Terdapat 2 decision points (titik percabangan if), yaitu S1 (pengecekan string kosong) dan S4 (pengecekan regex nomor seluler). Karena masing-masing decision point memiliki 2 kemungkinan hasil (True dan False), maka total ada 4 branches (B1, B2, B3, B4). Ketiga kasus uji kita berhasil mengeksekusi keempat branch tersebut sehingga mencapai 100% Branch Coverage."),
         
        ("T: Mengapa 100% Statement Coverage tidak selalu berarti 100% Branch Coverage?",
         "J: Karena Statement Testing hanya memastikan setiap baris kode instruksi pernah dilewati sekali, tetapi tidak menjamin semua cabang kondisi dievaluasi. Misalnya pada blok if tanpa else, jika kita hanya menguji kondisi True, statement di dalam if akan dieksekusi (statement tercover), tetapi cabang False (ketika kondisi tidak terpenuhi) tidak pernah diuji. Branch Coverage lebih ketat karena mewajibkan kedua cabang (True dan False) dari setiap percabangan dieksekusi.")
    ]
    
    for q, a in qa_list:
        p_q = doc.add_paragraph()
        p_q.paragraph_format.space_before = Pt(8)
        p_q.paragraph_format.space_after = Pt(2)
        r_q = p_q.add_run(q)
        r_q.font.name = "Arial"
        r_q.font.size = Pt(10)
        r_q.font.bold = True
        r_q.font.color.rgb = color_navy
        
        p_a = doc.add_paragraph()
        p_a.paragraph_format.space_after = Pt(6)
        r_a = p_a.add_run(a)
        r_a.font.name = "Calibri"
        r_a.font.size = Pt(9.5)
        r_a.font.color.rgb = color_text

    out_path = r"C:\Project 2026\Kurnia-Jahit\White_Box_Test_Document_Kurnia_Jahit_PreLab.docx"
    doc.save(out_path)
    print(f"SUCCESS: Pre-Lab White-Box docx saved to {out_path}")

if __name__ == "__main__":
    create_whitebox_prelab_doc()
