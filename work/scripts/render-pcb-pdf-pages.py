import fitz, os
p = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export/Li-ion_555_Breathing_Light_PCB.pdf')
doc = fitz.open(p)
for idx in [4,5,6]:
    page = doc[idx]
    pix = page.get_pixmap(dpi=600)
    out = rf'H:\AI\deepseek\JLC\work\pcb-pdf-page{idx+1}.png'
    pix.save(out)
    print(idx+1, pix.width, pix.height, os.path.getsize(out))
