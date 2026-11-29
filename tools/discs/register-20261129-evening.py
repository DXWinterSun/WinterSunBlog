import json, pathlib, urllib.request, io, re, subprocess, sys
from PIL import Image
root=pathlib.Path('.')
p=root/'_data/discs.json'
data=json.loads(p.read_text())
def fetch(u):
    req=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
    with urllib.request.urlopen(req,timeout=25) as r:return r.read()
def art(apple):
    entries=json.loads(fetch('https://itunes.apple.com/lookup?id='+apple+'&country=us&entity=album'))['results']
    return next(x['artworkUrl100'].replace('100x100bb','600x600bb') for x in entries if x.get('wrapperType')=='collection')
items=[
('goo-goo-dolls-bang-jp','Bang!','Goo Goo Dolls','1996','日本限定 EP · Warner Music Japan · 1998-09-25 再版 · WPCR-2214 · 4943674221424 · 附腰封 · 5首（前4首现场，Long Way Down (Final Version)）','', ['https://coverartarchive.org/release-group/5e82b348-e519-3f13-aeed-6797c31ab34b/front-500','https://coverartarchive.org/release-group/5e82b348-e519-3f13-aeed-6797c31ab34b/front'],None),
('goo-goo-dolls-greatest-hits-vol-one','Greatest Hits Volume One: The Singles','Goo Goo Dolls','2007','Warner · 硬盒 CD · 原始红色宣传贴 · 14首 · 发行地区待核','', ['apple:267536485'],None),
('jacks-mannequin-glass-passenger-cd-dvd','The Glass Passenger',"Jack's Mannequin",'2008','Sire · 512081-2 · 093624984443 · 折页纸盒 CD+DVD · 14首含 Miss California · DVD 27分钟，全区 NTSC，英语无字幕','购入时未拆封 · 原始宣传贴',['apple:291292749'],None),
('sherwood-a-different-light-standard','A Different Light','Sherwood','2007','硬盒 CD · 非前次日版的另一份收藏；发行地区、编号和曲目待核','', [],'images/song-a-different-light.jpg')]
for sid,title,artist,year,ver,status,urls,local in items:
    if any(x['id']==sid for x in data['items']):continue
    out=root/'discs/covers'/f'{sid}.jpg'
    if not local:
        for u in urls:
            try:
                if u.startswith('apple:'): u=art(u.split(':')[1])
                im=Image.open(io.BytesIO(fetch(u))).convert('RGB')
                if min(im.size)<120:raise ValueError('image too small')
                im.thumbnail((600,600));im.save(out,'JPEG',quality=90);local=str(out);break
            except Exception as e:print('cover failed',sid,e)
    if not local:print('UNRESOLVED',sid);continue
    cmd=[sys.executable,'tools/discs/add.py','--id',sid,'--album',title,'--artist',artist,'--year',year,'--ver',ver,'--status',status,'--cover-file',local]
    if sid.startswith('sherwood'):cmd+=['--wall','a-different-light']
    if sid=='goo-goo-dolls-bang-jp':cmd+=['--memo','bang这张的照片和name确实是同一张但是更大更清晰有两张！✌️']
    subprocess.run(cmd,check=True)
    data=json.loads(p.read_text())
    next(x for x in data['items'] if x['id']==sid)['added']='2026-11-29'
    p.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
