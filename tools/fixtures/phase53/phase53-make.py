# phase53 新夹具：DOCX 页眉页脚类型 / 页码格式行号；XLSX 视图 / 表对象 / 打印
import os
import re
import shutil
import zipfile

from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from openpyxl import Workbook
from openpyxl.worksheet.table import Table, TableStyleInfo

OUT = os.path.dirname(os.path.abspath(__file__))


def out(name):
    return os.path.join(OUT, name)


# ---------- hdrtypes.docx：首页不同 + 奇偶页不同，页眉内容各不相同 ----------
doc = Document()
sec = doc.sections[0]
sec.different_first_page_header_footer = True
doc.settings.odd_and_even_pages_header_footer = True
sec.header.paragraphs[0].text = '默认页眉'
sec.first_page_header.paragraphs[0].text = '首页页眉'
sec.even_page_header.paragraphs[0].text = '偶数页页眉'
sec.footer.paragraphs[0].text = '默认页脚'
sec.first_page_footer.paragraphs[0].text = '首页页脚'
doc.add_paragraph('正文第一段')
doc.save(out('hdrtypes.docx'))

# ---------- pgnum.docx：pgNumType(lowerRoman, start=3) + lnNumType ----------
doc = Document()
sec = doc.sections[0]
sectPr = sec._sectPr
pg = OxmlElement('w:pgNumType')
pg.set(qn('w:fmt'), 'lowerRoman')
pg.set(qn('w:start'), '3')
sectPr.append(pg)
ln = OxmlElement('w:lnNumType')
ln.set(qn('w:countBy'), '1')
ln.set(qn('w:restart'), 'continuous')
sectPr.append(ln)
doc.add_paragraph('带行号与罗马页码的正文')
doc.save(out('pgnum.docx'))

# ---------- zoom.xlsx：缩放 / 网格线 / 当前标签 / 从右到左 / 选区 ----------
wb = Workbook()
ws = wb.active
ws.title = 'ZOOM'
ws['B2'] = '视图'
ws.sheet_view.zoomScale = 150
ws.sheet_view.showGridLines = False
ws.sheet_view.tabSelected = True
ws.sheet_view.rightToLeft = True
ws.sheet_view.selection[0].activeCell = 'B2'
ws.sheet_view.selection[0].sqref = 'B2:D5'
wb.save(out('zoom.xlsx'))

# ---------- tableprops.xlsx：表对象样式的属性 + 汇总行 ----------
wb = Workbook()
ws = wb.active
ws.title = 'TP'
ws.append(['名称', '数量', '单价'])
for i in range(1, 9):
    ws.append([f'项目{i}', i, i * 10])
ws.append(['合计', 36, 360])
tbl = Table(displayName='SalesTable', ref='A1:C10')
tbl.tableStyleInfo = TableStyleInfo(
    name='TableStyleMedium2', showFirstColumn=False, showLastColumn=False,
    showRowStripes=True, showColumnStripes=False
)
ws.add_table(tbl)
wb.save(out('tableprops.xlsx'))

# openpyxl 的 Table 没有 totalsRowCount 属性 → 直接改 zip 里的 table1.xml
tmp = out('tableprops.tmp.xlsx')
with zipfile.ZipFile(out('tableprops.xlsx')) as zin, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename == 'xl/tables/table1.xml':
            text = data.decode('utf-8')
            text = re.sub(r'<table\b([^>]*?)>', lambda m: f'<table{m.group(1)} totalsRowCount="1">' if 'totalsRowCount' not in m.group(1) else m.group(0), text, count=1)
            data = text.encode('utf-8')
        zout.writestr(item, data)
shutil.move(tmp, out('tableprops.xlsx'))

# ---------- printarea.xlsx：打印区域 + 行/列打印标题 ----------
wb = Workbook()
ws = wb.active
ws.title = 'PRINT'
for r in range(1, 4):
    ws.append([f'A{r}', f'B{r}', f'C{r}', f'D{r}'])
ws.print_area = 'A1:D3'
ws.print_title_rows = '1:1'
ws.print_title_cols = 'A:A'
wb.save(out('printarea.xlsx'))

for n in ['hdrtypes.docx', 'pgnum.docx', 'zoom.xlsx', 'tableprops.xlsx', 'printarea.xlsx']:
    p = out(n)
    print(n, os.path.getsize(p), 'bytes')