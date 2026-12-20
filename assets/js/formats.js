/* Lecteurs JSON et YAML du site, avec des messages d'erreur en français.
   JSON : toute la norme (RFC 8259). YAML : la partie vue en cours, types de YAML 1.1 (comme PyYAML et SnakeYAML).
   Un nœud = {t, v, raw, note} avec t : map, seq, str, int, float, bool, null ou date. */
const FMT=(()=>{
class Err extends Error{constructor(line,col,msg,hint){super(msg);this.line=line;this.col=col;this.hint=hint||''}}
const at=(s,i)=>{const b=s.slice(0,i);const l=b.split('\n');return [l.length,l[l.length-1].length+1]};

/* ================= JSON ================= */
function parseJson(src){
  let i=0;const warns=[];
  if(src.charCodeAt(0)===0xFEFF){i=1;warns.push({line:1,msg:'Le fichier commence par un BOM : certains parseurs le refusent. Enregistre en UTF-8 sans BOM.'})}
  const fail=(p,m,h)=>{const [l,c]=at(src,Math.min(p,src.length));throw new Err(l,c,m,h)};
  const ws=()=>{
    while(i<src.length&&' \t\n\r'.includes(src[i]))i++;
    if(src.startsWith('//',i)||src.startsWith('/*',i)||src[i]==='#')fail(i,'Commentaire trouvé.','JSON n’accepte aucun commentaire. Supprime-le, ou utilise YAML si tu en as besoin.');
  };
  const word=()=>{const m=/^[^\s,:[\]{}"']+/.exec(src.slice(i));return m?m[0]:''};
  function str(){
    const st=i;i++;let o='';
    for(;;){
      if(i>=src.length)fail(st,'Chaîne jamais refermée.','Il manque un guillemet " à la fin de la chaîne.');
      const c=src[i];
      if(c==='"'){i++;return o}
      if(c==='\n'||c==='\r')fail(i,'Retour à la ligne à l’intérieur d’une chaîne.','Soit il manque le guillemet fermant, soit il faut écrire le retour à la ligne avec \\n, sur une seule ligne.');
      if(c<' ')fail(i,'Caractère de contrôle dans une chaîne.','Une tabulation s’écrit \\t.');
      if(c==='\\'){
        const e=src[i+1];const M={'"':'"','\\':'\\','/':'/',b:'\b',f:'\f',n:'\n',r:'\r',t:'\t'};
        if(e==='u'){const h=src.slice(i+2,i+6);if(!/^[0-9a-fA-F]{4}$/.test(h))fail(i,'Échappement \\u incorrect.','Il faut 4 chiffres hexadécimaux, par exemple \\u00e9.');o+=String.fromCharCode(parseInt(h,16));i+=6}
        else if(e!==undefined&&Object.prototype.hasOwnProperty.call(M,e)){o+=M[e];i+=2}
        else fail(i,`Échappement \\${e||''} inconnu.`,'JSON connaît \\" \\\\ \\/ \\b \\f \\n \\r \\t et \\uXXXX. Dans un chemin Windows, double chaque barre : C:\\\\dossier.');
      }else{o+=c;i++}
    }
  }
  function value(){
    ws();const p=i,c=src[i];
    if(c===undefined)fail(i,'Document incomplet : une valeur est attendue.','Une accolade ou un crochet n’est sans doute pas refermé.');
    if(c==='{')return obj();
    if(c==='[')return arr();
    if(c==='"')return {t:'str',v:str(),p};
    if(c==="'")fail(i,'Guillemet simple.','Les chaînes JSON s’écrivent toujours entre guillemets doubles : "texte".');
    const m=/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(src.slice(i));
    const w=word();
    if(m&&m[0]===w){i+=w.length;return {t:m[2]||m[3]?'float':'int',v:Number(w),raw:w,p}}
    if(w==='true'||w==='false'){i+=w.length;return {t:'bool',v:w==='true',p}}
    if(w==='null'){i+=4;return {t:'null',v:null,p}}
    if(c===']'||c==='}'||c===',')fail(i,`Une valeur est attendue avant « ${c} ».`,c===','?'Il y a une virgule en trop.':'Il y a une virgule juste avant : supprime-la. JSON interdit la virgule finale.');
    if(/^(True|TRUE|False|FALSE|None|NULL|Null|undefined)$/.test(w))fail(i,`« ${w} » n’est pas une valeur JSON.`,'Les trois mots du JSON sont en minuscules : true, false et null.');
    if(/^[+-]?(NaN|Infinity|inf)/i.test(w))fail(i,`« ${w} » n’existe pas en JSON.`,'JSON n’a ni infini ni NaN. Utilise null ou une chaîne.');
    if(/^[+-]?0\d/.test(w))fail(i,`Nombre « ${w} » incorrect.`,'Un nombre JSON ne commence pas par un 0 inutile. Pour un code ou un téléphone, mets des guillemets.');
    if(/^\+/.test(w))fail(i,`Nombre « ${w} » incorrect.`,'Pas de signe + devant un nombre JSON.');
    if(/^-?\.\d|^-?\d+\.$/.test(w))fail(i,`Nombre « ${w} » incorrect.`,'Il faut au moins un chiffre avant et après le point : 0.5 et non .5.');
    fail(i,`« ${w||c} » n’est pas une valeur JSON.`,'Un texte se met entre guillemets doubles.');
  }
  function obj(){
    const st=i;i++;const v=[],seen=new Map();ws();
    if(src[i]==='}'){i++;return {t:'map',v,p:st}}
    for(;;){
      ws();
      if(src[i]===undefined)fail(st,'Objet jamais refermé.','Il manque une accolade } pour fermer l’objet ouvert ici.');
      if(src[i]==='}')fail(i,'Virgule en trop avant « } ».','JSON interdit la virgule après la dernière paire.');
      if(src[i]==="'")fail(i,'Clé entre guillemets simples.','Les clés JSON s’écrivent entre guillemets doubles : "nom".');
      if(src[i]===',')fail(i,'Deux virgules de suite.','Supprime la virgule en trop.');
      if(src[i]!=='"')fail(i,`Clé « ${word()||src[i]} » sans guillemets.`,'En JSON, chaque clé est une chaîne entre guillemets doubles : "nom".');
      const kp=i,k=str();ws();
      if(src[i]!==':')fail(i,`Il manque « : » après la clé "${k}".`,src[i]==='='?'On écrit "clé": valeur, jamais avec le signe =.':'Une paire s’écrit "clé": valeur.');
      i++;
      const val=value();
      if(seen.has(k))warns.push({line:at(src,kp)[0],msg:`La clé "${k}" apparaît deux fois dans le même objet : la plupart des parseurs gardent la dernière valeur et perdent la première, sans prévenir.`});
      seen.set(k,1);v.push([k,val]);ws();
      if(src[i]===','){i++;continue}
      if(src[i]==='}'){i++;return {t:'map',v,p:st}}
      if(src[i]===undefined)fail(st,'Objet jamais refermé.','Il manque une accolade } pour fermer l’objet ouvert ici.');
      if(src[i]===']')fail(i,'« ] » trouvé alors qu’un objet est ouvert.','Un objet ouvert par { se ferme par }.');
      fail(i,'Il manque une virgule avant cette clé.','Une virgule sépare deux paires clé-valeur.');
    }
  }
  function arr(){
    const st=i;i++;const v=[];ws();
    if(src[i]===']'){i++;return {t:'seq',v,p:st}}
    for(;;){
      ws();
      if(src[i]===undefined)fail(st,'Tableau jamais refermé.','Il manque un crochet ] pour fermer le tableau ouvert ici.');
      if(src[i]===']')fail(i,'Virgule en trop avant « ] ».','JSON interdit la virgule après la dernière valeur.');
      v.push(value());ws();
      if(src[i]===','){i++;continue}
      if(src[i]===']'){i++;return {t:'seq',v,p:st}}
      if(src[i]===undefined)fail(st,'Tableau jamais refermé.','Il manque un crochet ] pour fermer le tableau ouvert ici.');
      if(src[i]===':')fail(i,'« : » dans un tableau.','Un tableau contient des valeurs. Pour des paires clé-valeur, il faut un objet { }.');
      if(src[i]==='}')fail(i,'« } » trouvé alors qu’un tableau est ouvert.','Un tableau ouvert par [ se ferme par ].');
      fail(i,'Il manque une virgule entre deux valeurs.','Dans un tableau, les valeurs sont séparées par des virgules.');
    }
  }
  const root=value();ws();
  if(i<src.length)fail(i,'Du contenu suit la fin du document.','Un document JSON n’a qu’une seule valeur à la racine. Mets les valeurs dans un tableau [ ].');
  return {root,warns};
}

/* ================= YAML ================= */
const R={
  nul:/^(~|null|Null|NULL|)$/,
  boo:/^(true|True|TRUE|false|False|FALSE|yes|Yes|YES|no|No|NO|on|On|ON|off|Off|OFF)$/,
  bin:/^[-+]?0b[01_]+$/,oct:/^[-+]?0[0-7_]+$/,dec:/^[-+]?(0|[1-9][0-9_]*)$/,hex:/^[-+]?0x[0-9a-fA-F_]+$/,
  sex:/^[-+]?[1-9][0-9_]*(:[0-5]?[0-9])+$/,
  flo:/^[-+]?([0-9][0-9_]*)\.[0-9_]*([eE][-+]?[0-9]+)?$/,flo2:/^[-+]?[0-9][0-9_]*[eE][-+]?[0-9]+$/,flo3:/^[-+]?\.[0-9][0-9_]*([eE][-+]?[0-9]+)?$/,
  sexf:/^[-+]?[0-9][0-9_]*(:[0-5]?[0-9])+\.[0-9_]*$/,inf:/^[-+]?\.(inf|Inf|INF)$/,nan:/^\.(nan|NaN|NAN)$/,
  dat:/^\d{4}-\d\d-\d\d$/,
  tim:/^\d{4}-\d\d?-\d\d?([Tt]|[ \t]+)\d\d?:\d\d:\d\d(\.\d*)?([ \t]*(Z|[-+]\d\d?(:?\d\d)?))?$/
};
const sexa=s=>{const g=s[0]==='-'?-1:1;return g*s.replace(/^[-+]/,'').split(':').reduce((a,x)=>a*60+Number(x),0)};
function resolve(raw){
  const s=raw.replace(/_/g,'');const N=(t,v,note)=>({t,v,raw,note:note||''});
  if(R.nul.test(raw))return N('null',null,raw===''?'valeur absente':'');
  if(R.boo.test(raw))return N('bool',/^(t|y|on)/i.test(raw),/^[tf]/i.test(raw)?'':'booléen en YAML 1.1, chaîne en YAML 1.2');
  if(R.bin.test(raw)){const g=s[0]==='-'?-1:1;return N('int',g*parseInt(s.replace(/^[-+]?0b/,''),2),'binaire')}
  if(R.dec.test(raw))return N('int',Number(s));
  if(R.oct.test(raw)){const g=s[0]==='-'?-1:1;return N('int',g*parseInt(s.replace(/^[-+]/,''),8),'lu en octal à cause du 0 initial (YAML 1.1)')}
  if(R.hex.test(raw)){const g=s[0]==='-'?-1:1;return N('int',g*parseInt(s.replace(/^[-+]/,''),16),'hexadécimal')}
  if(R.sex.test(raw))return N('int',sexa(s),'base 60 en YAML 1.1 (heures:minutes:secondes)');
  if(R.sexf.test(raw))return N('float',sexa(s),'base 60 en YAML 1.1');
  if(R.flo.test(raw)||R.flo2.test(raw)||R.flo3.test(raw))return N('float',Number(s));
  if(R.inf.test(raw))return N('float',raw[0]==='-'?-Infinity:Infinity,'infini');
  if(R.nan.test(raw))return N('float',NaN,'pas un nombre');
  if(R.dat.test(raw))return N('date',raw);
  if(R.tim.test(raw))return N('date',raw,'date et heure');
  return N('str',raw);
}
/* position du « : » qui sépare clé et valeur dans une ligne de bloc, ou -1 */
function keyEnd(s){
  if(s[0]==='"'||s[0]==="'"){
    const q=s[0];let j=1;
    for(;j<s.length;j++){if(q==='"'&&s[j]==='\\'){j++;continue}if(s[j]===q){if(q==="'"&&s[j+1]==="'"){j++;continue}break}}
    const m=/^\s*:(?=\s|$)/.exec(s.slice(j+1));return m&&j<s.length?j+m[0].length:-1;
  }
  if(/^[\[{|>]/.test(s))return -1;
  for(let j=0;j<s.length;j++){if(s[j]==='#'&&j>0&&/\s/.test(s[j-1]))return -1;if(s[j]===':'&&(j+1===s.length||/\s/.test(s[j+1])))return j}
  return -1;
}
const stripC=s=>{const m=/(^|\s)#/.exec(s);return (m?s.slice(0,m.index):s).trimEnd()};
const blank=s=>/^\s*(#.*)?$/.test(s);

function parseYaml(src){
  src=src.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  const all=src.split('\n');const docs=[];let cur=null,explicit=false;const warns=[];let dirs=[];
  const open=()=>{cur={lines:[],tags:{}};docs.push(cur)};
  all.forEach((tx,k)=>{
    const n=k+1;
    if(/^---(\s|$)/.test(tx)){open();explicit=true;dirs.forEach(d=>cur.tags[d[0]]=d[1]);dirs=[];const r=tx.slice(3);if(!blank(r))cur.lines.push({n,s:'   '+r});return}
    if(/^\.\.\.(\s|$)/.test(tx)){cur=null;explicit=false;return}
    if(!cur&&/^%/.test(tx)){const m=/^%TAG\s+(\S+)\s+(\S+)/.exec(tx);if(m)dirs.push([m[1],m[2]]);return}
    if(!cur){if(blank(tx))return;open()}
    cur.lines.push({n,s:tx});
  });
  if(dirs.length)throw new Err(all.length,1,'Une directive % doit être suivie de « --- ».');
  if(!docs.length)docs.push({lines:[],tags:{}});
  return {docs:docs.map(d=>parseDoc(d.lines,warns)),warns};
}

function parseDoc(L,warns){
  let p=0;const anchors={};
  const ind=s=>/^ */.exec(s)[0].length;
  const fail=(l,c,m,h)=>{throw new Err(l?l.n:(L.length?L[L.length-1].n:1),c+1,m,h)};
  const skip=()=>{while(p<L.length&&blank(L[p].s))p++;if(p<L.length){const m=/^ *\t/.exec(L[p].s);if(m)fail(L[p],m[0].length-1,'Tabulation dans l’indentation.','YAML interdit les tabulations pour indenter : utilise uniquement des espaces.')}};
  const wrap=(node,pr)=>{
    let r=node;
    if(pr.tag)r=applyTag(node,pr.tag,pr.l);
    if(pr.anc){r=Object.assign({},r,{anc:pr.anc});anchors[pr.anc]=r}
    return r;
  };
  function applyTag(nd,tag,l){
    const raw=nd.raw!==undefined?nd.raw:nd.v;const T=/^!!(\w+)$/.exec(tag);const N=(t,v)=>({t,v,raw:String(raw),note:'type forcé par '+tag});
    if(!T)return Object.assign({},nd,{tag});
    switch(T[1]){
      case 'str':return N('str',raw===null?'':String(raw));
      case 'int':{const r=resolve(String(raw));if(r.t!=='int')fail(l,0,`« ${raw} » ne peut pas devenir un entier (!!int).`);return N('int',r.v)}
      case 'float':{const r=resolve(String(raw));if(r.t!=='int'&&r.t!=='float')fail(l,0,`« ${raw} » ne peut pas devenir un nombre (!!float).`);return N('float',r.v)}
      case 'bool':{const r=resolve(String(raw));if(r.t!=='bool')fail(l,0,`« ${raw} » ne peut pas devenir un booléen (!!bool).`);return N('bool',r.v)}
      case 'null':return N('null',null);
      default:return Object.assign({},nd,{tag});
    }
  }
  /* &ancre et !tag en début de contenu */
  function props(s,c,l){
    const o={l};let m;
    for(;;){
      m=/^\s*/.exec(s.slice(c));c+=m[0].length;
      if(s[c]==='&'){m=/^&([^\s,\[\]{}]+)/.exec(s.slice(c));if(!m)fail(l,c,'Ancre sans nom.','Une ancre s’écrit &nom.');o.anc=m[1];c+=m[0].length}
      else if(s[c]==='!'){m=/^!(<[^>]*>|[^\s,\[\]{}]*)/.exec(s.slice(c));o.tag=m[0];c+=m[0].length}
      else return [o,c];
      o.any=true;
    }
  }
  function alias(s,c,l){
    const m=/^\*([^\s,\[\]{}:]+)/.exec(s.slice(c));if(!m)fail(l,c,'Alias sans nom.','Un alias s’écrit *nom.');
    if(!anchors[m[1]])fail(l,c,`L’alias *${m[1]} ne correspond à aucune ancre.`,`Déclare d’abord l’ancre &${m[1]} plus haut dans le même document.`);
    return [Object.assign({},anchors[m[1]],{ali:m[1],anc:undefined}),c+m[0].length];
  }
  /* nœud de bloc dont l'indentation est > par */
  function node(par){
    skip();
    if(p>=L.length||ind(L[p].s)<=par)return resolve('');
    const l=L[p],i=ind(l.s),s=l.s;
    if(/^-(\s|$)/.test(s.slice(i)))return seq(i);
    if(/^\?(\s|$)/.test(s.slice(i)))fail(l,i,'Clé complexe « ? ».','Cet outil ne traite pas les clés complexes.');
    const [pr,c]=props(s,i,l);
    if(pr.any&&blank(s.slice(c))){p++;return wrap(node(par),pr)}
    if(keyEnd(s.slice(c))>=0&&!/^\*\S+\s*$/.test(s.slice(c)))return map(i);
    return wrap(inline(c,par,false),pr);
  }
  function after(i,what){
    skip();if(p>=L.length)return;
    const j=ind(L[p].s);
    if(j>i)fail(L[p],j,'Indentation incorrecte.',`Cette ligne est décalée de ${j} espace(s) alors que ${what} en a ${i}. Aligne les éléments d’un même niveau.`);
  }
  function seq(i){
    const v=[];
    for(;;){
      skip();if(p>=L.length||ind(L[p].s)!==i||!/^-(\s|$)/.test(L[p].s.slice(i)))break;
      const l=L[p];const tab=/^-\t/.test(l.s.slice(i));if(tab)l.s=l.s.slice(0,i+1)+' '+l.s.slice(i+2);
      l.s=l.s.slice(0,i)+' '+l.s.slice(i+1);
      if(blank(l.s))p++;
      v.push(node(i));after(i,'la liste');
    }
    return {t:'seq',v};
  }
  function keyOf(s,c,l,e){
    let [pr,k]=props(s,c,l);const t=s.slice(k,c+e).trim();let nd;
    if(t[0]==='*')nd=alias(t,0,l)[0];
    else if(t[0]==='"'||t[0]==="'")nd=quoted({b:t,map:()=>[l,k]},0)[0];
    else nd=resolve(t);
    if(pr.any)nd=wrap(nd,pr);
    return nd;
  }
  const keyText=k=>k.t==='map'||k.t==='seq'?'[clé complexe]':k.t==='str'?k.v:k.raw!==undefined&&k.raw!==''?k.raw:'null';
  function put(v,seen,kn,val,l){
    const k=keyText(kn);
    if(k==='<<'&&kn.t==='str'){
      const src=val.t==='seq'?val.v:[val];
      if(src.some(x=>x.t!=='map'))fail(l,0,'La fusion << attend un tableau associatif.','Écris <<: *ancre, où l’ancre désigne un tableau associatif.');
      v.push(['<<',val,kn]);return;
    }
    if(seen.has(k))warns.push({line:l.n,msg:`La clé « ${k} » apparaît deux fois au même niveau : selon le parseur, erreur ou perte de la première valeur.`});
    seen.add(k);v.push([k,val,kn]);
  }
  function map(i){
    const v=[],seen=new Set();
    for(;;){
      skip();if(p>=L.length||ind(L[p].s)!==i)break;
      const l=L[p],s=l.s;
      if(/^-(\s|$)/.test(s.slice(i)))fail(l,i,'Un tiret de liste au même niveau que des clés.','Un même niveau contient soit des éléments « - », soit des paires clé: valeur, pas les deux.');
      const e=keyEnd(s.slice(i));
      if(e<0){
        const m=/^([^\s:#"']+):(\S.*)$/.exec(s.slice(i));
        if(m)fail(l,i+m[1].length+1,'Il manque un espace après « : ».',`Écris « ${m[1]}: ${m[2]} ». Sans espace, YAML lit une seule chaîne.`);
        fail(l,i,'Une paire « clé: valeur » est attendue ici.','Il manque sans doute le « : » après la clé, ou l’indentation est incorrecte.');
      }
      const kn=keyOf(s,i,l,e);const c=i+e+1;
      const [pr,c2]=props(s,c,l);let val;
      if(blank(s.slice(c2))){
        p++;skip();
        if(p<L.length&&ind(L[p].s)===i&&/^-(\s|$)/.test(L[p].s.slice(i)))val=wrap(seq(i),pr);
        else val=wrap(node(i),pr);
      }else{
        if(/^-\s/.test(s.slice(c2)))fail(l,c2,'Une liste ne peut pas commencer sur la même ligne que la clé.','Va à la ligne après « : », puis écris un tiret par élément.');
        val=wrap(inline(c2,i,true),pr);
      }
      put(v,seen,kn,val,l);after(i,'la clé précédente');
    }
    return {t:'map',v};
  }
  /* texte joint à partir de la position courante : pour les guillemets et les collections en flux */
  function buffer(c){
    const parts=[];const starts=[];let o=0;
    for(let k=p;k<L.length;k++){const t=k===p?L[k].s.slice(c):L[k].s;starts.push([o,k,k===p?c:0]);parts.push(t);o+=t.length+1}
    return {b:parts.join('\n'),map:x=>{let r=starts[0];for(const q of starts){if(q[0]<=x)r=q;else break}return [L[r[1]],x-r[0]+r[2],r[1]]}};
  }
  const bf=(B,x,m,h)=>{const [l,c]=B.map(x);fail(l,c,m,h)};
  const fold=s=>s.replace(/[ \t]*\n[ \t]*((?:\n[ \t]*)*)/g,(m,e)=>{const n=(e.match(/\n/g)||[]).length;return n?'\n'.repeat(n):' '});
  function quoted(B,x){
    const b=B.b,q=b[x],st=x;x++;let o='',chunk='';
    const flush=()=>{o+=fold(chunk);chunk=''};
    for(;;){
      if(x>=b.length)bf(B,st,'Guillemet jamais refermé.',`Il manque un ${q} à la fin du texte.`);
      const c=b[x];
      if(c===q){if(q==="'"&&b[x+1]==="'"){chunk+="'";x+=2;continue}flush();return [{t:'str',v:o,raw:o,q},x+1]}
      if(q==='"'&&c==='\\'){
        const e=b[x+1];const M={0:'\0',a:'\x07',b:'\b',t:'\t','\t':'\t',n:'\n',v:'\v',f:'\f',r:'\r',e:'\x1b',' ':' ','"':'"','/':'/','\\':'\\',N:'\x85',_:'\xa0',L:'\u2028',P:'\u2029'};
        const len={x:2,u:4,U:8}[e];
        if(len){const h=b.slice(x+2,x+2+len);if(!new RegExp(`^[0-9a-fA-F]{${len}}$`).test(h))bf(B,x,`Échappement \\${e} incorrect.`,`Il faut ${len} chiffres hexadécimaux.`);flush();o+=String.fromCodePoint(parseInt(h,16));x+=2+len}
        else if(e==='\n'){flush();x+=2;while(b[x]===' '||b[x]==='\t')x++}
        else if(e!==undefined&&Object.prototype.hasOwnProperty.call(M,e)){flush();o+=M[e];x+=2}
        else bf(B,x,`Échappement \\${e||''} inconnu.`,'Entre guillemets doubles, la barre oblique inverse échappe. Pour un texte littéral, utilise des guillemets simples.');
        continue;
      }
      chunk+=c;x++;
    }
  }
  function flow(B,x){
    const b=B.b;
    const sp=()=>{for(;;){while(x<b.length&&/\s/.test(b[x]))x++;if(b[x]==='#'&&(x===0||/\s/.test(b[x-1]))){while(x<b.length&&b[x]!=='\n')x++;continue}return}};
    const plain=()=>{const st=x;while(x<b.length){const c=b[x];if(',[]{}'.includes(c))break;if(c===':'&&(x+1>=b.length||/[\s,\[\]{}]/.test(b[x+1])))break;if(c==='#'&&/\s/.test(b[x-1]||' '))break;x++}return resolve(fold(b.slice(st,x).trim()))};
    function val(){
      sp();const pr={l:B.map(x)[0]};
      for(;;){sp();let m;if(b[x]==='&'){m=/^&([^\s,\[\]{}]+)/.exec(b.slice(x));if(!m)bf(B,x,'Ancre sans nom.');pr.anc=m[1];x+=m[0].length}else if(b[x]==='!'){m=/^!(<[^>]*>|[^\s,\[\]{}]*)/.exec(b.slice(x));pr.tag=m[0];x+=m[0].length}else break}
      let r;const c=b[x];
      if(c==='['||c==='{')r=coll();
      else if(c==='"'||c==="'")[r,x]=quoted(B,x);
      else if(c==='*'){const [l,k]=B.map(x);const y=alias(l.s,k,l);r=y[0];x+=y[1]-k}
      else r=plain();
      return wrap(r,pr);
    }
    function coll(){
      const st=x,o=b[x],end=o==='['?']':'}';x++;const v=[],seen=new Set();
      for(;;){
        sp();
        if(x>=b.length)bf(B,st,`« ${o} » jamais refermé.`,`Il manque « ${end} ».`);
        if(b[x]===end){x++;return {t:o==='['?'seq':'map',v}}
        if(b[x]===','){bf(B,x,'Virgule en trop.','Deux virgules se suivent, ou la collection commence par une virgule.')}
        if(b[x]===']'||b[x]==='}')bf(B,x,`« ${b[x]} » trouvé alors que « ${end} » est attendu.`,'Les crochets et les accolades doivent se fermer dans le bon ordre.');
        const kp=x,k=val();sp();
        if(b[x]===':'){
          x++;sp();const w=b[x]===','||b[x]===end?resolve(''):val();
          if(o==='{')put(v,seen,k,w,B.map(kp)[0]);else v.push({t:'map',v:[[keyText(k),w,k]]});
        }else if(o==='{')put(v,seen,k,resolve(''),B.map(kp)[0]);
        else v.push(k);
        sp();
        if(b[x]===','){x++;continue}
        if(b[x]===end||x>=b.length||b[x]===']'||b[x]==='}')continue;
        bf(B,x,'Il manque une virgule.','Dans la notation en flux, les éléments sont séparés par des virgules.');
      }
    }
    const r=coll();return [r,x];
  }
  function closeLine(B,x,what){
    const [l,c,k]=B.map(x);const rest=l.s.slice(c);
    if(!/^\s*$|^\s+#/.test(rest)){
      if(/^\s*:(\s|$)/.test(rest))fail(l,c,'Clé écrite sur plusieurs lignes ou collection utilisée comme clé.');
      fail(l,c,`Du texte suit ${what}.`,'Mets tout le texte entre les mêmes guillemets, ou va à la ligne.');
    }
    p=k+1;
  }
  function blockScalar(c,par){
    const l=L[p],m=/^([|>])([-+]?)([1-9]?)([-+]?)\s*(#.*)?$/.exec(l.s.slice(c));
    if(!m)fail(l,c,'En-tête de bloc de texte incorrect.','Après | ou > , va directement à la ligne.');
    const lit=m[1]==='|',chomp=m[2]||m[4];p++;
    const base=Math.max(par,-1);let bi=m[3]?Math.max(base,0)+Number(m[3]):0;const rows=[];
    if(!bi){for(let k=p;k<L.length;k++){if(/^ *$/.test(L[k].s))continue;bi=ind(L[k].s);break}if(bi<=base)bi=base+1}
    while(p<L.length){const s=L[p].s;if(/^ *$/.test(s)&&s.length<=bi){rows.push('');p++;continue}if(ind(s)<bi)break;rows.push(s.slice(bi));p++}
    let tail=0;while(rows.length&&rows[rows.length-1]===''){rows.pop();tail++}
    let o='';
    if(lit)o=rows.join('\n');
    else{
      let k=0;
      while(k<rows.length&&rows[k]===''){o+='\n';k++}
      for(;k<rows.length;k++){
        o+=rows[k];if(k===rows.length-1)break;
        let e=0,j=k+1;while(rows[j]===''){e++;j++}
        const more=/^[ \t]/.test(rows[k])||/^[ \t]/.test(rows[j]);
        o+=more?'\n'.repeat(e+1):e?'\n'.repeat(e):' ';k=j-1;
      }
    }
    if(chomp==='+')o+=(rows.length?'\n':'')+'\n'.repeat(tail);else if(chomp!=='-'&&rows.length)o+='\n';
    return {t:'str',v:o,raw:o,note:lit?'bloc | : retours à la ligne gardés':'bloc > : lignes repliées en une seule'};
  }
  /* valeur écrite sur la ligne courante à partir de la colonne c */
  function inline(c,par,inMap){
    const l=L[p],s=l.s,ch=s[c];
    if(ch==='|'||ch==='>')return blockScalar(c,par);
    if(ch==='*'){const [r,x]=alias(s,c,l);if(!/^\s*$|^\s+#/.test(s.slice(x)))fail(l,x,'Du texte suit l’alias.','Un alias remplace toute la valeur.');p++;return r}
    if(ch==='"'||ch==="'"){const B=buffer(c);const [r,x]=quoted(B,0);closeLine(B,x,'le guillemet fermant');return r}
    if(ch==='['||ch==='{'){const B=buffer(c);const [r,x]=flow(B,0);closeLine(B,x,'la collection');return r}
    if(ch==='@'||ch==='`'||ch==='%')fail(l,c,`Un texte ne peut pas commencer par « ${ch} ».`,'Ce caractère est réservé : mets la valeur entre guillemets.');
    if(ch===','||ch===']'||ch==='}')fail(l,c,`« ${ch} » inattendu.`,'Mets la valeur entre guillemets.');
    const chk=(t,ll,off)=>{const m=/:(\s|$)/.exec(t);if(m)fail(ll,off+m.index,'Un second « : » suivi d’un espace dans la valeur.',off===c&&ll===l?'Mets la valeur entre guillemets : titre: "JSON : le guide".':'Cette ligne est trop décalée : aligne cette clé avec la clé précédente.')};
    let t=stripC(s.slice(c));chk(t,l,c);const had=t.length<s.slice(c).trimEnd().length;
    p++;let out=t,nl=0;
    while(!had&&p<L.length){
      const r=L[p].s;if(/^\s*$/.test(r)){nl++;p++;continue}
      const j=ind(r);if(j<=par||/^\s*#/.test(r))break;
      if(/^ *\t/.test(r)&&j<=par)break;
      let u=r.trim();const cut=stripC(u);chk(cut,L[p],r.length-r.trimStart().length);
      out+=(nl?'\n'.repeat(nl):' ')+cut;nl=0;p++;if(cut.length<u.length)break;
    }
    return resolve(out);
  }
  skip();
  if(p>=L.length)return resolve('');
  const r=node(-1);skip();
  if(p<L.length){
    const l=L[p],i=ind(l.s);
    if(r.t==='seq'&&keyEnd(l.s.slice(i))>=0)fail(l,i,'Une clé au même niveau que des tirets de liste.','Un même niveau contient soit des éléments « - », soit des paires clé: valeur, pas les deux.');
    if(r.t==='map'||r.t==='seq')fail(l,i,'Indentation incorrecte.','Cette ligne ne s’aligne avec aucun niveau au-dessus. Vérifie le nombre d’espaces.');
    fail(l,i,'Contenu inattendu après la fin du document.','Pour plusieurs documents dans un fichier, sépare-les par « --- ».');
  }
  return r;
}

/* ================= conversions ================= */
/* développe les fusions << d'un tableau associatif */
function pairs(nd){
  if(!nd.v.some(x=>x[0]==='<<'&&x[2]))return nd.v;
  const own=nd.v.filter(x=>!(x[0]==='<<'&&x[2])),have=new Set(own.map(x=>x[0])),add=[];
  nd.v.filter(x=>x[0]==='<<'&&x[2]).forEach(x=>(x[1].t==='seq'?x[1].v:[x[1]]).forEach(m=>pairs(m).forEach(q=>{if(!have.has(q[0])){have.add(q[0]);add.push(q)}})));
  return [...add,...own];
}
function toJson(nd,lvl){
  lvl=lvl||0;const a='  '.repeat(lvl+1),z='  '.repeat(lvl);
  if(nd.t==='map'){const q=pairs(nd);return q.length?'{\n'+q.map(x=>a+JSON.stringify(x[0])+': '+toJson(x[1],lvl+1)).join(',\n')+'\n'+z+'}':'{}'}
  if(nd.t==='seq')return nd.v.length?'[\n'+nd.v.map(x=>a+toJson(x,lvl+1)).join(',\n')+'\n'+z+']':'[]';
  if(nd.t==='float'&&Number.isFinite(nd.v)&&Number.isInteger(nd.v))return Math.abs(nd.v)<1e15?nd.v.toFixed(1):String(nd.v);
  return JSON.stringify(nd.v);
}
/* une chaîne a-t-elle besoin de guillemets en YAML ? */
function yScalar(s){
  if(/[\n\t\x00-\x1f\x7f-\x9f\u2028\u2029]/.test(s))return JSON.stringify(s).replace(/[\x7f-\x9f\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
  if(s===''||s==='='||s==='<<'||resolve(s).t!=='str'||/^[\s\-?:,\[\]{}#&*!|>'"%@`]/.test(s)&&!/^-[^\s-]/.test(s)||/:(\s|$)|\s#|\s$/.test(s)||/^(---|\.\.\.)/.test(s))return '"'+s.replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'"';
  return s;
}
function toYaml(nd,lvl){
  lvl=lvl||0;const z='  '.repeat(lvl);
  if(nd.t==='map'){
    const q=pairs(nd);if(!q.length)return z+'{}';
    return q.map(x=>{const k=z+yScalar(x[0])+':',v=x[1];const full=(v.t==='map'?pairs(v):v.v);return (v.t==='map'||v.t==='seq')&&full.length?k+'\n'+toYaml(v,lvl+1):k+' '+toYaml(v,0)}).join('\n');
  }
  if(nd.t==='seq'){
    if(!nd.v.length)return z+'[]';
    return nd.v.map(x=>{const full=(x.t==='map'||x.t==='seq')&&x.v.length;return full?z+'- '+toYaml(x,lvl+1).slice((lvl+1)*2):z+'- '+toYaml(x,0)}).join('\n');
  }
  if(nd.t==='str')return yScalar(nd.v);
  if(nd.t==='null')return 'null';
  if(nd.t==='float'&&Number.isInteger(nd.v)&&Math.abs(nd.v)<1e15)return nd.v.toFixed(1);
  if(nd.t==='float'&&!Number.isFinite(nd.v))return Number.isNaN(nd.v)?'.nan':nd.v<0?'-.inf':'.inf';
  return String(nd.v);
}
function stats(nd){
  const s={obj:0,arr:0,pairs:0,atom:0,depth:0};
  (function w(n,d){s.depth=Math.max(s.depth,d);if(n.t==='map'){s.obj++;pairs(n).forEach(x=>{s.pairs++;w(x[1],d+1)})}else if(n.t==='seq'){s.arr++;n.v.forEach(x=>w(x,d+1))}else s.atom++})(nd,1);
  return s;
}
return {parseJson,parseYaml,toJson,toYaml,pairs,stats,Err};
})();
if(typeof module!=='undefined')module.exports=FMT;
