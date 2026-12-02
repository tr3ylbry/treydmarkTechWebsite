from html import escape
import os
from pathlib import Path
import re

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph, Table, TableStyle
from reportlab.lib.utils import ImageReader


ROOT = Path(__file__).resolve().parents[2]
MASTER = Path(__file__).with_name('Treydmark-Tech-Service-and-Pricing-Guide-Master.md')
PDF = ROOT / 'public' / 'documents' / 'treydmark-tech-service-pricing-guide.pdf'
ART = ROOT / 'src' / 'app' / 'icon.png'
FONTS = Path(os.environ.get('TREYDMARK_GUIDE_FONT_DIR', '/System/Library/Fonts/Supplemental'))
for label, font in [('Body', 'Arial.ttf'), ('Bold', 'Arial Bold.ttf'), ('Display', 'Georgia.ttf')]:
    pdfmetrics.registerFont(TTFont(label, str(FONTS / font)))


def color(v):
    return colors.HexColor(v)


BLACK = color('#0B0B0C')
CREAM = color('#FCFAF7')
OFFWHITE = color('#F5F5F2')
PEACH = color('#E6B8A2')
INK = color('#242023')
MUTED = color('#534B4A')
ACCENT = color('#793F2D')
PALE = color('#F4E9E2')
LINE = color('#D8CBC3')

W, H = 612, 792
X = 48
WIDTH = W-2*X
BOTTOM = 70

c = Canvas(str(PDF), pagesize=(W,H), pageCompression=1, lang='en-US', invariant=1)
c.setTitle('Treydmark Tech | Service & Pricing Guide')
c.setAuthor('Treydmark Tech')
c.setSubject('Website services, starting investment and ongoing care.')
c.setCreator('Treydmark Tech')
c.showOutline()


def pstyle(font='Body', size=11, lead=15.5, tone=INK):
    return ParagraphStyle('_', fontName=font, fontSize=size, leading=lead, textColor=tone,
                          alignment=TA_LEFT, allowWidows=0, allowOrphans=0, splitLongWords=0)


def txt(v, x, top, w, style):
    p = Paragraph(escape(v), style)
    _, h = p.wrap(w, H)
    p.drawOn(c, x, top-h)
    return top-h


def small(v, x, y, tone=MUTED, spacing=1.3, size=8.1):
    c.saveState()
    t = c.beginText(x,y)
    t.setFont('Bold',size)
    t.setCharSpace(spacing)
    t.setFillColor(tone)
    t.textOut(v.upper())
    c.drawText(t)
    c.restoreState()


def start(n, label):
    c.setFillColor(CREAM)
    c.rect(0,0,W,H,stroke=0,fill=1)
    c.setFillColor(BLACK)
    c.rect(0,H-75,W,75,stroke=0,fill=1)
    c.drawImage(ImageReader(str(ART)), X-3,H-60,width=45,height=45,mask='auto')
    c.setFont('Bold',12)
    c.setFillColor(OFFWHITE)
    c.drawString(X+51,H-33,'Treydmark Tech')
    small('Service & pricing guide',X+51,H-48,PEACH,1.1,7.5)
    c.setStrokeColor(LINE)
    c.line(X,53,W-X,53)
    c.setFont('Body',8.4)
    c.setFillColor(MUTED)
    c.drawString(X,35,'Treydmark LLC  /  treydmarktech.com')
    c.drawRightString(W-X,35,f'{n:02d} / 04')
    c.linkURL('https://www.treydmarktech.com/',(X,31,X+176,44),relative=0)
    small(f'{n:02d}  /  {label}',X,686,ACCENT)


def table(rows, widths, top, variant):
    cell = []
    for i,row in enumerate(rows):
        cs = []
        for j,val in enumerate(row):
            ishead=i==0
            size=9.2 if ishead else 10.4
            font='Bold' if ishead or j==0 or variant=='services' and j==1 else 'Body'
            color_=OFFWHITE if ishead else (ACCENT if variant=='services' and j==1 else INK)
            cs.append(Paragraph(escape(val),pstyle(font,size,13.5,color_)))
        cell.append(cs)
    tab=Table(cell,colWidths=widths,hAlign='LEFT')
    tab.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,0),BLACK),
        ('ROWBACKGROUNDS',(0,1),(-1,-1),[color('#F4EBE6'),color('#FAF5F0')]),
        ('VALIGN',(0,0),(-1,-1),'TOP'),
        ('TOPPADDING',(0,0),(-1,-1),9),
        ('BOTTOMPADDING',(0,0),(-1,-1),9),
        ('LEFTPADDING',(0,0),(-1,-1),11),
        ('RIGHTPADDING',(0,0),(-1,-1),9),
        ('LINEBELOW',(0,1),(-1,-1),0.45,LINE),
    ]))
    _,ht=tab.wrap(WIDTH,H)
    tab.drawOn(c,X,top-ht)
    return top-ht-14


def care_box(head, body, support, top):
    name, price = head.split(' | ')
    b=Paragraph(escape(body),pstyle('Body',10.9,15.2))
    s=Paragraph(escape(support),pstyle('Bold',10.2,14,ACCENT))
    inner=WIDTH-32
    _,bh=b.wrap(inner,H)
    _,sh=s.wrap(inner,H)
    bh_total=44+bh+8+sh+12
    c.setFillColor(PALE)
    c.roundRect(X,top-bh_total,WIDTH,bh_total,7,stroke=0,fill=1)
    c.setStrokeColor(PEACH)
    c.setLineWidth(2)
    c.line(X+1,top-bh_total+13,X+1,top-13)
    c.setFillColor(INK)
    c.setFont('Display',17.2)
    c.drawString(X+16,top-27,name)
    c.setFillColor(ACCENT)
    c.setFont('Bold',11)
    c.drawRightString(W-X-16,top-26,price)
    b.drawOn(c,X+16,top-44-bh)
    s.drawOn(c,X+16,top-44-bh-8-sh)
    return top-bh_total-10


chapters=MASTER.read_text(encoding='utf-8').strip().split('<!-- page -->')
assert len(chapters)==4

for i,chapter in enumerate(chapters,1):
    lines=[l.strip() for l in chapter.strip().split('\n\n') if l.strip()]
    title=lines.pop(0)[2:]
    label=['Studio & services','Ongoing care','Process & payments','Your questions'][i-1]
    start(i,label)
    c.bookmarkPage(f'chapter{i}')
    c.addOutlineEntry(title,f'chapter{i}',level=0)
    y=txt(title,X,662,WIDTH,pstyle('Display',37 if i==1 else 33,45 if i==1 else 42))-16
    while lines:
        v=lines.pop(0)
        if v.startswith('| '):
            rows=[[s.strip() for s in l.strip('|').split('|')] for l in v.splitlines()]
            del rows[1]
            if i==1:
                y=table(rows,[129,111,276],y,'services')
            else:
                y=table(rows,[161,95,145,115],y,'payment')
        elif v.startswith('## '):
            y=txt(v[3:],X,y-2,WIDTH,pstyle('Display',20,25))-10
        elif v.startswith('### '):
            if i==2:
                y=care_box(v[4:],lines.pop(0),lines.pop(0),y)
            else:
                y=txt(v[4:],X,y,WIDTH,pstyle('Bold',12,16,ACCENT))-3
        elif v.startswith('['):
            label,url=re.fullmatch(r'\[([^\]]+)\]\(([^)]+)\)',v).groups()
            c.setFillColor(BLACK)
            c.roundRect(X,y-32,170,32,6,stroke=0,fill=1)
            c.setFont('Bold',11)
            c.setFillColor(OFFWHITE)
            c.drawString(X+13,y-20,label)
            c.linkURL(url,(X,y-32,X+170,y),relative=0)
            c.setFont('Body',10)
            c.setFillColor(ACCENT)
            c.drawString(X+184,y-20,'treydmarktech.com/#contact')
            c.linkURL(url,(X+184,y-27,X+320,y-7),relative=0)
            y-=38
        else:
            y=txt(v,X,y,WIDTH,pstyle(size=10.65 if i==4 else 11,lead=14.6 if i==4 else 15.5))-11
        assert y>=BOTTOM, f'Page {i} ends at {y} after {v[:50]}'
    print(f'page {i}: content bottom {y:.1f} pt')
    c.showPage()
c.save()
