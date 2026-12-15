import importlib.util
for m in ['fitz','pypdf','PyPDF2','pdf2image','PIL','openpyxl']:
    print(m, bool(importlib.util.find_spec(m)))
