import fitz, os
p = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export/Li-ion_555_Breathing_Light_PCB.pdf')
doc = fitz.open(p)
for i,page in enumerate(doc):
    print('PAGE', i+1, 'SIZE', round(page.rect.width,1), round(page.rect.height,1))
    print(page.get_text().strip()[:700].replace('\n',' | '))
    print('---')
# render page 1 at 600 dpi
page = doc[0]
pix = page.get_pixmap(dpi=600)
out = r'H:\AI\deepseek\JLC\work\pcb-top-from-pdf.png'
pix.save(out)
print('saved', out, os.path.getsize(out), pix.width, pix.height)
