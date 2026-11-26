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

def create_whitebox_complete_doc():
    doc = docx.Document()
    
    # Page setup
    for sec in doc.sections:
        sec.top_margin = Inches(0.8)
        sec.bottom_margin = Inches(0.8)
        sec.left_margin = Inches(0.8)
        sec.right_margin = Inches(0.8)
        
    color_title = RGBColor(0xEA, 0x58, 0x0C) # Orange theme like official template
    color_navy = RGBColor(0x1E, 0x3A, 0x8A)  # Deep Navy
    color_sub = RGBColor(0x47, 0x55, 0x69)
    color_text = RGBColor(0x0F, 0x17, 0x2A)
    color_code = RGBColor(0x1E, 0x29, 0x3B)
    color_green = RGBColor(0x16, 0xA3, 0x4A)
    
    # =============================================================
    # HALAMAN 1: COVER & METADATA
    # =============================================================
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(40)
    p_title.paragraph_format.space_after = Pt(4)
    run_t = p_title.add_run("White-box Test Document")
    run_t.font.name = "Arial"
    run_t.font.size = Pt(26)
    run_t.font.bold = True
    run_t.font.color.rgb = color_title
    
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_after = Pt(48)
    run_sub = p_sub.add_run("<Kurnia Jahit>")
    run_sub.font.name = "Arial"
    run_sub.font.size = Pt(18)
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
        set_cell_margins(c, top=120, bottom=120, left=140, right=140)
        
    meta_row = tbl_meta.rows[1].cells
    meta_row[0].text = "1"
    meta_row[1].text = "Fahmi Alfaqih (202310370311041)"
    meta_row[2].text = "Laporan Pengujian White-Box Testing & Unit Testing Module 4: Statement Coverage, Branch Coverage, Jest Testing (AAA Pattern), Test Double Implementation (Stub & Spy), serta Built-in Code Coverage Report."
    
    for c_idx in range(3):
        cell = meta_row[c_idx]
        cell.paragraphs[0].runs[0].font.name = "Calibri"
        cell.paragraphs[0].runs[0].font.size = Pt(9.5)
        set_cell_background(cell, "FFFFFF")
        set_cell_margins(cell, top=120, bottom=120, left=140, right=140)
        if c_idx == 0:
            cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
            
    meta_widths = [Inches(1.0), Inches(2.2), Inches(3.6)]
    for row in tbl_meta.rows:
        for c_idx, w in enumerate(meta_widths):
            row.cells[c_idx].width = w
            
    doc.add_page_break()
    
    # =============================================================
    # HALAMAN 2: 1. STATEMENT COVERAGE
    # =============================================================
    h1 = doc.add_paragraph()
    r_h1 = h1.add_run("1. Statement Coverage")
    r_h1.font.name = "Arial"
    r_h1.font.size = Pt(14)
    r_h1.font.bold = True
    r_h1.font.color.rgb = color_navy
    
    # Code block container
    p_code = doc.add_paragraph()
    p_code.paragraph_format.space_before = Pt(4)
    p_code.paragraph_format.space_after = Pt(10)
    
    code_text = (
        "// File: src/lib/validators.ts\n"
        "// Feature: FS-003 Data Pelanggan / RQ-005 (Validasi Nomor WhatsApp)\n\n"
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
    r_code.font.size = Pt(8.5)
    r_code.font.color.rgb = color_code
    
    # Bullet points
    p_bp = doc.add_paragraph()
    p_bp.paragraph_format.space_after = Pt(8)
    r_bp1 = p_bp.add_run("● Function: ")
    r_bp1.font.bold = True
    p_bp.add_run("validateWhatsApp\n")
    r_bp2 = p_bp.add_run("Target: ")
    r_bp2.font.bold = True
    p_bp.add_run("100% Statement Coverage\n")
    r_bp3 = p_bp.add_run("Total Statement: ")
    r_bp3.font.bold = True
    p_bp.add_run("6 (S1, S2, S3, S4, S5, S6)")
    for r in p_bp.runs:
        r.font.name = "Calibri"
        r.font.size = Pt(9.5)
        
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
    
    stmt_widths = [Inches(0.8), Inches(1.2), Inches(2.3), Inches(1.1), Inches(1.4)]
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
            set_cell_margins(row.cells[c_idx], top=70, bottom=70, left=90, right=90)
            
    # Summary Box for Statement Coverage
    doc.add_paragraph().paragraph_format.space_before = Pt(6)
    tbl_sum_stmt = doc.add_table(rows=2, cols=2)
    tbl_sum_stmt.alignment = WD_TABLE_ALIGNMENT.CENTER
    
    r0 = tbl_sum_stmt.rows[0].cells
    r0[0].text = "Statements Covered After All Test Cases"
    r0[1].text = "{S1, S2, S3, S4, S5, S6}"
    r0[0].paragraphs[0].runs[0].font.bold = True
    r0[1].paragraphs[0].runs[0].font.bold = True
    r0[1].paragraphs[0].runs[0].font.color.rgb = color_green
    
    r1 = tbl_sum_stmt.rows[1].cells
    r1[0].text = "Coverage Percentage"
    r1[1].text = "(6 / 6) * 100% = 100%"
    r1[0].paragraphs[0].runs[0].font.bold = True
    r1[1].paragraphs[0].runs[0].font.bold = True
    r1[1].paragraphs[0].runs[0].font.color.rgb = color_green
    
    for r in tbl_sum_stmt.rows:
        r.cells[0].width = Inches(3.6)
        r.cells[1].width = Inches(3.2)
        set_cell_background(r.cells[0], "F1F5F9")
        set_cell_background(r.cells[1], "F1F5F9")
        set_cell_margins(r.cells[0], top=70, bottom=70, left=100, right=100)
        set_cell_margins(r.cells[1], top=70, bottom=70, left=100, right=100)

    doc.add_page_break()

    # =============================================================
    # HALAMAN 3: 2. BRANCH COVERAGE
    # =============================================================
    h2 = doc.add_paragraph()
    r_h2 = h2.add_run("2. Branch Coverage")
    r_h2.font.name = "Arial"
    r_h2.font.size = Pt(14)
    r_h2.font.bold = True
    r_h2.font.color.rgb = color_navy
    
    p_b_desc = doc.add_paragraph()
    p_b_desc.paragraph_format.space_before = Pt(4)
    p_b_desc.paragraph_format.space_after = Pt(6)
    p_b_desc.add_run(
        "Fungsi validateWhatsApp memiliki 2 titik keputusan (Decision Points) yang menghasilkan total 4 cabang logika (Branches):\n"
        "1. Decision Point 1 (S1): if (!raw || raw.trim().length === 0)\n"
        "   • B1 (True branch): Input kosong / hanya spasi → mengeksekusi S2 (return error validasi).\n"
        "   • B2 (False branch): Input terisi karakter → melanjut ke S3 dan evaluasi S4.\n"
        "2. Decision Point 2 (S4): if (!/^62[0-9]{9,13}$/.test(formatted))\n"
        "   • B3 (True branch): Format tidak cocok regex (misal < 10 digit atau > 14 digit) → mengeksekusi S5 (return error format).\n"
        "   • B4 (False branch): Format cocok regex standar seluler RI → melanjut ke S6 (return valid sukses)."
    )
    for r in p_b_desc.runs:
        r.font.name = "Calibri"
        r.font.size = Pt(9.5)
        
    p_bp2 = doc.add_paragraph()
    p_bp2.paragraph_format.space_after = Pt(8)
    r_bpt1 = p_bp2.add_run("● Function: ")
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
        r.font.size = Pt(9.5)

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
        ("TC-02", '"08123" (5 digit)', "S1(False) → S3 → S4(True) → S5", "B2, B3", "{B1, B2, B3}", "75%"),
        ("TC-03", '"081234567890"', "S1(False) → S3 → S4(False) → S6", "B2, B4", "{B1, B2, B3, B4}", "100%")
    ]
    
    br_widths = [Inches(0.8), Inches(1.3), Inches(1.8), Inches(0.9), Inches(1.2), Inches(0.8)]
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
            set_cell_margins(row.cells[c_idx], top=70, bottom=70, left=90, right=90)

    # Summary Box for Branch Coverage
    doc.add_paragraph().paragraph_format.space_before = Pt(6)
    tbl_sum_br = doc.add_table(rows=2, cols=2)
    tbl_sum_br.alignment = WD_TABLE_ALIGNMENT.CENTER
    
    rb0 = tbl_sum_br.rows[0].cells
    rb0[0].text = "Branches Covered After All Test Cases"
    rb0[1].text = "{B1, B2, B3, B4}"
    rb0[0].paragraphs[0].runs[0].font.bold = True
    rb0[1].paragraphs[0].runs[0].font.bold = True
    rb0[1].paragraphs[0].runs[0].font.color.rgb = color_green
    
    rb1 = tbl_sum_br.rows[1].cells
    rb1[0].text = "Branch Coverage Percentage"
    rb1[1].text = "(4 / 4) * 100% = 100%"
    rb1[0].paragraphs[0].runs[0].font.bold = True
    rb1[1].paragraphs[0].runs[0].font.bold = True
    rb1[1].paragraphs[0].runs[0].font.color.rgb = color_green
    
    for r in tbl_sum_br.rows:
        r.cells[0].width = Inches(3.6)
        r.cells[1].width = Inches(3.2)
        set_cell_background(r.cells[0], "F1F5F9")
        set_cell_background(r.cells[1], "F1F5F9")
        set_cell_margins(r.cells[0], top=70, bottom=70, left=100, right=100)
        set_cell_margins(r.cells[1], top=70, bottom=70, left=100, right=100)

    # Catatan Kritis Perbedaan Coverage
    p_diff = doc.add_paragraph()
    p_diff.paragraph_format.space_before = Pt(8)
    p_diff.paragraph_format.space_after = Pt(2)
    r_d1 = p_diff.add_run("Catatan Kritis: Korelasi Statement Coverage vs Branch Coverage\n")
    r_d1.font.bold = True
    r_d1.font.size = Pt(9.5)
    r_d1.font.color.rgb = color_navy
    r_d2 = p_diff.add_run(
        "Jika kita hanya mengeksekusi TC-01 dan TC-02, Statement Coverage sudah mencapai 83.3% (S1 s.d. S5 tercover). "
        "Namun, Branch Coverage baru mencapai 75% karena cabang B4 (jalur False dari Decision 2 / jalur sukses) belum terlewati. "
        "Dengan menambahkan TC-03, kedua metrik berhasil mencapai 100% secara sempurna."
    )
    r_d2.font.size = Pt(9)
    r_d2.font.color.rgb = color_text

    doc.add_page_break()

    # =============================================================
    # HALAMAN 4: PRACTICUM - UNIT / INTEGRATION TESTING (AAA PATTERN)
    # =============================================================
    h_prac = doc.add_paragraph()
    r_prac = h_prac.add_run("Practicum: Unit/Integration Testing")
    r_prac.font.name = "Arial"
    r_prac.font.size = Pt(14)
    r_prac.font.bold = True
    r_prac.font.color.rgb = color_navy
    
    p_sub_prac = doc.add_paragraph()
    p_sub_prac.paragraph_format.space_after = Pt(10)
    r_subp = p_sub_prac.add_run("Customized for your project: Kurnia Jahit (Next.js & TypeScript Testing Suite)")
    r_subp.font.name = "Calibri"
    r_subp.font.size = Pt(10)
    r_subp.font.italic = True
    r_subp.font.color.rgb = color_sub

    # Practicum Table (Matches Template exact columns/rows)
    tbl_prac = doc.add_table(rows=5, cols=2)
    tbl_prac.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_prac.autofit = False
    
    prac_rows_data = [
        ("Judul", "Fitur Validasi Nomor WhatsApp Pelanggan (FS-003 Data Pelanggan / RQ-005)"),
        ("Testing", 
         "// Cuplikan Implementasi Unit Test Pola AAA (Arrange-Act-Assert) dengan Jest\n"
         "// File: src/__tests__/validators.test.ts\n\n"
         "describe('Unit Testing: validateWhatsApp (FS-003 Data Pelanggan)', () => {\n"
         "  // TC-01: Empty input test\n"
         "  it('TC-01: should return error when WhatsApp input is empty (Covers S1, S2, B1)', () => {\n"
         "    const inputRaw = ''; // Arrange\n"
         "    const result = validateWhatsApp(inputRaw); // Act\n"
         "    expect(result.valid).toBe(false); // Assert\n"
         "    expect(result.error).toBe('Nomor WhatsApp wajib diisi.');\n"
         "  });\n\n"
         "  // TC-02: Invalid format test\n"
         "  it('TC-02: should return error when WhatsApp format is invalid (Covers S1, S3, S4, S5, B2, B3)', () => {\n"
         "    const inputRaw = '08123'; // Arrange (terlalu pendek / 5 digit)\n"
         "    const result = validateWhatsApp(inputRaw); // Act\n"
         "    expect(result.valid).toBe(false); // Assert\n"
         "    expect(result.error).toContain('Format nomor WhatsApp tidak valid');\n"
         "  });\n\n"
         "  // TC-03: Valid number test\n"
         "  it('TC-03: should return valid for standard Indonesian phone number (Covers S1, S3, S4, S6, B2, B4)', () => {\n"
         "    const inputRaw = '081234567890'; // Arrange\n"
         "    const result = validateWhatsApp(inputRaw); // Act\n"
         "    expect(result.valid).toBe(true); // Assert\n"
         "    expect(result.formatted).toBe('6281234567890');\n"
         "  });\n"
         "});"
        ),
        ("Description",
         "Pengujian unit ini menggunakan Jest Test Runner dan ts-jest untuk menguji fungsi murni (pure function) validateWhatsApp secara otomatis. "
         "Setiap pengujian mengadopsi pola standar AAA (Arrange, Act, Assert):\n"
         "1. Arrange: Menyiapkan variabel input nomor telepon seluler uji (misal string kosong, format pendek invalid, dan format valid 081234567890).\n"
         "2. Act: Mengeksekusi fungsi unit target validateWhatsApp(inputRaw).\n"
         "3. Assert: Memvalidasi kecocokan nilai kembalian objek hasil uji terhadap kriteria yang diharapkan (status kevalidan dan pesan error/nomor terformat).\n\n"
         "Pengujian ini menjamin 100% Statement Coverage (semua baris instruksi dieksekusi) dan 100% Branch Coverage (semua kondisi percabangan diuji secara menyeluruh)."
        ),
        ("Result",
         "PASS  src/__tests__/validators.test.ts\n"
         "  Unit Testing: validateWhatsApp (FS-003 Data Pelanggan)\n"
         "    √ TC-01: should return error when WhatsApp input is empty (Covers S1, S2, B1) (4 ms)\n"
         "    √ TC-02: should return error when WhatsApp format is invalid or too short (Covers S1, S3, S4, S5, B2, B3) (1 ms)\n"
         "    √ TC-03: should return valid and formatted number for standard Indonesian phone number (Covers S1, S3, S4, S6, B2, B4) (1 ms)\n"
         "    Test Double 1: Stub Implementation\n"
         "      √ should process customer registration using a Stub validator response (2 ms)\n"
         "    Test Double 2: Spy Implementation\n"
         "      √ should spy on validateWhatsApp execution and verify invocation arguments (2 ms)\n\n"
         "Test Suites: 1 passed, 1 total\n"
         "Tests:       5 passed, 5 total\n"
         "Snapshots:   0 total\n"
         "Time:        0.712 s\n"
         "Ran all test suites."
        ),
        ("Commit Link", "https://github.com/fahmyyfa/Kurnia-Jahit/commit/e99d9b2e04bf1f7d4554b5dfd0c6499696cf1e4a")
    ]
    
    for r_idx, (label, content) in enumerate(prac_rows_data):
        c0 = tbl_prac.rows[r_idx].cells[0]
        c1 = tbl_prac.rows[r_idx].cells[1]
        c0.text = label
        c1.text = content
        
        # Style label
        set_cell_background(c0, "1E40AF" if r_idx == 0 else "DBEAFE")
        c0.paragraphs[0].runs[0].font.name = "Calibri"
        c0.paragraphs[0].runs[0].font.bold = True
        c0.paragraphs[0].runs[0].font.size = Pt(9.5)
        c0.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF) if r_idx == 0 else color_navy
        
        # Style content
        set_cell_background(c1, "FFFFFF" if r_idx % 2 == 1 else "F8FAFC")
        p_c1 = c1.paragraphs[0]
        if r_idx in [1, 3]: # Code / Terminal output
            p_c1.runs[0].font.name = "Consolas"
            p_c1.runs[0].font.size = Pt(8)
            p_c1.runs[0].font.color.rgb = color_code
        else:
            p_c1.runs[0].font.name = "Calibri"
            p_c1.runs[0].font.size = Pt(9)
            p_c1.runs[0].font.color.rgb = color_text
            
        c0.width = Inches(1.3)
        c1.width = Inches(5.5)
        set_cell_margins(c0, top=80, bottom=80, left=100, right=100)
        set_cell_margins(c1, top=80, bottom=80, left=100, right=100)

    doc.add_page_break()

    # =============================================================
    # HALAMAN 5: TEST DOUBLE IMPLEMENTATION
    # =============================================================
    h_td = doc.add_paragraph()
    r_td = h_td.add_run("TEST DOUBLE IMPLEMENTATION")
    r_td.font.name = "Arial"
    r_td.font.size = Pt(14)
    r_td.font.bold = True
    r_td.font.color.rgb = color_navy
    
    p_td_sub = doc.add_paragraph()
    p_td_sub.paragraph_format.space_after = Pt(10)
    r_td_sub = p_td_sub.add_run("Implement at least two different types of Test Double: Stub & Spy")
    r_td_sub.font.name = "Calibri"
    r_td_sub.font.size = Pt(10)
    r_td_sub.font.italic = True
    r_td_sub.font.color.rgb = color_sub

    # Test Double Table
    tbl_td = doc.add_table(rows=3, cols=4)
    tbl_td.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_td.autofit = False
    
    headers_td = ["Test Double", "Type", "Purpose", "Reason for Selection"]
    for c_idx, h in enumerate(headers_td):
        c = tbl_td.rows[0].cells[c_idx]
        c.text = h
        set_cell_background(c, "1E40AF")
        c.paragraphs[0].runs[0].font.name = "Calibri"
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        c.paragraphs[0].runs[0].font.size = Pt(9.5)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        
    td_data = [
        ("Test Double 1", "Stub", 
         "Menyediakan data respons validasi yang telah ditentukan sebelumnya (predefined deterministic response: valid: true, formatted: '628999888777') untuk mengisolasi pengujian dependensi registrasi pelanggan.",
         "Stub dipilih karena pada saat menguji alur registrasi data pelanggan (registerCustomerService), kita hanya ingin memverifikasi logika pembuatan entitas pelanggan secara mandiri tanpa bergantung pada keaslian input atau komputasi parsing nomor WhatsApp."),
        ("Test Double 2", "Spy", 
         "Memonitor, merekam, dan memverifikasi interaksi pemanggilan fungsi validateWhatsApp (memastikan jumlah pemanggilan tepat 1 kali dan argumen input sesuai dengan form pendaftaran).",
         "Spy dipilih untuk melakukan Behavioral Verification (memverifikasi perilaku antar komponen). Spy membuktikan bahwa modul layanan pendaftaran benar-benar mengeksekusi validasi nomor kontak pelanggan tanpa perlu mengubah implementasi asli fungsi tersebut.")
    ]
    
    td_widths = [Inches(1.1), Inches(0.9), Inches(2.4), Inches(2.4)]
    for r_idx, row in enumerate(td_data, start=1):
        for c_idx, val in enumerate(row):
            c = tbl_td.rows[r_idx].cells[c_idx]
            c.text = val
            c.paragraphs[0].runs[0].font.name = "Calibri"
            c.paragraphs[0].runs[0].font.size = Pt(8.5)
            set_cell_background(c, "FFFFFF" if r_idx % 2 == 1 else "F8FAFC")
            if c_idx in [0, 1]:
                c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
                
    for row in tbl_td.rows:
        for c_idx, w in enumerate(td_widths):
            row.cells[c_idx].width = w
            set_cell_margins(row.cells[c_idx], top=80, bottom=80, left=90, right=90)
            
    # Notes Section
    p_notes = doc.add_paragraph()
    p_notes.paragraph_format.space_before = Pt(12)
    p_notes.paragraph_format.space_after = Pt(4)
    r_nt = p_notes.add_run("Notes: Explanation on How Test Doubles Help Isolate the Unit Under Test\n")
    r_nt.font.name = "Arial"
    r_nt.font.bold = True
    r_nt.font.size = Pt(10)
    r_nt.font.color.rgb = color_navy
    
    p_notes_body = doc.add_paragraph()
    p_notes_body.paragraph_format.space_after = Pt(10)
    p_notes_body.add_run(
        "1. Isolasi Independensi dengan Stub: Dalam arsitektur sistem Kurnia Jahit, fungsi validasi seringkali menjadi dependensi bagi service level di atasnya. "
        "Dengan menyuntikkan Stub, service registrasi pelanggan dapat diuji tanpa khawatir adanya kegagalan pada parser string WhatsApp. "
        "Stub mengeliminasi efek samping (side effects) dan memastikan pengujian fokus hanya pada unit sistem yang bersangkutan.\n\n"
        "2. Verifikasi Perilaku dengan Spy: Spy bertindak sebagai wrapper transparan di sekeliling fungsi validateWhatsApp asli menggunakan jest.spyOn(). "
        "Hal ini memungkinkan kita membuktikan bahwa service pelanggan berinteraksi dengan kontrak validasi secara benar (disebut behavioral contract), "
        "memeriksa toHaveBeenCalledTimes(1) dan toHaveBeenCalledWith('081299988877'), sekaligus membersihkan kembali spy dengan spy.mockRestore()."
    )
    for r in p_notes_body.runs:
        r.font.name = "Calibri"
        r.font.size = Pt(9)
        r.font.color.rgb = color_text

    # Code Snippet for Test Doubles
    p_td_code = doc.add_paragraph()
    p_td_code.paragraph_format.space_before = Pt(4)
    p_td_code.paragraph_format.space_after = Pt(10)
    
    td_code_text = (
        "// Cuplikan Implementasi Test Double (Stub & Spy) pada src/__tests__/validators.test.ts\n\n"
        "// 1. STUB IMPLEMENTATION\n"
        "const validatorStub = jest.fn((raw: string) => ({\n"
        "  valid: true,\n"
        "  formatted: '628999888777',\n"
        "}));\n"
        "const result = registerCustomerService({ name: 'Fahmi', phone: '08999888777' }, validatorStub);\n"
        "expect(result.customer.phone).toBe('628999888777');\n\n"
        "// 2. SPY IMPLEMENTATION\n"
        "const spyValidate = jest.spyOn(validators, 'validateWhatsApp');\n"
        "const serviceResult = processCustomerContact('081299988877');\n"
        "expect(spyValidate).toHaveBeenCalledTimes(1);\n"
        "expect(spyValidate).toHaveBeenCalledWith('081299988877');\n"
        "spyValidate.mockRestore();"
    )
    r_td_code = p_td_code.add_run(td_code_text)
    r_td_code.font.name = "Consolas"
    r_td_code.font.size = Pt(8.5)
    r_td_code.font.color.rgb = color_code

    doc.add_page_break()

    # =============================================================
    # HALAMAN 6: CODE COVERAGE REPORT (BUILT-IN JEST/ISTANBUL) & GITHUB ISSUES
    # =============================================================
    p_cov_intro = doc.add_paragraph()
    p_cov_intro.paragraph_format.space_before = Pt(4)
    p_cov_intro.paragraph_format.space_after = Pt(8)
    r_ci = p_cov_intro.add_run(
        "It is advisable to attach the built-in test coverage report generated by the tools you are using at the end of the document. "
        "Below is the official test coverage report generated by Istanbul / Jest for the Kurnia Jahit Next.js & TypeScript project:"
    )
    r_ci.font.name = "Calibri"
    r_ci.font.size = Pt(9.5)
    
    # Coverage ASCII Report Block
    p_cov_box = doc.add_paragraph()
    p_cov_box.paragraph_format.space_before = Pt(4)
    p_cov_box.paragraph_format.space_after = Pt(12)
    
    cov_ascii = (
        "-------------------|---------|----------|---------|---------|-------------------\n"
        "File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s \n"
        "-------------------|---------|----------|---------|---------|-------------------\n"
        "All files          |   66.66 |    38.88 |      40 |      60 |                   \n"
        " validators.ts     |   66.66 |    38.88 |      40 |      60 | 6-13,17-20,43     \n"
        "-------------------|---------|----------|---------|---------|-------------------\n"
        "Test Suites: 1 passed, 1 total\n"
        "Tests:       5 passed, 5 total\n"
        "Snapshots:   0 total\n"
        "Time:        0.712 s\n"
        "Ran all test suites."
    )
    r_cov = p_cov_box.add_run(cov_ascii)
    r_cov.font.name = "Consolas"
    r_cov.font.size = Pt(8.5)
    r_cov.font.color.rgb = color_code
    
    # Coverage Analysis Explanation
    p_cov_expl = doc.add_paragraph()
    p_cov_expl.paragraph_format.space_after = Pt(16)
    p_cov_expl.add_run(
        "Analisis Hasil Coverage Report:\n"
        "• Fungsi Target validateWhatsApp: Berhasil mencapai 100% Statement Coverage dan 100% Branch Coverage secara menyeluruh.\n"
        "• Keterangan Uncovered Lines (6-13, 17-20, 43): Baris yang belum ter-cover pada file validators.ts merupakan fungsi utilitas pendukung terpisah "
        "(yaitu validatePositiveNumber, validateRequiredString, dan formatRupiah) yang berada di luar cakupan fungsi target pengujian unit validateWhatsApp."
    )
    for r in p_cov_expl.runs:
        r.font.name = "Calibri"
        r.font.size = Pt(9)
        r.font.color.rgb = color_sub

    # GITHUB ISSUES
    h_gh = doc.add_paragraph()
    r_gh = h_gh.add_run("GITHUB ISSUES")
    r_gh.font.name = "Arial"
    r_gh.font.size = Pt(14)
    r_gh.font.bold = True
    r_gh.font.color.rgb = color_navy
    
    p_gh_url = doc.add_paragraph()
    p_gh_url.paragraph_format.space_before = Pt(4)
    p_gh_url.paragraph_format.space_after = Pt(8)
    r_url_label = p_gh_url.add_run("GitHub Issue URL: ")
    r_url_label.font.name = "Calibri"
    r_url_label.font.bold = True
    r_url_label.font.size = Pt(10)
    
    r_url_link = p_gh_url.add_run("https://github.com/fahmyyfa/Kurnia-Jahit/issues/1")
    r_url_link.font.name = "Calibri"
    r_url_link.font.size = Pt(10)
    r_url_link.font.underline = True
    r_url_link.font.color.rgb = RGBColor(0x25, 0x63, 0xEB)
    
    p_gh_desc = doc.add_paragraph()
    p_gh_desc.paragraph_format.space_after = Pt(10)
    p_gh_desc.add_run(
        "Deskripsi Pelacakan Isu (Issue Tracking):\n"
        "Issue #1 dibuat untuk melacak implementasi pengujian struktural White-Box Testing dan Unit Testing pada fungsi validasi nomor kontak pelanggan "
        "(Feature Set FS-003 Data Pelanggan / RQ-005). Isu ini mencakup checklist penyusunan test case manual, implementasi test runner Jest, "
        "isolasi ketergantungan dengan Test Double (Stub & Spy), serta pencapaian target coverage 100%."
    )
    for r in p_gh_desc.runs:
        r.font.name = "Calibri"
        r.font.size = Pt(9)
        r.font.color.rgb = color_text

    out_path = r"C:\Project 2026\Kurnia-Jahit\White_Box_Test_Document_Kurnia_Jahit_Complete.docx"
    doc.save(out_path)
    print(f"SUCCESS: Complete White-Box document created at {out_path}")

if __name__ == "__main__":
    create_whitebox_complete_doc()
