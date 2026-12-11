import sys, json, re
src, course, out = sys.argv[1], sys.argv[2], sys.argv[3]
pages = json.load(open(src))
LABELS = {
 'Hook':'hook','Concepts Taught':'concepts','Key Vocabulary (Age 7)':'vocabulary','Key Vocabulary':'vocabulary',
 'Primary Platform & Materials':'platform','Platform & Tools':'platform','Accessibility & Privacy':'accessibility',
 'Unplugged / Movement (10m)':'unplugged','Guided Coding (25m)':'guided','Guided Modeling (15m)':'guided',
 'Hands-On Practice (25m)':'handsOn','Creative Challenge (25m)':'challenge','Tangible Student Output':'output',
 'Common Misconception':'misconception','Teacher Support Strategy':'coaching','Teacher Coaching Strategy':'coaching',
 'Debugging Task (10m)':'debugging','Assessment Evidence':'assessment','Optional Extension':'extension',
 'Extension Challenge':'extension','Connection to Next Week':'nextWeek'}
HEADERS = ['LEARNING OBJECTIVES & CONCEPTS','INDEPENDENT CHALLENGE & PROJECT OUTPUT','VOCABULARY & TECH PLATFORM',
 'MISCONCEPTION & INSTRUCTOR COACHING','DEBUGGING LAB & INSTRUCTOR COACHING','UNPLUGGED & GUIDED ACTIVITIES',
 'GUIDED DEMO & HANDS-ON ACTIVITIES','ASSESSMENT, EXTENSION & NEXT MISSION']
lab_re = re.compile(r'^(' + '|'.join(re.escape(k) for k in sorted(LABELS, key=len, reverse=True)) + r'):\s*(.*)$')
def clean(s): return re.sub(r'\s+',' ',s.replace('’',"'").replace('‘',"'")).strip()
weeks=[]
for p in pages:
    m = re.search(r'^MODULE (\d+): (.+?) • WEEK (\d+) OF', p['full'], re.M)
    if not m: continue
    t = re.search(r'^Week (\d+): (.+)$', p['full'], re.M)
    hook = re.search(r'Hook: [“"](.+?)[”"]', p['full'].replace('\n',' '))
    w = {'course':course,'moduleNumber':int(m.group(1)),'moduleNameRaw':m.group(2).title(),'week':int(m.group(3)),
         'title':clean(t.group(2)),'sourcePage':p['page'],'hook':clean(hook.group(1)) if hook else None,'objectives':[]}
    fields={}; cur=None; in_obj=False
    def body(col):
        ls=col.split('\n'); 
        for i,l in enumerate(ls):
            if l.strip() in HEADERS: return ls[i:]
        return ls
    lines = body(p['left'])+body(p['right'])
    for line in lines:
        line=re.sub(r'(LOGIC BLOOM|YOUNG INNOVATORS) • GIAST.*$','',line)
        line=re.sub(r'\S*\s*\(?Ages? [0-9–-]+\)\s*Slide \d+ of \d+\s*$','',line)
        line=re.sub(r'\s*Slide \d+ of \d+\s*$','',line)
        s=line.strip()
        if not s or s.startswith('Slide ') or s.startswith('LOGIC BLOOM •') or s.startswith('YOUNG INNOVATORS •') or s.startswith('MODULE ') or re.match(r'^Week \d+:',s): 
            continue
        if s in HEADERS:
            in_obj = s=='LEARNING OBJECTIVES & CONCEPTS'; cur=None; continue
        lm = lab_re.match(s)
        if lm:
            key=LABELS[lm.group(1)]; in_obj=False
            if key=='hook': cur=None; continue
            cur=key; fields[key]=lm.group(2); continue
        if in_obj and s.startswith('•'):
            w['objectives'].append(s[1:].strip()); cur='__obj'; continue
        if cur=='__obj': w['objectives'][-1]+=' '+s; continue
        if cur: fields[cur]+=' '+s
    for k,v in fields.items(): w[k]=clean(v.replace('- ','-') if False else v)
    w['objectives']=[clean(o) for o in w['objectives']]
    if 'vocabulary' in w: w['vocabulary']=[clean(x) for x in w['vocabulary'].split(',')]
    weeks.append(w)
# module intro pages
mods=[]
for p in pages:
    if re.search(r'MODULE \d+: .+ • Weeks', p['full']) and not re.search(r'• WEEK \d+ OF',p['full']):
        mods.append({'page':p['page'],'text':p['full']})
json.dump({'weeks':weeks,'modulePages':mods},open(out,'w'),indent=1,ensure_ascii=False)
print(course,len(weeks),[w['week'] for w in weeks if any(k not in w for k in ['challenge','guided','assessment','extension','nextWeek','concepts'])])
