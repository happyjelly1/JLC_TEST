from PIL import Image
img = Image.open(r'H:\AI\deepseek\JLC\work\pcb-3d.png')
print(img.size)
img.crop((250, 250, 900, 750)).save(r'H:\AI\deepseek\JLC\work\usb-3d-crop.png')
