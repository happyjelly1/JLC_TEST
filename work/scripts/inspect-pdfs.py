import fitz, os
exp = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export')
for fn in ['Li-ion_555_Breathing_Light_Schematic.pdf','Li-ion_555_Breathing_Light_PCB.pdf']:
    p = os.path.join(exp, fn)
    doc = fitz.open(p)
    print(fn, 'pages', doc.page_count)
    for i,page in enumerate(doc):
        rect = page.rect
        print(' page', i+1, 'size', round(rect.width,1), round(rect.height,1), 'drawings', len(page.get_drawings()), 'images', len(page.get_images(full=True)), 'text', len(page.get_text()))
    if fn.endswith('PCB.pdf') and doc.page_count:
        pix = doc[0].get_pixmap(dpi=180)
        out = r'H:\AI\deepseek\JLC\work\pcb-pdf-page1.png'
        pix.save(out)
        print('saved', out, os.path.getsize(out))
    if fn.endswith('Schematic.pdf') and doc.page_count:
        pix = doc[0].get_pixmap(dpi=160)
        out = r'H:\AI\deepseek\JLC\work\schematic-pdf-page1.png'
        pix.save(out)
        print('saved', out, os.path.getsize(out))
