import fitz, os
exp = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export')
pdf = fitz.open(os.path.join(exp, 'Li-ion_555_Breathing_Light_PCB_release.pdf'))
print('pages', pdf.page_count)
for idx in [0,4]:
    pix = pdf[idx].get_pixmap(dpi=600)
    out = rf'H:\AI\deepseek\JLC\work\pcb-release-pdf-page{idx+1}.png'
    pix.save(out)
    print('rendered', idx+1, pix.width, pix.height, os.path.getsize(out))
