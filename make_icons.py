from PIL import Image
import glob, os

out = r"C:\Users\tynos\OneDrive\Bureau\Studio_Label_Tauri\src-tauri\icons"
os.makedirs(out, exist_ok=True)

srcs = glob.glob("D:/**/*blue-white_1Logo Icone_.png", recursive=True)
im = Image.open(srcs[0]).convert("RGBA")

for size, name in [(32, "32x32.png"), (128, "128x128.png"), (256, "128x128@2x.png")]:
    im.resize((size, size), Image.LANCZOS).save(os.path.join(out, name))

im.save(os.path.join(out, "icon.ico"), format="ICO", sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
im.save(os.path.join(out, "icon.icns"), format="ICNS")
print("icons:", os.listdir(out))
