/* Ескі тақталар мен планшеттер (Android WebView 66–86): жетіспейтін мүмкіндіктерді толықтыру. Жаңа құрылғыда ештеңе істемейді. */
(function(){
 if(!Object.fromEntries)Object.fromEntries=function(it){var o={};Array.from(it).forEach(function(p){o[p[0]]=p[1]});return o};
 if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;return this.reduce(function(a,x){return a.concat(Array.isArray(x)&&d>1?x.flat(d-1):x)},[])};
 if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f,t){return this.map(f,t).flat()};
 if(!String.prototype.matchAll)String.prototype.matchAll=function(re){var s=String(this),r=new RegExp(re.source,re.flags),o=[],m;while((m=r.exec(s))){o.push(m);if(!m[0])r.lastIndex++}return o};
 if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);this.append.apply(this,arguments)};
 if(window.CSS&&CSS.supports&&!CSS.supports('inset','0')){
  /* inset: → top/right/bottom/left (толық экран терезелері дұрыс ашылуы үшін) */
  var fix=function(t){return t.replace(/([;{\s])inset:([^;}!]+)(!important)?/g,function(m,b,v,i){var p=v.trim().split(/\s+/);i=i||'';return b+'top:'+p[0]+i+';right:'+(p[1]||p[0])+i+';bottom:'+(p[2]||p[0])+i+';left:'+(p[3]||p[1]||p[0])+i})};window.__insetFix=fix;
  document.querySelectorAll('style').forEach(function(s){s.textContent=fix(s.textContent)});
  document.querySelectorAll('link[rel=stylesheet]').forEach(function(l){if(l.href.indexOf(location.origin)&&location.protocol!=='file:')return;fetch(l.href).then(function(r){return r.text()}).then(function(t){if(!/inset:/.test(t))return;var s=document.createElement('style');s.textContent=fix(t);l.after(s)}).catch(function(){})});
 }
})();

/* Мәтінді көшіру: ескі тақта браузерінде де жұмыс істейді. Нәтижесі – Promise<bool> */
window.COPY=function(s){
 var old=function(){var a=document.createElement('textarea'),ok=false;a.value=s;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px';document.body.appendChild(a);a.select();try{a.setSelectionRange(0,s.length);ok=document.execCommand('copy')}catch(e){}a.remove();return ok};
 return navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(s).then(function(){return true},old):Promise.resolve(old())};
