{
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const esc0=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const KEY='cahier-fmd:';
const load=(k,d)=>{try{const v=localStorage.getItem(KEY+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- coloration du code ---------- */
const hAttr=a=>esc0(a).replace(/("[^"]*"|'[^']*')|(#[A-Z]+)|(%[\w.\-]+;)|\b(CDATA|IDREFS|IDREF|ID|NMTOKENS|NMTOKEN|EMPTY|ANY|SYSTEM|PUBLIC)\b|([^\s="'<>(),|]+)(?=\s*=)/g,(m,q,h,p,k,n)=>q?`<span class="tk-s">${q}</span>`:h?`<span class="tk-b">${h}</span>`:p?`<span class="tk-b">${p}</span>`:k?`<span class="tk-k">${k}</span>`:`<span class="tk-a">${n}</span>`);
function hlXml(src){
  const re=/(<!--[\s\S]*?-->)|(<!\[CDATA\[[\s\S]*?\]\]>)|(<[!?\/]?[^\s<>\/?!]*)((?:"[^"]*"|'[^']*'|[^<>"'])*?)([?\/]?>)|(&[#\w.:\-]+;)/g;
  let o='',last=0,m;
  while((m=re.exec(src))){
    o+=esc0(src.slice(last,m.index));last=re.lastIndex;
    if(m[1])o+=`<span class="tk-c">${esc0(m[1])}</span>`;
    else if(m[2])o+=`<span class="tk-n">${esc0(m[2])}</span>`;
    else if(m[3])o+=`<span class="tk-k">${esc0(m[3])}</span>${hAttr(m[4])}<span class="tk-k">${esc0(m[5])}</span>`;
    else o+=`<span class="tk-b">${esc0(m[6])}</span>`;
  }
  return o+esc0(src.slice(last));
}
const hlCsv=src=>{const s=src.includes(';')?';':',';return src.split(s).map(esc0).join(`<span class="tk-b">${s}</span>`)};
function hlJson(src){
  return esc0(src).replace(/(&quot;|")((?:[^"\\\n]|\\.)*)"(\s*:)?|\b(true|false|null)\b|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(\/\/[^\n]*)/g,(m,q,s,k,b,n,c)=>c?`<span class="tk-c">${c}</span>`:b?`<span class="tk-b">${b}</span>`:n?`<span class="tk-n">${n}</span>`:k?`<span class="tk-k">"${s}"</span>${k}`:`<span class="tk-s">"${s}"</span>`);
}
function hlYaml(src){
  const val=t=>{
    const c=/(^|\s)#.*$/.exec(t.replace(/"(?:[^"\\]|\\.)*"|'(?:[^']|'')*'/g,x=>'x'.repeat(x.length)));
    const cut=c?c.index:t.length,v=t.slice(0,cut),com=t.slice(cut);
    return esc0(v).replace(/(^|[\s,[{:])("(?:[^"\\]|\\.)*"|'(?:[^']|'')*')|(^|\s)(&amp;[\w]+|\*[\w]+|!{1,2}[\w<>:.,!]*|[|>]\s*$)|(^|[\s,[{:])(-?\d[\d_]*(?:\.\d+)?(?=$|[\s,\]}])|true|false|null|~)(?=$|[\s,\]}])/g,(m,a,s,b,r,d,n)=>s?`${a}<span class="tk-s">${s}</span>`:r?`${b}<span class="tk-b">${r}</span>`:`${d}<span class="tk-n">${n}</span>`)+(com?`<span class="tk-c">${esc0(com)}</span>`:'');
  };
  return src.split('\n').map(l=>{
    if(/^(---|\.\.\.|%)/.test(l))return `<span class="tk-b">${esc0(l)}</span>`;
    const m=/^([\s]*(?:-(?:\s+|$))*)(.*)$/.exec(l);
    const lead=m[1].replace(/-/g,'<span class="tk-b">-</span>');
    const k=/^((?:&\w+\s+)?)((?:"[^"]*"|[^\s#"'[{&*!|>][^#:"]*?)\s*:)(?=\s|$)(.*)$/.exec(m[2]);
    return lead+(k?(k[1]?`<span class="tk-b">${esc0(k[1])}</span>`:'')+`<span class="tk-k">${esc0(k[2])}</span>${val(k[3])}`:val(m[2]));
  }).join('\n');
}
function hlCode(src,lang){
  const com=lang==='python'?'#[^\\n]*':lang==='sql'?'--[^\\n]*':'\\/\\/[^\\n]*';
  const re=new RegExp(`(${com})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')`,'g');
  let o='',last=0,m;
  while((m=re.exec(src))){o+=esc0(src.slice(last,m.index));last=re.lastIndex;o+=m[1]?`<span class="tk-c">${esc0(m[1])}</span>`:`<span class="tk-s">${esc0(m[2])}</span>`}
  return o+esc0(src.slice(last));
}
const FRAMED=(()=>{try{return window.self!==window.top}catch(e){return true}})();
$$('script.src').forEach(s=>{
  let t=s.textContent.replace(/^\s*\n/,'').replace(/\s+$/,'');
  const ls=t.split('\n').filter(l=>l.trim());
  const ind=ls.length?Math.min(...ls.map(l=>l.match(/^ */)[0].length)):0;
  if(ind>0)t=t.split('\n').map(l=>l.slice(ind)).join('\n');
  const lang=s.dataset.lang||'xml';
  const html=lang==='xml'?hlXml(t):lang==='csv'?hlCsv(t):lang==='json'?hlJson(t):lang==='yaml'?hlYaml(t):lang==='txt'?esc0(t):hlCode(t,lang);
  const w=document.createElement('div');w.className='cw';
  const f=s.dataset.file;const dl=f&&!FRAMED?`<a class="dl" href="corriges/${encodeURI(f)}" download>Télécharger</a>`:'';
  w.innerHTML=`<div class="cw-h"><span>${esc(s.dataset.cap||lang)}</span><span class="acts">${dl}<button class="copy" type="button">Copier</button></span></div><pre class="code">${html}</pre>`;
  w._src=t;w._cap=s.dataset.cap||lang;s.replaceWith(w);
});
document.addEventListener('click',e=>{
  const b=e.target.closest('.copy');if(!b)return;
  const src=b.closest('.cw')._src;
  const ok=()=>{b.textContent='Copié';setTimeout(()=>b.textContent='Copier',1400)};
  const ko=()=>{b.textContent='Copie refusée';setTimeout(()=>b.textContent='Copier',1800)};
  try{navigator.clipboard.writeText(src).then(ok,ko)}catch(err){ko()}
});

/* ---------- fichiers en onglets ---------- */
$$('.files').forEach(g=>{
  const cws=$$(':scope>.cw',g);if(cws.length<2)return;
  const bar=document.createElement('div');bar.className='files-tabs';bar.setAttribute('role','tablist');
  bar.innerHTML=cws.map((c,i)=>`<button type="button" role="tab" aria-selected="${i===0}">${esc(c._cap)}</button>`).join('');
  g.prepend(bar);cws.forEach((c,i)=>c.hidden=i>0);
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=[...bar.children].indexOf(b);[...bar.children].forEach((x,n)=>x.setAttribute('aria-selected',String(n===i)));cws.forEach((c,n)=>c.hidden=n!==i)});
});

/* ---------- tableau DTD / XSD ---------- */
const DX=[
 ['Texte','(#PCDATA)','type="xs:string" (ou autre type simple)'],
 ['Élément vide','EMPTY','<xs:complexType/> (attributs éventuels)'],
 ['Séquence ordonnée','(a, b)','<xs:sequence>'],
 ['Choix','(a | b)','<xs:choice>'],
 ['Tous, ordre libre','pas d\'équivalent simple','<xs:all>'],
 ['0 ou 1','a?','minOccurs="0"'],
 ['0 à n','a*','minOccurs="0" maxOccurs="unbounded"'],
 ['1 à n','a+','maxOccurs="unbounded"'],
 ['De 2 à 3','(a, a, a?)','minOccurs="2" maxOccurs="3"'],
 ['Contenu mixte','(#PCDATA | a)*','<xs:complexType mixed="true">'],
 ['Attribut obligatoire','#REQUIRED','use="required"'],
 ['Attribut optionnel','#IMPLIED','use="optional" (défaut)'],
 ['Valeur imposée','#FIXED "v"','fixed="v"'],
 ['Valeur par défaut','"v"','default="v"'],
 ['Énumération','(a | b | c)','xs:restriction + xs:enumeration'],
 ['Identifiant / référence','ID / IDREF / IDREFS','xs:ID / xs:IDREF / xs:IDREFS'],
 ['Nombre, date','impossible : CDATA','xs:int, xs:decimal, xs:date…'],
 ['Entité','<!ENTITY n "…">','pas d\'équivalent'],
 ['Lier au document','<!DOCTYPE r SYSTEM "f.dtd">','xsi:noNamespaceSchemaLocation="f.xsd"']
];
const dxHtml=`<table class="t stack"><thead><tr><th>Besoin</th><th>DTD</th><th>XSD</th></tr></thead><tbody>${DX.map(r=>`<tr><td data-l="Besoin"><b>${esc(r[0])}</b></td><td data-l="DTD"><code>${esc(r[1])}</code></td><td data-l="XSD"><code>${esc(r[2])}</code></td></tr>`).join('')}</tbody></table>`;
$$('.dx').forEach(d=>d.innerHTML=dxHtml);

const fmt=s=>String(s).split('`').map((p,i)=>i%2?`<code>${esc(p)}</code>`:esc(p)).join('');

function quiz(el,list,opt){
  opt=opt||{};
  const qs=list.map(q=>({q,ord:opt.shuffle?shuf(q.o.map((_,i)=>i)):q.o.map((_,i)=>i)}));
  let score=0,answered=0;const wrong={};
  el.innerHTML=`<div class="quiz-h"><b>${esc(opt.title||'Teste-toi')}</b><span class="score">0 / ${qs.length}</span><button class="btn rq" type="button">Recommencer</button></div>`+
    qs.map((x,n)=>`<div class="qi" data-n="${n}"><div class="qq">${n+1}. ${fmt(x.q.q)}${opt.showCh?`<span class="qch">${esc(CH[x.q.c])}</span>`:''}</div><div class="qopts">${x.ord.map(i=>`<button class="qo" type="button" data-i="${i}">${fmt(x.q.o[i])}</button>`).join('')}</div><div class="qwhy" hidden></div></div>`).join('')+
    '<div class="qend" hidden></div>';
  el.onclick=e=>{
    if(e.target.closest('.rq')){quiz(el,opt.redraw?opt.redraw():list,opt);return}
    const b=e.target.closest('.qo');if(!b)return;
    const qi=b.closest('.qi');if(qi.dataset.done)return;qi.dataset.done='1';
    const x=qs[+qi.dataset.n];const ok=+b.dataset.i===x.q.a;
    $$('.qo',qi).forEach(o=>{o.disabled=true;if(+o.dataset.i===x.q.a)o.classList.add('ok')});
    if(!ok){b.classList.add('ko');wrong[x.q.c]=(wrong[x.q.c]||0)+1}else score++;
    answered++;
    const why=$('.qwhy',qi);why.hidden=false;why.innerHTML=`<b>${ok?'Juste.':'Non.'}</b> ${fmt(x.q.w)}`;
    $('.score',el).textContent=`${score} / ${qs.length}`;
    if(answered===qs.length){
      const sur20=Math.round(score/qs.length*200)/10;
      const msg=sur20>=16?'Très bien : tu es prêt·e sur ces notions.':sur20>=10?'Correct, mais revois les chapitres ci-dessous.':'Reprends les chapitres ci-dessous avant de refaire un tirage.';
      const ks=Object.keys(wrong);
      const end=$('.qend',el);end.hidden=false;
      end.innerHTML=`<div class="big">${String(sur20).replace('.',',')} / 20</div><p style="margin:6px 0">${score} bonne(s) réponse(s) sur ${qs.length}. ${msg}</p>`+(ks.length?`<p style="margin:0">À revoir : ${ks.map(k=>`<a href="#${k}">${esc(CH[k])} (${wrong[k]})</a>`).join(' · ')}</p>`:'');
      if(opt.onDone)opt.onDone(sur20);
    }
  };
}
$$('.quiz[data-ch]').forEach(el=>quiz(el,Q.filter(q=>q.c===el.dataset.ch),{title:'Teste-toi sur ce chapitre'}));

let exCh='all';
const chBox=$('#qx-ch');
chBox.innerHTML=[['all','Tous les chapitres'],...Object.entries(CH)].map(([k,v])=>`<button class="btn" type="button" data-c="${k}" aria-pressed="${k==='all'}">${esc(v)}</button>`).join('');
const draw=()=>{const pool=exCh==='all'?Q:Q.filter(q=>q.c===exCh);const n=$('#qx-n').value;return shuf(pool).slice(0,n==='all'?pool.length:+n)};
const showBest=()=>{const b=load('best',null);$('#qx-best').textContent=b==null?'Pas encore de QCM terminé.':`Meilleure note sur un QCM complet : ${String(b).replace('.',',')} / 20.`};
const launch=()=>quiz($('#qx'),draw(),{shuffle:true,showCh:true,title:'QCM blanc',redraw:draw,onDone:s=>{const b=load('best',null);if(b==null||s>b)save('best',s);showBest()}});
chBox.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;exCh=b.dataset.c;$$('[data-c]',chBox).forEach(x=>x.setAttribute('aria-pressed',x===b));launch()});
$('#qx-go').addEventListener('click',launch);
$('#qx-n').addEventListener('change',launch);
showBest();launch();

/* ---------- vérificateur XML ---------- */
const HINTS=[
 [/AttValue|quote expected|" or ' expected/i,'Une valeur d’attribut doit être entre guillemets : temps="35".'],
 [/Specification mandates value|without value|attributes construct error/i,'Un attribut n’a pas de valeur. Souvent un espace dans un nom : <les arbitres>, format heure="…".'],
 [/mismatch|Opening and ending tag|mismatched tag/i,'La balise fermante ne correspond pas à la dernière ouverte : nom différent (attention à la casse) ou imbrication croisée.'],
 [/invalid element name|StartTag: invalid/i,'Nom d’élément invalide : il commence par un chiffre ou contient un caractère interdit.'],
 [/Extra content at the end|junk after document element/i,'Contenu après la fermeture de la racine : un document n’a qu’un seul élément racine.'],
 [/Entity '[^']+' not defined|undefined entity/i,'Entité inconnue : sans DTD, seules &lt; &gt; &amp; &quot; &apos; existent. Un & seul s’écrit &amp;.'],
 [/Namespace prefix|unbound prefix/i,'Préfixe utilisé sans déclaration : ajoute xmlns:prefixe="URI" sur cet élément ou un ancêtre.'],
 [/redefined|duplicate attribute/i,'Deux attributs de même nom dans un même élément.'],
 [/Double hyphen|Comment not terminated|comment/i,'Commentaire incorrect : -- interdit à l’intérieur, fin obligatoire par -->.'],
 [/XML declaration allowed only|not at start of external entity|XML or text declaration not at start/i,'La déclaration <?xml …?> doit être les tout premiers caractères, sans espace ni ligne avant.'],
 [/Unescaped '<'/i,'Un < dans une valeur d’attribut : écris &lt;.'],
 [/Premature end|no root element|unclosed token|EndTag: '<\/' not found|not properly terminated/i,'Le document s’arrête alors qu’un élément n’est pas fermé.'],
 [/Start tag expected|Document is empty/i,'Aucun élément racine trouvé.'],
 [/close tag|end tag name/i,'La balise fermante ne correspond pas à la dernière ouverte : nom différent (attention à la casse) ou imbrication croisée.'],
 [/entity/i,'Entité inconnue ou & isolé : sans DTD, seules &lt; &gt; &amp; &quot; &apos; existent. Un & seul s’écrit &amp;.'],
 [/unbound/i,'Préfixe utilisé sans déclaration : ajoute xmlns:prefixe="URI" sur cet élément ou un ancêtre.'],
 [/after the root|outside the root|multiple root|document element/i,'Contenu après la fermeture de la racine : un document n’a qu’un seul élément racine.']
];
const HL={
 quote:'Une valeur d’attribut doit être entre guillemets : temps="35".',
 novalue:'Un mot sans valeur dans une balise : soit un espace dans un nom d’élément ou d’attribut (<les arbitres>, format heure=…), soit un < dans du texte, à écrire &lt;.',
 digit:'Nom d’élément invalide : il commence par un chiffre, un tiret ou un point.',
 dup:'Deux attributs de même nom dans un même élément.',
 mismatch:'La balise fermante ne correspond pas à la balise ouverte sur cette ligne (nom ou casse différents).',
 entity:'Entité inconnue ou & isolé : sans DTD, seules &lt; &gt; &amp; &quot; &apos; existent. Un & seul s’écrit &amp;.',
 comment:'Commentaire incorrect : -- est interdit à l’intérieur, fin obligatoire par -->.'
};
function hintsFor(msg,L){
  const out=[];const add=t=>{if(!out.some(o=>o.slice(0,40)===t.slice(0,40)))out.push(t)};
  if(/<[\p{L}_][^<>]*\s[^\s=<>"']+\s*=\s*[^"'\s>]/u.test(L))add(HL.quote);
  if(/<\/?[0-9.\-]/.test(L))add(HL.digit);
  for(const m of L.matchAll(/<([^\s<>\/!?]+)([^<>]*?)\/?>/g)){
    const rest=m[2].replace(/\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/g,'=X');
    if(rest.split(/\s+/).filter(Boolean).some(t=>!t.endsWith('=X'))){add(HL.novalue);break}
  }
  for(const m of L.matchAll(/<[^\s<>\/!?]+([^<>]*)>/g)){const ns=[...m[1].matchAll(/([^\s="']+)\s*=/g)].map(x=>x[1]);if(new Set(ns).size<ns.length){add(HL.dup);break}}
  for(const m of L.matchAll(/<([^\s<>\/!?]+)[^<>]*>[^<]*<\/([^\s<>]+)\s*>/g)){if(m[1]!==m[2]){add(HL.mismatch);break}}
  if(/&(?!(lt|gt|amp|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(L)&&!/<!ENTITY/.test(L))add(HL.entity);
  if(/<!--.*--(?!>)/.test(L))add(HL.comment);
  for(const [re,t] of HINTS)if(re.test(msg))add(t);
  return out.slice(0,3);
}
function errInfo(raw){
  let line=0,col=0,msg=raw.replace(/This page contains the following errors:/i,'').replace(/Below is a rendering[\s\S]*/i,'').trim();
  let m=raw.match(/line (\d+) at column (\d+):\s*([^\n]*)/i);
  if(m){line=+m[1];col=+m[2];msg=m[3]}
  else if((m=raw.match(/XML Parsing Error:\s*([^\n]*)[\s\S]*?Line Number (\d+), Column (\d+)/i))){msg=m[1];line=+m[2];col=+m[3]}
  msg=msg.replace(/Below is a rendering[\s\S]*/i,'');
  return {line,col,msg:msg.split('\n')[0].trim()};
}
function report(src){
  if(!src.trim())return '<p class="muted" style="margin:0">Colle un document XML ci-dessus.</p>';
  let d;try{d=new DOMParser().parseFromString(src,'application/xml')}catch(e){return '<p class="verdict no">Analyse impossible dans ce navigateur.</p>'}
  const pe=d.getElementsByTagName('parsererror')[0];
  let h='';
  if(/^\s+<\?xml/.test(src))h+='<div class="warn">Il y a des espaces ou des lignes vides avant &lt;?xml … ?&gt; : la plupart des parseurs le refusent.</div>';
  if(pe){
    const info=errInfo(pe.textContent);
    h+=`<p class="verdict no">Mal formé</p><p style="margin:0 0 6px">${info.line?`Ligne ${info.line}, colonne ${info.col} : `:''}<code>${esc0(info.msg)}</code></p>`;
    if(info.line){const L=src.split('\n')[info.line-1]||'';h+=`<pre class="code err">${esc0(L)}\n${' '.repeat(Math.max(0,info.col-1))}^</pre>`}
    const L0=info.line?(src.split('\n')[info.line-1]||''):'';
    let hs=hintsFor(info.msg,L0);
    if(info.line>1){const pre=new DOMParser().parseFromString(src.split('\n').slice(0,info.line-1).join('\n'),'application/xml');if(!pre.getElementsByTagName('parsererror').length)hs=['Contenu après la fermeture de la racine : un document n’a qu’un seul élément racine. Englobe tout dans une nouvelle racine.',...hs].slice(0,3)}
    h+=hs.map(t=>`<div class="hint">${esc0(t)}</div>`).join('');
    h+='<p class="small muted" style="margin:8px 0 0">Le parseur s’arrête à la première erreur : corrige-la, l’erreur suivante apparaîtra.</p>';
    return h;
  }
  const root=d.documentElement;
  const els=[...d.getElementsByTagName('*')];
  const usesNs=els.some(e=>e.namespaceURI);
  let nAttr=0,depth=0;const ns=new Set();
  const walk=(n,k)=>{depth=Math.max(depth,k);for(const a of n.attributes)if(!/^xmlns(:|$)/.test(a.name))nAttr++;if(n.namespaceURI)ns.add(n.namespaceURI);for(const c of n.children)walk(c,k+1)};
  walk(root,1);
  const node=n=>{
    let s=`<li><span class="t-el">&lt;${esc0(n.nodeName)}&gt;</span>`;
    if(usesNs)s+=n.namespaceURI?` <span class="t-ns">${esc0(n.namespaceURI)}</span>`:' <span class="t-ns none">aucun espace</span>';
    const at=[...n.attributes].map(a=>/^xmlns(:|$)/.test(a.name)?`<span class="t-decl">déclare ${esc0(a.name)} → ${esc0(a.value||'vide')}</span>`:`<span class="t-at">${esc0(a.name)}="${esc0(a.value)}"</span>`).join(' ');
    if(at)s+=' '+at;
    const kids=[];
    for(const c of n.childNodes){
      const v=(c.nodeValue||'').trim().replace(/\s+/g,' ');const cut=v.length>70?v.slice(0,70)+'…':v;
      if(c.nodeType===1)kids.push(node(c));
      else if(c.nodeType===3&&v)kids.push(`<li class="t-tx">« ${esc0(cut)} »</li>`);
      else if(c.nodeType===4)kids.push(`<li class="t-cd">CDATA « ${esc0(cut)} »</li>`);
      else if(c.nodeType===8)kids.push(`<li class="t-co">commentaire « ${esc0(cut)} »</li>`);
    }
    if(kids.length)s+=`<ul>${kids.join('')}</ul>`;
    return s+'</li>';
  };
  h+='<p class="verdict ok">Bien formé</p>';
  if(d.doctype&&d.doctype.name!==root.nodeName)h+=`<div class="warn">Le DOCTYPE annonce « ${esc0(d.doctype.name)} » mais la racine est « ${esc0(root.nodeName)} » : le document ne pourra pas être valide.</div>`;
  h+=`<div class="stats"><span>Racine <b>${esc0(root.nodeName)}</b></span><span><b>${els.length}</b> éléments</span><span><b>${nAttr}</b> attributs</span><span>profondeur <b>${depth}</b></span>${usesNs?`<span><b>${ns.size}</b> espace(s) de noms</span>`:''}${d.doctype?'<span>DOCTYPE présent</span>':''}</div>`;
  h+=`<ul class="tree">${node(root)}</ul>`;
  h+='<p class="small muted" style="margin:8px 0 0">Bonne formation seulement : la validité par rapport à une DTD ou un schéma se vérifie dans ton éditeur XML.</p>';
  return h;
}
function atelier(box,presets){
  const ta=$('textarea',box),out=$('.at-out',box),seg=$('.seg',box);
  seg.innerHTML=presets.map((p,i)=>`<button class="btn" type="button" data-i="${i}" aria-pressed="false">${esc(p[0])}</button>`).join('');
  const run=()=>{out.innerHTML=report(ta.value)};
  const pick=i=>{ta.value=presets[i][1];run();$$('[data-i]',seg).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))};
  seg.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)pick(+b.dataset.i)});
  let tm;ta.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(run,300);$$('[data-i]',seg).forEach(b=>b.setAttribute('aria-pressed','false'))});
  pick(0);
}
atelier($('#at-syn'),[
 ['Exemple du cours','<?xml version="1.0" encoding="ISO-8859-1"?>\n<!-- Date de création : 14/10/2014 -->\n<cours titre="XML">\n  <intervenant nom="Ibrahima Diop"></intervenant>\n  <separateur/>\n  <chapitre>\n    Formation XML\n    <para>Un paragraphe</para>\n    <para>Autre paragraphe</para>\n  </chapitre>\n</cours>'],
 ['TD 1 ex. 2 à corriger','<?xml version="1.0" encoding="ISO-8859-1"?>\n<course numéro="8">\n<gagnant temps=35>Dupont</gagne>\n<2nd>Durand</2nd>\n<les arbitres> <arbitre1 nom=\'Martin\'> <arbitre2 nom=\'Legrand\'> </les arbitres>\n<début format heure="hh:mm"> 13:00 <fin> 13:53 </début> </fin>\n</course>\n<course numéro="9">\n<gagnant/>Rameau</gagnant>\n</course>'],
 ['Entités et CDATA','<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE cours [\n  <!ENTITY auteur "Ibrahima DIOP">\n]>\n<cours>\n  <credit>Cours réalisé par &auteur;</credit>\n  <calcul>if (a &lt; b &amp;&amp; b &gt; c)</calcul>\n  <code><![CDATA[ <element>pris tel quel</element> ]]></code>\n</cours>'],
 ['Symbole < non échappé','<?xml version="1.0"?>\n<calcul>\n  if ( a<b et b>c) ...\n</calcul>'],
 ['MathML sans DTD','<?xml version="1.0"?>\n<math>\n  <mrow>\n    <msup><mi>x</mi><mn>2</mn></msup>\n    <mo>+</mo>\n    <mrow><mn>4</mn><mo>&InvisibleTimes;</mo><mi>x</mi></mrow>\n    <mo>+</mo>\n    <mn>4</mn>\n  </mrow>\n</math>'],
 ['Deux racines','<?xml version="1.0"?>\n<course numero="8"><gagnant>Dupont</gagnant></course>\n<course numero="9"><gagnant>Rameau</gagnant></course>']
]);
atelier($('#at-ns'),[
 ['Exercice catalogue','<a:catalogue xmlns:a="http://exemple.org/a" xmlns="http://exemple.org/defaut">\n  <produit>\n    <a:nom>Stylo</a:nom>\n    <prix xmlns="">500</prix>\n  </produit>\n  <b:note xmlns:b="http://exemple.org/b">Promo</b:note>\n</a:catalogue>'],
 ['Défaut redéfini','<chapitre xmlns="http://www.masociete.com">\n  <paragraphe xmlns="http://www.autresociete.com">...</paragraphe>\n  <paragraphe>...</paragraphe>\n</chapitre>'],
 ['Préfixe sans défaut','<p:element xmlns:p="http://www.masociete.com">\n  <autreelement/>\n  <p:fils p:attr="valeur" simple="sans espace"/>\n</p:element>'],
 ['MathML dans XHTML','<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="fr">\n  <body>\n    <p>Formule mathématique</p>\n    <math xmlns="http://www.w3.org/1998/Math/MathML">\n      <apply><log/><logbase><cn>3</cn></logbase><ci>x</ci></apply>\n    </math>\n  </body>\n</html>'],
 ['Mon livre3.xml','<?xml version="1.0" encoding="UTF-8"?>\n<ma:livre ma="http://www.masociete.com">\n  <ma:titre>La vie d\'un homme</ma:titre>\n  <section xmlns="http://www.monentreprise.com">\n    <titre>Son destin</titre>\n  </section>\n</ma:livre>'],
 ['livre3.xml corrigé','<?xml version="1.0" encoding="UTF-8"?>\n<ma:livre xmlns:ma="http://www.masociete.com"\n          xmlns:me="http://www.monentreprise.com">\n  <ma:titre>La vie d\'un homme</ma:titre>\n  <ma:section>\n    <ma:titre>L\'histoire</ma:titre>\n  </ma:section>\n  <me:section>\n    <me:titre>Son destin</me:titre>\n    <me:chapitre>\n      <me:titre>La réussite</me:titre>\n      <me:paragraphe>Il poursuit son chemin.</me:paragraphe>\n      <paragraphe>Son histoire restera gravée.</paragraphe>\n    </me:chapitre>\n  </me:section>\n</ma:livre>']
]);

/* ---------- testeur de noms ---------- */
function checkName(raw){
  const n=raw.trim().replace(/^<\/?/,'').replace(/\/?>$/,'');
  if(!n)return [false,'Écris un nom.'];
  if(/\s/.test(n))return [false,'Contient un espace : interdit. Le parseur lirait un nom suivi d’un attribut sans valeur.'];
  if(!/^[\p{L}_:]/u.test(n))return [false,`Commence par « ${n[0]} » : un nom commence par une lettre, _ ou :.`];
  const bad=n.match(/[^\p{L}\p{N}\p{M}_\-.:·]/u);
  if(bad)return [false,`Le caractère « ${bad[0]} » est interdit dans un nom.`];
  if(/^xml/i.test(n))return [true,'Correct, mais les noms commençant par « xml » (toutes casses) sont réservés : à éviter.'];
  if(/:/.test(n))return [true,'Correct pour XML, mais « : » est réservé aux préfixes d’espaces de noms (p:nom).'];
  if(/[^\x00-\x7F]/.test(n))return [true,'Correct : les lettres accentuées sont permises. La convention du cours conseille pourtant d’éviter les accents.'];
  return [true,'Correct.'];
}
const nmIn=$('#nm-in'),nmOut=$('#nm-out');
const nmRun=()=>{const [ok,why]=checkName(nmIn.value);nmOut.innerHTML=`<p class="verdict ${ok?'ok':'no'}">${ok?'Nom correct':'Nom incorrect'}</p><p style="margin:0">${esc0(why)}</p>`};
$('#nm-pre').innerHTML=['Drivers_License_Number',"Driver's_License_Number",'month-day-year','first name','àçttûä','first_name','month/day/year','_4-lane','téléphone','4-lane','xmlNote'].map(n=>`<button class="btn" type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('');
$('#nm-pre').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b){nmIn.value=b.dataset.n;nmRun()}});
$('#nm-go').addEventListener('click',nmRun);
nmIn.addEventListener('input',nmRun);
nmRun();

/* ---------- testeur DTD ---------- */
function modelRe(model){
  let m=model.trim();
  if(/^EMPTY$/i.test(m))return /^$/;
  if(/^ANY$/i.test(m))return /^[\s\S]*$/;
  if(!m.startsWith('('))throw new Error('Un modèle commence par une parenthèse, ou vaut EMPTY ou ANY.');
  m=m.replace(/#PCDATA\s*\|?/g,'');
  const toks=m.match(/[^\s(),|?*+]+|[(),|?*+]/g)||[];
  let s='',dep=0;
  for(const t of toks){
    if(t==='('){s+='(?:';dep++}
    else if(t===')'){s+=')';dep--;if(dep<0)throw new Error('Parenthèse fermante en trop.')}
    else if(t===',')continue;
    else if(t==='|')s+='|';
    else if('?*+'.includes(t))s+=t;
    else s+='(?:<'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'>)';
  }
  if(dep!==0)throw new Error('Parenthèses non équilibrées.');
  try{return new RegExp('^'+s+'$')}catch(e){throw new Error('Modèle mal écrit (opérateur mal placé ?).')}
}
function kidsOf(input){
  input=input.trim();if(!input)return [];
  if(input.startsWith('<')){
    const d=new DOMParser().parseFromString('<r>'+input+'</r>','application/xml');
    if(d.getElementsByTagName('parsererror').length)throw new Error('Instance XML mal formée.');
    const el=d.documentElement.firstElementChild;return el?[...el.children].map(c=>c.nodeName):[];
  }
  return input.split(/[\s,]+/).filter(Boolean);
}
const EX7D=['(tâche | personne)*','(tâche* | personne*)','(tâche+, personne*)','(tâche, personne)*','(tâche, personne+)*','(tâche | personne+)*','(tâche | personne+)','(tâche? | personne+)'];
const EX7E={A:'t t p t p',B:'t t t p p',C:'t p t p t p',D:'',E:'t p p p t p p p',F:'p p t t',G:'p p p',H:'t'};
const T={t:'tâche',p:'personne'};
const dtM=$('#dt-model'),dtK=$('#dt-kids'),dtO=$('#dt-out');
function dtRun(){
  try{
    const re=modelRe(dtM.value),kids=kidsOf(dtK.value);
    const ok=re.test(kids.map(n=>'<'+n+'>').join(''));
    dtO.innerHTML=`<p class="verdict ${ok?'ok':'no'}">${ok?'Valide':'Invalide'} pour ce modèle</p><p style="margin:0">Enfants testés : ${kids.length?kids.map(n=>`<code>${esc0(n)}</code>`).join(' → '):'<i>aucun (élément vide)</i>'}</p>`;
  }catch(e){dtO.innerHTML=`<p class="verdict no">Impossible de tester</p><p style="margin:0">${esc0(e.message)}</p>`}
}
$('#dt-defs').innerHTML=EX7D.map((m,i)=>`<button class="btn" type="button" data-m="${i}">${i+1}. ${esc(m)}</button>`).join('');
$('#dt-exs').innerHTML=Object.keys(EX7E).map(k=>`<button class="btn" type="button" data-e="${k}">${k}</button>`).join('');
$('#dt-defs').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){dtM.value=EX7D[+b.dataset.m];dtRun()}});
$('#dt-exs').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(b){const s=EX7E[b.dataset.e];dtK.value=s?s.split(' ').map(x=>T[x]).join(' '):'';dtRun()}});
dtM.addEventListener('input',dtRun);dtK.addEventListener('input',dtRun);
dtRun();
let g='<table class="t"><thead><tr><th>Ex.</th><th>Enfants</th>'+EX7D.map((_,i)=>`<th class="c">${i+1}</th>`).join('')+'<th>Valide pour</th></tr></thead><tbody>';
for(const [k,s] of Object.entries(EX7E)){
  const seq=s?s.split(' '):[];const str=seq.map(x=>'<'+T[x]+'>').join('');
  const ok=EX7D.map(m=>modelRe(m).test(str));
  g+=`<tr><td><b>${k}</b></td><td style="white-space:nowrap">${seq.length?seq.map(x=>`<span class="chip ${x}">${x.toUpperCase()}</span>`).join(''):'<i>vide</i>'}</td>${ok.map(v=>`<td class="c ${v?'ok':'no'}">${v?'✓':'·'}</td>`).join('')}<td style="white-space:nowrap"><b>${ok.map((v,i)=>v?i+1:0).filter(Boolean).join(', ')}</b></td></tr>`;
}
$('#ex7grid').innerHTML=g+'</tbody></table>';

/* ---------- lecteur CSV ---------- */
const CSVP=[
 ['etudiants.csv (TP)','matricule;nom;prenom;filiere\nET001;DIOP;Amadou;Informatique\nET002;FALL;Aissatou;Informatique\nET003;NDIAYE;Moussa;Reseaux\nET004;SARR;Fatou;Informatique\nET005;BA;Ibrahima;Reseaux'],
 ['notes.csv (TP)','matricule;matiere;note;semestre\nET001;Programmation;15.50;Semestre 2\nET001;Base de données;14.00;Semestre 2\nET002;Programmation;17.00;Semestre 2\nET002;Base de données;16.50;Semestre 2\nET003;Programmation;12.00;Semestre 2'],
 ['Champs entre guillemets','reference;designation;prix\nP1;"Stylo bleu; pointe fine";500\nP2;"Cahier ""Seyès"" 96 pages";1200\nP3;Règle 30 cm'],
 ['Piège : virgule décimale','matricule,matiere,note\nET001,Programmation,15,50\nET002,Programmation,17']
];
const cIn=$('#csv-in'),cSep=$('#csv-sep'),cRec=$('#csv-rec'),cOut=$('#csv-out');let cTab='t';
function parseCSV(text,sep){
  const rows=[];let row=[],f='',q=false,quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&f===''&&!quoted){q=true;quoted=true}
    else if(c===sep){row.push(f);f='';quoted=false}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f='';quoted=false}
    else f+=c;
  }
  if(f!==''||row.length){row.push(f);rows.push(row)}
  return rows.filter(r=>!(r.length===1&&r[0]===''));
}
function detect(t){const l=(t.split(/\r?\n/)[0]||'').replace(/"[^"]*"/g,'');let best=',',n=-1;for(const s of [';',',','\t','|']){const k=l.split(s).length-1;if(k>n){n=k;best=s}}return best}
const xmlName=h=>{let n=String(h).normalize('NFD').replace(/[̀-ͯ]/g,'').trim().replace(/[^A-Za-z0-9_.\-]+/g,'_');if(!/^[A-Za-z_]/.test(n))n='_'+n;return n||'_champ'};
function csvRun(){
  const txt=cIn.value.replace(/^﻿/,'');
  if(!txt.trim()){cOut.innerHTML='<p class="muted" style="margin:0">Colle un contenu CSV.</p>';return}
  const sep=cSep.value==='auto'?detect(txt):cSep.value;
  const rows=parseCSV(txt,sep);const head=rows[0]||[];const body=rows.slice(1);
  const sepName={';':'point-virgule',',':'virgule','\t':'tabulation','|':'barre verticale'}[sep]||sep;
  const bad=body.map((r,i)=>[i+2,r.length]).filter(x=>x[1]!==head.length);
  let h=`<div class="stats"><span>Séparateur <b>${esc0(sepName)}</b></span><span><b>${head.length}</b> colonnes</span><span><b>${body.length}</b> enregistrement(s)</span></div>`;
  h+=bad.map(([l,n])=>`<div class="hint">Ligne ${l} : ${n} champ(s) au lieu de ${head.length}.${n>head.length&&sep===','?' Une virgule décimale a sans doute été prise pour un séparateur.':n<head.length?' Un champ manque.':' Un séparateur en trop : mets ce champ entre guillemets.'}</div>`).join('');
  if(cTab==='t'){
    h+=`<div class="tw" style="margin:8px 0 0"><table class="t"><thead><tr>${head.map(c=>`<th>${esc0(c)}</th>`).join('')}</tr></thead><tbody>${body.map(r=>`<tr>${head.map((_,i)=>`<td>${r[i]===undefined?'<i class="muted">absent</i>':esc0(r[i])}</td>`).join('')}${r.length>head.length?`<td class="no">+ ${esc0(r.slice(head.length).join(' | '))}</td>`:''}</tr>`).join('')}</tbody></table></div>`;
  }else if(cTab==='x'){
    const rec=xmlName(cRec.value||'ligne');const names=head.map(xmlName);
    const ren=head.map((c,i)=>[c,names[i]]).filter(x=>x[0]!==x[1]);
    let x=`<?xml version="1.0" encoding="UTF-8"?>\n<${rec}s>\n`;
    for(const r of body){x+=`  <${rec}>\n`+names.map((n,i)=>`    <${n}>${esc0(r[i]==null?'':r[i])}</${n}>`).join('\n')+`\n  </${rec}>\n`}
    x+=`</${rec}s>`;
    if(ren.length)h+=`<div class="warn">Noms d’éléments ajustés pour être des noms XML corrects (règles du chapitre 4) : ${ren.map(r=>`« ${esc0(r[0])} » → <code>${esc0(r[1])}</code>`).join(', ')}.</div>`;
    h+=`<pre class="code" style="margin-top:8px;border-radius:8px">${hlXml(x)}</pre>`;
  }else{
    const arr=body.map(r=>Object.fromEntries(head.map((c,i)=>[c,r[i]==null?null:r[i]])));
    h+=`<pre class="code" style="margin-top:8px;border-radius:8px">${esc0(JSON.stringify(arr,null,2))}</pre>`;
  }
  cOut.innerHTML=h;
}
$('#csv-pre').innerHTML=CSVP.map((p,i)=>`<button class="btn" type="button" data-i="${i}" aria-pressed="${i===0}">${esc(p[0])}</button>`).join('');
$('#csv-pre').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;cIn.value=CSVP[+b.dataset.i][1];$$('[data-i]',$('#csv-pre')).forEach(x=>x.setAttribute('aria-pressed',x===b));csvRun()});
$$('#csvlab [data-tab]').forEach(b=>b.addEventListener('click',()=>{cTab=b.dataset.tab;$$('#csvlab [data-tab]').forEach(x=>x.setAttribute('aria-pressed',x===b));csvRun()}));
cIn.addEventListener('input',csvRun);cSep.addEventListener('change',csvRun);cRec.addEventListener('input',csvRun);
cIn.value=CSVP[0][1];csvRun();

/* ---------- vérificateur JSON et lecteur YAML (lecture : formats.js) ---------- */
const TN={map:'objet',seq:'tableau',str:'chaîne',int:'entier',float:'flottant',bool:'booléen',null:'nul',date:'date'};
const TNY=Object.assign({},TN,{map:'tableau associatif',seq:'liste'});
function treeOf(nd,names){
  const val=n=>n.t==='str'?`« ${n.v.replace(/\n/g,'↵').replace(/\t/g,'⇥').slice(0,90)}${n.v.length>90?'…':''} »`:n.t==='null'?'null':n.t==='float'&&Number.isInteger(n.v)&&Math.abs(n.v)<1e15?n.v.toFixed(1):n.v===Infinity?'+∞':n.v===-Infinity?'−∞':String(n.v);
  const li=(lbl,n)=>{
    const kids=n.t==='map'?FMT.pairs(n).map(x=>li(`<span class="t-el">${esc0(x[0])}</span>`,x[1])):n.t==='seq'?n.v.map((x,i)=>li(`<span class="t-at">[${i}]</span>`,x)):null;
    const ref=(n.anc?` <span class="t-decl">ancre &amp;${esc0(n.anc)}</span>`:'')+(n.ali?` <span class="t-decl">alias *${esc0(n.ali)}</span>`:'')+(n.tag?` <span class="t-decl">tag ${esc0(n.tag)}</span>`:'');
    const txt=kids?`<span class="t-co">${n.v.length?kids.length+(n.t==='map'?' clé(s)':' élément(s)'):'vide'}</span>`:`<span class="t-tx">${esc0(val(n))}</span>`;
    const raw=n.note&&n.raw!==undefined&&n.t!=='str'&&n.raw!==''?` <span class="t-decl">écrit ${esc0(n.raw)} : ${esc0(n.note)}</span>`:n.note?` <span class="t-decl">${esc0(n.note)}</span>`:'';
    return `<li>${lbl?lbl+' ':''}<span class="t-ns${kids?'':' none'}">${names[n.t]}</span> ${txt}${raw}${ref}${kids&&kids.length?`<ul>${kids.join('')}</ul>`:''}</li>`;
  };
  return `<ul class="tree">${li('',nd)}</ul>`;
}
const pl=(n,s)=>`<span><b>${n}</b> ${s}${n>1?'s':''}</span>`;
function fmtErr(e,src,bad){
  if(!e.line)return '<p class="verdict no">Analyse impossible</p>';
  const L=(src.replace(/\r\n?/g,'\n').split('\n')[e.line-1]||'').replace(/\t/g,'⇥');
  return `<p class="verdict no">${bad}</p><p style="margin:0 0 6px"><b>Ligne ${e.line}, colonne ${e.col} :</b> ${esc0(e.message)}</p><pre class="code err">${esc0(L)}\n${' '.repeat(Math.max(0,e.col-1))}^</pre>${e.hint?`<div class="hint">${esc0(e.hint)}</div>`:''}<p class="small muted" style="margin:8px 0 0">Le parseur s’arrête à la première erreur : corrige-la, la suivante apparaîtra.</p>`;
}
const warnHtml=ws=>ws.map(w=>`<div class="warn">Ligne ${w.line} : ${esc0(w.msg)}</div>`).join('');
const preCode=h=>`<pre class="code" style="margin-top:8px;border-radius:8px">${h}</pre>`;
function fmtTool(box,presets,run){
  if(!box)return;
  const ta=$('textarea',box),out=$('.out',box),seg=$('.seg',box);let tab='t';
  seg.innerHTML=presets.map((p,i)=>`<button class="btn" type="button" data-i="${i}" aria-pressed="${i===0}">${esc(p[0])}</button>`).join('');
  const go=()=>{out.innerHTML=ta.value.trim()?run(ta.value,tab):'<p class="muted" style="margin:0">Écris un document ci-dessus.</p>'};
  seg.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;ta.value=presets[+b.dataset.i][1];$$('[data-i]',seg).forEach(x=>x.setAttribute('aria-pressed',x===b));go()});
  $$('[data-tab]',box).forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.tab;$$('[data-tab]',box).forEach(x=>x.setAttribute('aria-pressed',x===b));go()}));
  let tm;ta.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(go,250);$$('[data-i]',seg).forEach(b=>b.setAttribute('aria-pressed','false'))});
  ta.value=presets[0][1];go();
}
fmtTool($('#jslab'),[
 ['Le film du cours','{\n  "title": "The Social Network",\n  "year": 2010,\n  "oscar": false,\n  "director": { "last_name": "Fincher", "first_name": "David" },\n  "actors": [\n    { "first_name": "Jesse", "last_name": "Eisenberg" },\n    { "first_name": "Rooney", "last_name": "Mara" }\n  ]\n}'],
 ['7 erreurs à trouver','{\n  "universite": { "sigle": "UASZ", ville: "Ziguinchor" },\n  "etudiants": [\n    { "matricule": "ET001", "nom": \'Diop\' },\n    { "matricule": "ET002" "nom": "Fall" }\n  ],\n  // les cours du semestre\n  "cours": [\n    { "code": "INF411", "credits": 04 },\n    { "code": "INF412", "credits": 5 },\n  ],\n  "inscriptions": [\n    { "etudiant": "ET001", "cours": "INF411", "validee": True }\n  ]\n}'],
 ['Nombre ou chaîne ?','{\n  "annee": 2010,\n  "annee_texte": "2010",\n  "note": 15.5,\n  "admis": true,\n  "admis_texte": "true",\n  "rattrapage": null,\n  "date": "2026-10-05"\n}'],
 ['Clé en double','{\n  "matricule": "ET001",\n  "note": 12,\n  "note": 15\n}'],
 ['Résumé sur deux lignes','{\n  "title": "The Social Network",\n  "summary": "On a fall night in 2003,\nHarvard undergrad (...)"\n}']
],(src,tab)=>{
  let r;try{r=FMT.parseJson(src)}catch(e){return fmtErr(e,src,'JSON incorrect')}
  const s=FMT.stats(r.root);
  const h='<p class="verdict ok">JSON correct</p>'+warnHtml(r.warns)+`<div class="stats">${pl(s.obj,'objet')}<span><b>${s.arr}</b> tableau${s.arr>1?'x':''}</span><span><b>${s.pairs}</b> paire${s.pairs>1?'s':''} clé-valeur</span><span><b>${s.atom}</b> valeur${s.atom>1?'s':''} atomique${s.atom>1?'s':''}</span></div>`;
  return h+(tab==='y'?preCode(hlYaml(FMT.toYaml(r.root))):tab==='m'?preCode(hlJson(FMT.toJson(r.root))):treeOf(r.root,TN));
});
fmtTool($('#ymlab'),[
 ['Une liste et une map','nom: sushi\ndifficulte: difficile\ntemps de cuisson: 10\ningredients:\n  - riz\n  - vinaigre\n  - sucre\netapes:\n  - titre: Cuire le riz\n    minutes: 10\n  - titre: Rouler\n    minutes: 5'],
 ['Les scalaires du cours','canonique:   12345\ndecimal:     +12_345\nsexagesimal: 3:25:45\noctal:       030071\nhexadecimal: 0x3039\nflottant:    1.23015e+3\ninfini:      -.inf\ndate:        2002-12-14\nnul:         ~\nvrai:        yes\nfaux:        off\nchaine:      "3"'],
 ['Types surprises','pays: NO\ncode: 0123\nversion: 1.10\nduree: 12:30\ntelephone: "0123"   # guillemets : la chaîne est gardée'],
 ['Ancres et alias','- &rob\n  nom: Robert\n  age: 55\n- &elo\n  nom: Elodie\n  age: 52\n- nom: Mickael\n  age: 31\n  parents:\n    - *rob\n    - *elo'],
 ['Deux documents','---\npremier document\n...\n---\ndeuxième document\n...'],
 ['Configuration à corriger','application:\n  nom:Gestion des notes\n\tversion: "1.0"\n  titre: UASZ : service pédagogique\n   port: 8080\n  langues: [fr, en\n']
],(src,tab)=>{
  let r;try{r=FMT.parseYaml(src)}catch(e){return fmtErr(e,src,'YAML incorrect')}
  const n=r.docs.length;
  return '<p class="verdict ok">YAML correct</p>'+warnHtml(r.warns)+(n>1?`<div class="stats"><span><b>${n}</b> documents dans ce fichier</span></div>`:'')+
    r.docs.map((d,i)=>(n>1?`<p class="small" style="margin:8px 0 2px"><b>Document ${i+1}</b></p>`:'')+(tab==='j'?preCode(hlJson(FMT.toJson(d))):treeOf(d,TNY))).join('')+
    (tab==='j'?(/\.(inf|nan)\b/i.test(src)?'<div class="warn">JSON ne connaît ni l’infini ni NaN : ils deviennent null.</div>':''):'<p class="small muted" style="margin:8px 0 0">Types de YAML 1.1, la version du cours.</p>');
});

/* ---------- chronomètre ---------- */
let left=7200,tick=null;const chD=$('#ch-d'),chGo=$('#ch-go');
const fmtT=s=>`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
chGo.addEventListener('click',()=>{
  if(tick){clearInterval(tick);tick=null;chGo.textContent='Reprendre';return}
  if(!left)return;
  tick=setInterval(()=>{left--;chD.textContent=left>0?fmtT(left):'Temps écoulé';if(left<=0){clearInterval(tick);tick=null;chGo.textContent='Démarrer'}},1000);
  chGo.textContent='Pause';
});
$('#ch-rs').addEventListener('click',()=>{clearInterval(tick);tick=null;left=7200;chD.textContent=fmtT(left);chGo.textContent='Démarrer'});

/* ---------- les étapes du parcours ---------- */
const PARTS={cours:'Le cours',td:'TD et TP corrigés',train:"S'entraîner"};
const STEPS=[
 {id:'accueil',t:'Accueil',n:'A',d:'',s:'Le programme et ta progression'},
 {id:'intro',p:'cours',n:'1',t:'Formats de données',d:'20 min',s:'Donnée, format, interopérabilité · CSV, XML, JSON, YAML'},
 {id:'csv',p:'cours',n:'2',t:'Le format CSV',d:'40 min',s:'Séparateur, en-tête, guillemets, import et export'},
 {id:'xml',p:'cours',n:'3',t:'Introduction à XML',d:'30 min',s:'SGML → HTML → XML → XHTML, qualités, galaxie XML'},
 {id:'syntaxe',p:'cours',n:'4',t:'Syntaxe de XML',d:'1 h 15',s:'Bien formé ou valide, prologue, éléments, attributs, entités, CDATA'},
 {id:'espaces',p:'cours',n:'5',t:'Espaces de noms',d:'45 min',s:'URI, xmlns, préfixe, espace par défaut, xmlns=""'},
 {id:'dtd',p:'cours',n:'6',t:'DTD et validation',d:'1 h 30',s:'ELEMENT, cardinalités, ATTLIST, entités, ID / IDREF'},
 {id:'schema',p:'cours',n:'7',t:'Schéma XML (XSD)',d:'1 h 30',s:'Types simples et complexes, facettes, sequence / choice'},
 {id:'json',p:'cours',n:'8',t:'Le format JSON',d:'45 min',s:'Objets, tableaux, valeurs atomiques, erreurs fréquentes, JSON et XML'},
 {id:'yaml',p:'cours',n:'9',t:'Introduction à YAML',d:'1 h',s:'Indentation, types devinés, listes, ancres et alias, tags'},
 {id:'td1',p:'td',n:'T1',t:'TD 1 · Syntaxe et DTD',d:'1 h 30',s:'Noms, document bien formé, MathML, glossaire, livre, espaces de noms, occurrences'},
 {id:'td2',p:'td',n:'T2',t:'TD 2 · Scène géométrique',d:'1 h',s:'Types des éléments et des attributs, schéma à plat, schéma en profondeur'},
 {id:'td3',p:'td',n:'T3',t:'TD 3 · XML, DTD et XSD',d:'2 h',s:'9 exercices : document, DTD, validation, schéma, assignation'},
 {id:'td4',p:'td',n:'T4',t:'TD / TP 4 · JSON',d:'1 h 30',s:'Structure et typage, modélisation, JSON et XML, création, Python et Java'},
 {id:'tp-csv',p:'td',n:'P1',t:'TP CSV · PostgreSQL',d:'45 min',s:'Excel, CSV, PostgreSQL, Python et PHP, pas à pas'},
 {id:'tp-xml',p:'td',n:'P2',t:'Tes fichiers de TP XML',d:'30 min',s:'Chacun de tes fichiers passé au validateur'},
 {id:'tp-json',p:'td',n:'P3',t:'Tes fichiers JSON et YAML',d:'45 min',s:'Tes huit fichiers relus, quatre exercices : magasin, notes, jointure, stock'},
 {id:'qcm',p:'train',n:'Q',t:'QCM blanc',d:'30 min',s:'Questions tirées au hasard, réponses expliquées, note sur 20'},
 {id:'sujet',p:'train',n:'S',t:'Sujet sur table',d:'2 h',s:'6 exercices notés sur 20, chronomètre, corrigé détaillé'},
 {id:'memo',p:'train',n:'M',t:'Fiche mémo',d:'15 min',s:'Tout le cours sur une page, à relire la veille'}
];
const LEARN=STEPS.filter(s=>s.p);
const stepOf=id=>STEPS.find(s=>s.id===id);
const views=$$('.view');const ids=views.map(v=>v.id.slice(2));
let done=load('done',{});

/* identifiants des titres, pour le sommaire interne et la recherche */
const norm=t=>String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const slug=t=>norm(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,46);
views.forEach(v=>{
  const pid=v.id.slice(2);
  $$('h2,h3',v).forEach(h=>{if(h.id)return;const b=pid+'-'+(slug(h.textContent)||'s');let id=b,k=2;while(document.getElementById(id))id=b+'-'+k++;h.id=id});
});

/* en-tête, sommaire interne et fin de chaque étape */
views.forEach(v=>{
  const pid=v.id.slice(2);const st=stepOf(pid);if(!st||!st.p)return;
  const k=LEARN.indexOf(st);const prev=STEPS[STEPS.indexOf(st)-1];const next=LEARN[k+1];
  v.insertAdjacentHTML('afterbegin',`<div class="meta"><span class="pill or">Étape ${k+1} sur ${LEARN.length}</span><span class="pill soft">${esc(PARTS[st.p])}</span>${st.d?`<span class="pill soft">≈ ${esc(st.d)}</span>`:''}</div>`);
  const hs=$$('h2',v).filter(h=>!h.closest('.apply'));
  if(hs.length>2){
    const anchor=$('.brief',v)||$('.lead',v);
    if(anchor)anchor.insertAdjacentHTML('afterend',`<nav class="toc" aria-label="Dans cette étape"><b>Dans cette étape</b>${hs.map(h=>{const ex=h.closest('.exo');const n=ex&&$('.exo-n',ex);return `<a href="#${ex&&ex.id?ex.id:h.id}">${n?esc(n.textContent)+' · ':''}${esc(h.textContent)}</a>`}).join('')}</nav>`);
  }
  v.insertAdjacentHTML('beforeend',`<div class="endbar"><label class="done-t"><input type="checkbox" class="done-cb" data-ch="${pid}"> J'ai terminé cette étape</label>${next?`<a class="btn primary" href="#${next.id}">Étape suivante : ${esc(next.t)} <span aria-hidden="true">→</span></a>`:`<a class="btn primary" href="#accueil">Retour à l'accueil</a>`}</div>
  <div class="stepbar"><a class="btn prev" href="#${prev.id}"><span aria-hidden="true">←</span> <span class="t">Retour</span></a>${next?`<a class="btn primary next" href="#${next.id}"><span class="t">Suivant</span> <span aria-hidden="true">→</span></a>`:''}</div>`);
});

/* sommaire latéral et programme de l'accueil */
const side=$('#side');
side.innerHTML=`<ol><li><a href="#accueil" data-nav><span class="ck">A</span><span>Accueil et programme</span><span></span></a></li></ol>`+
  Object.entries(PARTS).map(([p,lbl])=>`<h6>${esc(lbl)}</h6><ol>${LEARN.filter(s=>s.p===p).map(s=>`<li data-st="${s.id}"><a href="#${s.id}" data-nav><span class="ck">${esc(s.n)}</span><span>${esc(s.t)}</span><span class="dur">${esc(s.d)}</span></a></li>`).join('')}</ol>`).join('');
const progEl=$('#prog');
if(progEl)progEl.innerHTML=Object.entries(PARTS).map(([p,lbl])=>`<div class="prog-group"><h3><span class="pill">${esc(lbl)}</span></h3><div class="prog-grid">${LEARN.filter(s=>s.p===p).map(s=>`<a href="#${s.id}" data-st="${s.id}"><span class="ck">${esc(s.n)}</span><span>${esc(s.t)}</span><small>${esc(s.d)}</small></a>`).join('')}</div></div>`).join('');
const nExo=$$('#v-td1 .exo[id],#v-td2 .exo[id^="td2-q"],#v-td3 .exo[id],#v-tp-csv .exo[id],#v-tp-xml .exo[id],#v-yaml .exo[id],#v-td4 .exo[id],#v-tp-json .exo[id]').length;
if($('#n-exo'))$('#n-exo').textContent=nExo;
if($('#n-q'))$('#n-q').textContent=Q.length;

function paint(){
  $$('[data-st]').forEach(e=>e.classList.toggle('done',!!done[e.dataset.st]));
  $$('.done-cb').forEach(c=>c.checked=!!done[c.dataset.ch]);
  const n=LEARN.filter(s=>done[s.id]).length;const pct=Math.round(n/LEARN.length*100);
  $('#prog-bar').style.width=pct+'%';
  $('#prog-txt').textContent=`${n}/${LEARN.length} étapes`;
  const r=$('#resume');if(!r)return;
  const last=stepOf(load('last',''));
  const nx=(last&&last.p&&!done[last.id])?last:(LEARN.find(s=>!done[s.id])||LEARN[LEARN.length-1]);
  const k=LEARN.indexOf(nx);
  r.innerHTML=`<div class="resume-h"><span class="pill or">${n?'Reprendre':'Commencer'}</span><div class="ring" style="--p:${pct}" title="${n} étape(s) terminée(s) sur ${LEARN.length}"><b>${pct}%</b></div></div>
    <h3>${esc(nx.t)}</h3><p>${esc(nx.s)}</p>
    <div class="row"><span>Étape ${k+1} sur ${LEARN.length}</span><span>≈ ${esc(nx.d)}</span><span>${esc(PARTS[nx.p])}</span></div>
    <a class="btn primary" href="#${nx.id}"><span>${n?'Reprendre ici':'Commencer ici'}</span><span aria-hidden="true">→</span></a>
    <a class="btn" href="#accueil-programme"><span>Voir tout le programme</span><span aria-hidden="true">↓</span></a>
    <div class="mini-steps" aria-hidden="true">${LEARN.map(s=>`<i class="${done[s.id]?'d':s===nx?'c':''}"></i>`).join('')}</div>`;
}
document.addEventListener('change',e=>{if(e.target.matches('.done-cb')){done[e.target.dataset.ch]=e.target.checked;save('done',done);paint()}});

/* ---------- recherche ---------- */
const IDX=[];const seen=new Set();
views.forEach(v=>{
  const pid=v.id.slice(2);const st=stepOf(pid);if(!st)return;
  IDX.push({id:pid,t:st.t,c:st.p?PARTS[st.p]:'Accueil',k:norm(st.t+' '+st.s)});seen.add(pid);
  $$('h2[id],h3[id]',v).forEach(h=>{
    const ex=h.closest('.exo');const id=ex&&ex.id?ex.id:h.id;if(seen.has(id))return;seen.add(id);
    const n=ex&&$('.exo-n',ex);const en=ex&&$('.enonce',ex);
    IDX.push({id,t:(n?n.textContent+' · ':'')+h.textContent.trim(),c:st.t,k:norm(h.textContent+' '+st.t+' '+(en?en.textContent.slice(0,220):''))});
  });
});
const dlg=$('#search'),sIn=$('#s-in'),sRes=$('#s-res');let hits=[],sel=0;
function sRender(){
  const ws=norm(sIn.value).split(/\s+/).filter(Boolean);
  hits=ws.length?IDX.filter(x=>ws.every(w=>x.k.includes(w)||norm(x.t).includes(w))).slice(0,40):IDX.filter(x=>stepOf(x.id));
  sel=0;
  sRes.innerHTML=hits.length?hits.map((x,i)=>`<li><a href="#${x.id}" class="${i===sel?'on':''}">${esc(x.t)}<small>${esc(x.c)}</small></a></li>`).join(''):`<li class="search-empty">Aucun résultat. Essaie un mot plus court : « DTD », « JSON », « patient ».</li>`;
}
function sOpen(){if(!dlg)return;sIn.value='';sRender();try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}sIn.focus()}
function sClose(){if(dlg&&dlg.open)dlg.close()}
$('#search-btn').addEventListener('click',sOpen);
$('#s-x').addEventListener('click',sClose);
sIn.addEventListener('input',sRender);
sIn.addEventListener('keydown',e=>{
  const as=$$('a',sRes);if(!as.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+as.length)%as.length;as.forEach((a,i)=>a.classList.toggle('on',i===sel));as[sel].scrollIntoView({block:'nearest'})}
  if(e.key==='Enter'){e.preventDefault();location.hash=as[sel].getAttribute('href').slice(1);sClose()}
});
sRes.addEventListener('click',e=>{if(e.target.closest('a'))sClose()});
dlg.addEventListener('click',e=>{if(e.target===dlg)sClose()});
document.addEventListener('keydown',e=>{
  const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement&&document.activeElement.tagName);
  if((e.key==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!typing)){e.preventDefault();sOpen()}
  if(e.key==='Escape')document.body.classList.remove('nav-open');
});

/* ---------- thème ---------- */
$('#theme-btn').addEventListener('click',()=>{
  const r=document.documentElement;
  const dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  r.dataset.theme=dark?'light':'dark';save('theme',r.dataset.theme);
});

/* ---------- navigation ---------- */
$('#menu-btn').addEventListener('click',()=>document.body.classList.toggle('nav-open'));
$('#scrim').addEventListener('click',()=>document.body.classList.remove('nav-open'));
function route(){
  let h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(e){}
  let target=null;
  if(!ids.includes(h)){const el=h&&document.getElementById(h);const v=el&&el.closest('.view');if(v){target=el;h=v.id.slice(2)}else h='accueil'}
  views.forEach(v=>v.hidden=v.id!=='v-'+h);
  const st=stepOf(h);
  $$('[data-nav]').forEach(a=>{if(a.getAttribute('href')==='#'+h)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $$('.strip [data-part]').forEach(a=>a.setAttribute('aria-current',String(a.dataset.part===(st&&st.p?st.p:'accueil')||a.dataset.part===h)));
  document.body.classList.remove('nav-open');
  if(st&&st.p)save('last',h);
  document.title=(st&&st.p?st.t+' · ':'')+'Cahier de Formats et données';
  paint();
  if(target){let d=target.closest('details');while(d){d.open=true;d=d.parentElement&&d.parentElement.closest('details')}requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))}
  else{try{window.scrollTo({top:0,behavior:'instant'})}catch(e){window.scrollTo(0,0)}}
  const cur=$('.side [aria-current=page]');if(cur)cur.scrollIntoView({block:'nearest'});
}
addEventListener('hashchange',route);route();
}
