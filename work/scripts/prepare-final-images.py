from PIL import Image, ImageChops
import fitz, os
# Crop 3D preview to content with margin
src = r'H:\AI\deepseek\JLC\work\pcb-3d-final.png'
img = Image.open(src).convert('RGB')
bg = Image.new('RGB', img.size, (0,0,0))
diff = ImageChops.difference(img, bg)
bbox = diff.getbbox()
print('3d bbox', bbox, img.size)
if bbox:
    pad = 60
    box = (max(0,bbox[0]-pad), max(0,bbox[1]-pad), min(img.width,bbox[2]+pad), min(img.height,bbox[3]+pad))
    crop = img.crop(box)
    crop.save(r'H:\AI\deepseek\JLC\work\pcb-3d-final-crop.png')
    print('crop saved', crop.size)
# Render final PCB pdf pages
exp = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export')
pdf = fitz.open(os.path.join(exp, 'Li-ion_555_Breathing_Light_PCB_final.pdf'))
print('pdf pages', pdf.page_count)
for idx in [0,4]:
    pix = pdf[idx].get_pixmap(dpi=600)
    out = rf'H:\AI\deepseek\JLC\work\pcb-final-pdf-page{idx+1}.png'
    pix.save(out)
    print('rendered', idx+1, pix.width, pix.height, os.path.getsize(out))
