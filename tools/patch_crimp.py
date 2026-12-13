import re,sys
p='src/assets/game-crimp.html'
s=open(p,encoding='utf8').read()
if 'lugacom-music' in s: print('already'); sys.exit()

def rep(a,b,count=None):
    global s
    n=s.count(a)
    if n==0: print('MISSING',a[:60]); return
    s=s.replace(a,b)

# ---- тексты: интернет вместо света
rep('Соедини цветные интернет-провода и зажги свет в домиках.','Протяни цветные интернет-провода и подключи домики к сети.')
rep('Соедини цветные провода и зажги свет в домиках. ','Протяни цветные провода и подключи домики к интернету. ')
rep('Ура! Ещё один домик светится!','Ура! Ещё в одном домике появился интернет!')
rep('Здорово! Свет зажёгся!','Здорово! Интернет заработал!')
rep('Ой, свет погас. Ничего, попробуем иначе!','Ой, интернет пропал. Ничего, попробуем иначе!')
rep('домик загорается от роутера своего цвета','домик ловит интернет от роутера своего цвета')
rep('"Свет горит!"','"Интернет есть!"')
rep('Все домики светятся!','Все домики в сети!')
rep('Домик загорится, когда дотянешься до роутера его цвета.','Домик поймает интернет, когда дотянешься до роутера его цвета.')
rep('Получилось! Смотри, как красиво светится!','Получилось! Смотри, как весело мигает наша сеть!')
rep('Домики со светом','Домики с интернетом')
rep('Когда домик подключён, в окошке загорается свет.','Когда домик подключён, в окошке появляется значок Wi-Fi — интернет пришёл!')
rep('Начни с роутера — он раздаёт сигнал.','Начни с роутера — он раздаёт интернет.')
rep('сигнал идёт только по цельной цепочке','интернет идёт только по цельной цепочке')

# ---- картинка: в окошке домика значок Wi-Fi, над крышей — волны сигнала
old_win='f.jsx("rect",{x:"32",y:"55",width:"15",height:"15",rx:"3",fill:S?"#FFD93D":"#55648C",stroke:pl,strokeWidth:"2.5"}),f.jsx("path",{d:"M39.5 55 V70 M32 62.5 H47",stroke:pl,strokeWidth:"2",opacity:"0.8"})'
new_win=('f.jsx("rect",{x:"32",y:"55",width:"15",height:"15",rx:"3",fill:S?"#E6FAFF":"#55648C",stroke:pl,strokeWidth:"2.5"}),'
 'f.jsxs("g",{fill:"none",stroke:S?r.dark:"#8793B5",strokeWidth:"1.9",strokeLinecap:"round",opacity:S?1:.7,children:['
 'f.jsx("path",{d:"M34.6 61.2 Q39.5 56.6 44.4 61.2"}),f.jsx("path",{d:"M36.6 64 Q39.5 61.4 42.4 64"}),f.jsx("circle",{cx:"39.5",cy:"67",r:"1.1",fill:S?r.dark:"#8793B5",stroke:"none"})]}),'
 'S?null:f.jsx("path",{d:"M34.5 57.5 L44.5 67.5",stroke:"#8793B5",strokeWidth:"1.8",strokeLinecap:"round"})')
rep(old_win,new_win)
old_star='f.jsx("path",{d:"M80 18 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z",fill:"#FFD93D",stroke:pl,strokeWidth:"1.2",className:"twinkle"})'
new_star=('f.jsxs("g",{className:"twinkle",fill:"none",stroke:r.main,strokeWidth:"3",strokeLinecap:"round",children:['
 'f.jsx("path",{d:"M73 24 Q82 15 91 24"}),f.jsx("path",{d:"M77 29 Q82 24 87 29"}),f.jsx("circle",{cx:"82",cy:"33",r:"1.9",fill:r.main,stroke:"none"})]})')
rep(old_star,new_star)

# ---- музыка
music=open('tools/music-engine.js',encoding='utf8').read()
glue='''
/* lugacom-music: музыка «Мастера обжима» */
(function(){
  var started=false;
  function go(){
    if(started){Music.unlock();return;}
    started=true; Music.unlock(); Music.play('crimp');
  }
  ['pointerdown','keydown','touchstart'].forEach(function(e){window.addEventListener(e,go,true);});
  setInterval(function(){
    var on=document.querySelector('button[aria-label="Включить звук"]');
    var off=document.querySelector('button[aria-label="Выключить звук"]');
    if(on) Music.setMuted(true); else if(off) Music.setMuted(false);
  },250);
  document.addEventListener('visibilitychange',function(){document.hidden?Music.pause():Music.resume();});
})();
'''
s=s.replace('</body>','<script>'+music+glue+'</script></body>',1) if '</body>' in s else s+'<script>'+music+glue+'</script>'
open(p,'w',encoding='utf8').write(s)
print('ok')
