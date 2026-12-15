import re, os, sys
sys.stdout.reconfigure(encoding='utf-8')
out = r'H:\AI\deepseek\JLC\output'
text = open(os.path.join(out,'README.md'), encoding='utf-8').read()
links = re.findall(r'\]\((<[^>]+>|[^)]+)\)', text)
for l in links:
    if l.startswith('http'): continue
    target = l[1:-1] if l.startswith('<') and l.endswith('>') else l
    p = os.path.join(out, target)
    print(('OK  ' if os.path.exists(p) else 'MISSING '), target)
print('--- terms ---')
for term in ['Jack','Lceda','C72043']:
    print(term, term in text)
