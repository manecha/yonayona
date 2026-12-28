import base64,re,subprocess
R=lambda p:open(p,encoding='utf-8').read()
js=R('opts.js')+R('logic.js').split("if(typeof module!=='undefined')")[0]+R('data.js')+R('data2.js')+R('logic2.js')+R('coop.js')+R('coop2.js')+R('cards.js')+R('last.js')+R('ludo.js')+R('road.js')+R('jin.js')+R('yakata.js')+R('mini.js')+R('mini2.js')+R('crowd.js')+R('puzzles.js')+R('puzzles2.js')+R('teams.js')+R('net.js')+R('fx.js')+R('hats.js')+R('clothes.js')+R('app.js')+R('ui.js')+R('ui2.js')+R('ui3.js')+R('uico.js')+R('food.js')+R('uicard.js')+R('uicut.js')+R('uijin.js')+R('uimini.js')+R('uimini2.js')+R('uimini3.js')+R('uimini4.js')+R('uimini5.js')+R('uiylive.js')+R('uiyaka.js')+R('teamui.js')+R('ready.js')+R('member.js')+R('guide.js')+R('uilast.js')+R('uiludo.js')+R('uiroad2.js')+R('uiroad.js')+R('art3.js')+R('uicrowd.js')+R('memo.js')+'\nboot();'
css=R('style.css')
txt=''.join(sorted(set(js.replace(R('data.js'),'').replace(R('data2.js'),'')+css+'0123456789')))
open('/tmp/chars.txt','w').write(txt)
subprocess.run(['pyftsubset','node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-japanese-400-normal.woff2','--text-file=/tmp/chars.txt','--flavor=woff2','--output-file=/tmp/d.woff2'],check=True)
subprocess.run(['pyftsubset','node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2','--unicodes=U+30-39,U+41-5A','--flavor=woff2','--output-file=/tmp/l.woff2'],check=True)
fl=base64.b64encode(open('/tmp/l.woff2','rb').read()).decode()
f=base64.b64encode(open('/tmp/d.woff2','rb').read()).decode()
libs=R('node_modules/mqtt/dist/mqtt.min.js')+'\n'+R('node_modules/tweetnacl/nacl-fast.min.js')
safe=lambda s:s.replace('</script','<\\/script')
html=f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>よなよな遊戯室</title><meta name="description" content="夜ふけに通話しながら、みんなで遊ぶゲーム集"><meta name="robots" content="noindex">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23141B45'/%3E%3Ccircle cx='17' cy='16' r='11' fill='%23FFCB2E'/%3E%3Ccircle cx='12' cy='13' r='9' fill='%23141B45'/%3E%3C/svg%3E">
<style>@font-face{{font-family:Dela;src:url(data:font/woff2;base64,{f}) format("woff2")}}
@font-face{{font-family:Dela;src:url(data:font/woff2;base64,{fl}) format("woff2");unicode-range:U+30-39,U+41-5A}}
{css}</style></head><body><div id="app"></div><div id="toast" class="toast hide" role="status"></div><div id="net" class="net hide" role="status"></div><dialog id="dlg"></dialog>
<script>{safe(libs)}</script>
<script>
{safe(js)}
</script></body></html>'''
open('../index.html','w',encoding='utf-8').write(html);print(len(html)//1024,'KB')
