# phase54 夹具生成（**不提交**）
# 1) filtercond.xlsx —— 工作表级自动筛选的**筛选条件**（customFilters / filters）
# 2) annot.pdf      —— PDF 标注子类型（Highlight / Underline / StrikeOut）+ /PageMode
# 3) fullscreen.pdf —— /PageMode /FullScreen（另一种显示模式）
# 4) tblstyle.docx  —— DOCX 表格样式 + tblLook（首行 / 首列 / 带状行）
import os, re, shutil, zipfile

OUT = r"C:\Temp\ecclaw-verify\phase54"
os.makedirs(OUT, exist_ok=True)

# ---------------- 1) XLSX 筛选条件 ----------------
from openpyxl import Workbook
from openpyxl.worksheet.filters import FilterColumn, Filters, CustomFilters, CustomFilter

wb = Workbook()
ws = wb.active
ws.title = "订单"
ws.append(["状态", "金额", "负责人"])
rows = [
    ["待处理", 120, "alice"],
    ["已完成", 80, "bob"],
    ["待处理", 250, "carol"],
    ["已取消", 30, "dave"],
]
for r in rows:
    ws.append(r)
ws.auto_filter.ref = "A1:C5"
# 第 2 列（金额）> 100
ws.auto_filter.filterColumn.append(
    FilterColumn(
        colId=1,
        customFilters=CustomFilters(customFilter=[CustomFilter(operator="greaterThan", val="100")]),
    )
)
# 第 3 列（负责人）属于 alice|bob
ws.auto_filter.filterColumn.append(
    FilterColumn(colId=2, filters=Filters(filter=["alice", "bob"]))
)
wb.save(os.path.join(OUT, "filtercond.xlsx"))
print("made filtercond.xlsx")

# ---------------- 2/3) PDF ----------------
def build_pdf(objects, root=1):
    out = bytearray(b"%PDF-1.7\n%\xe2\xe3\xcf\xd3\n")
    offsets = []
    for i, body in enumerate(objects, start=1):
        offsets.append(len(out))
        out += ("%d 0 obj\n" % i).encode("latin1") + body + b"\nendobj\n"
    xref_pos = len(out)
    n = len(objects) + 1
    out += ("xref\n0 %d\n" % n).encode("latin1")
    out += b"0000000000 65535 f \n"
    for off in offsets:
        out += ("%010d 00000 n \n" % off).encode("latin1")
    out += ("trailer\n<< /Size %d /Root %d 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (n, root, xref_pos)).encode("latin1")
    return bytes(out)

def content_stream(text):
    s = "BT /F1 16 Tf 60 780 Td (%s) Tj ET\nBT /F1 12 Tf 60 750 Td (Highlighted row A) Tj ET\n" % text
    b = s.encode("latin1")
    return b"<< /Length %d >>\nstream\n" % len(b) + b + b"endstream"

def make_annot_pdf(path, page_mode):
    objs = [
        b"<< /Type /Catalog /Pages 2 0 R /PageMode /" + page_mode.encode() +
        b" /Lang (zh-CN) /ViewerPreferences << /DisplayDocTitle true >> >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >>"
        b" /Contents 4 0 R /Annots [6 0 R 7 0 R 8 0 R] >>",
        content_stream("phase54 annotation fixture"),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        # /QuadPoints 必填：pdf.js 对 Highlight/Underline/StrikeOut 缺 QuadPoints 会**静默丢弃**该注释
        b"<< /Type /Annot /Subtype /Highlight /Rect [60 742 220 756] /QuadPoints [60 742 220 742 60 756 220 756] /T (alice) /Contents (review me) /C [1 1 0] /P 3 0 R /F 4 >>",
        b"<< /Type /Annot /Subtype /Underline /Rect [60 720 200 734] /QuadPoints [60 720 200 720 60 734 200 734] /T (bob) /Contents (keep this) /P 3 0 R /F 4 >>",
        b"<< /Type /Annot /Subtype /StrikeOut /Rect [60 698 180 712] /QuadPoints [60 698 180 698 60 712 180 712] /Contents (obsolete) /P 3 0 R /F 4 >>",
    ]
    with open(path, "wb") as f:
        f.write(build_pdf(objs))
    print("made", os.path.basename(path))

make_annot_pdf(os.path.join(OUT, "annot.pdf"), "UseOutlines")
make_annot_pdf(os.path.join(OUT, "fullscreen.pdf"), "FullScreen")

# ---------------- 4) DOCX 表格样式 + tblLook ----------------
src = r"C:\Temp\ecclaw-verify\phase51\tblhdr.docx"
dst = os.path.join(OUT, "tblstyle.docx")
LOOK = ('<w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" '
        'w:lastColumn="0" w:noHBand="0" w:noVBand="1"/>')
zin = zipfile.ZipFile(src, "r")
if os.path.exists(dst):
    os.remove(dst)
zout = zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED)
for item in zin.infolist():
    data = zin.read(item.filename)
    if item.filename == "word/document.xml":
        text = data.decode("utf-8")
        assert "<w:tblStyle" in text, "source docx has no tblStyle"
        text = re.sub(r"(<w:tblStyle\b[^>]*/>)", r"\1" + LOOK, text, count=1)
        data = text.encode("utf-8")
    zout.writestr(item, data)
zout.close()
zin.close()
print("made tblstyle.docx")
