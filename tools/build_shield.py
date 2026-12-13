a=open('tools/shield-src.html',encoding='utf8').read()
m=open('tools/music-engine.js',encoding='utf8').read()
b=open('tools/shield-b.js',encoding='utf8').read()
out=a.replace('/*MUSIC*/',m).replace('/*GAME_B*/',b)
open('src/assets/game-shield.html','w',encoding='utf8').write(out)
import re
js=re.findall(r'<script>(.*?)</script>',out,re.S)
for i,j in enumerate(js): open('/tmp/s%d.js'%i,'w').write(j)
print(len(out),len(js))
