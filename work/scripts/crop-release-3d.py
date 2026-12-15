from PIL import Image, ImageChops
img = Image.open(r'H:\AI\deepseek\JLC\work\pcb-3d-release.png').convert('RGB')
bg = Image.new('RGB', img.size, (0,0,0))
bbox = ImageChops.difference(img, bg).getbbox()
print('bbox', bbox, img.size)
pad = 60
box = (max(0,bbox[0]-pad), max(0,bbox[1]-pad), min(img.width,bbox[2]+pad), min(img.height,bbox[3]+pad))
img.crop(box).save(r'H:\AI\deepseek\JLC\work\pcb-3d-release-crop.png')
print('saved', img.crop(box).size)
