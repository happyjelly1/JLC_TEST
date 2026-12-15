from PIL import Image, ImageChops
import fitz, os
exp = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export')
pdf = fitz.open(os.path.join(exp, 'Li-ion_555_Breathing_Light_PCB_v2.pdf'))
print('pages', pdf.page_count)
for idx in [0,4]:
    pix = pdf[idx].get_pixmap(dpi=600)
    out = rf'H:\AI\deepseek\JLC\work\pcb-v2-pdf-page{idx+1}.png'
    pix.save(out)
    print('rendered', idx+1, pix.width, pix.height, os.path.getsize(out))
img = Image.open(r'H:\AI\deepseek\JLC\work\pcb-3d-v2.png').convert('RGB')
bg = Image.new('RGB', img.size, (0,0,0))
bbox = ImageChops.difference(img, bg).getbbox()
print('bbox', bbox, img.size)
pad = 60
box = (max(0,bbox[0]-pad), max(0,bbox[1]-pad), min(img.width,bbox[2]+pad), min(img.height,bbox[3]+pad))
img.crop(box).save(r'H:\AI\deepseek\JLC\work\pcb-3d-v2-crop.png')
print('cropped', img.crop(box).size)
