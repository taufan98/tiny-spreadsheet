import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const Q={e:'#DIV/0!'},W={e:'#VALUE!'},R={e:'#REF!'},Y={e:'#NAME?'},J={e:'#N/A'},U={e:'#NUM!'},Z={e:'#CIRC!'},fl=Math.floor;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
const ts=[];let m,i=0;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const e=p=>{
let a,t=ts[i++];
if('+-'.includes(t[5]))a=['n',t[5],e(6)];
else if(t[5]==='('){a=e(0);i++;}
else if(t[1])a=['l',+t[1]];
else if(t[2])a=['l',t[2].slice(1,-1).replaceAll('""','"')];
else if(t[3]){const s=t[3].replaceAll('$','').split(':').map(at),x=s[0],y=s[1]||x;a=['g',{c1:Math.min(x[0],y[0]),r1:Math.min(x[1],y[1]),c2:Math.max(x[0],y[0]),r2:Math.max(x[1],y[1])},!s[1]];}
else if(t[4]){const w=t[4].toUpperCase();if(ts[i]?.[5]==='('){i++;const g=[];if(ts[i]?.[5]!==')'){g.push(e(0));while(ts[i]?.[5]===','){i++;g.push(e(0));}}i++;a=['f',w,g];}else a=w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['l',Y];}
while(ts[i]?.[5]==='%'){i++;a=['p',a];}
while(P[ts[i]?.[5]]>=p){const o=ts[i++][5];a=['b',o,a,e(P[o]+1)];}
return a;
};
return e(0);
}
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function w(text){
const cells={},fs=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
if(s[0]==='='){x.ast=parse(s.slice(1));fs.push(x);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells[r*32+c]=x;
}
const nm=(n,q)=>{if(n[0]==='g')q.push(n[1]);else if(n[0]==='b')nm(n[2],q),nm(n[3],q);else if(n[0]==='n'||n[0]==='p')nm(n[2]||n[1],q);else if(n[0]==='f')for(const a of n[2])nm(a,q);};
for(const f of fs){const q=[],o=new Set();nm(f.ast,q);for(const t of q)for(const g of fs)if(g.c>=t.c1&&g.c<=t.c2&&g.r>=t.r1&&g.r<=t.r2)o.add(g);f.dp=o;}
for(const f of fs){const s=new Set(),t=[...f.dp];while(t.length){const g=t.pop();if(g===f){f.ci=1;break;}if(s.has(g))continue;s.add(g);for(const h of g.dp)t.push(h);}}
const N=v=>typeof v==='number'?v:v===null?0:v?.e?v:typeof v==='boolean'?+v:(m=>m?(m[2]?+m[1]/100:+m[1]):W)(NT.exec(v)),
S=v=>typeof v==='string'?v:v===null?'':v?.e?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15),
B=v=>typeof v==='boolean'?v:v?.e?v:v===null?false:typeof v==='number'?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:W)(v.toUpperCase()),
rk=v=>typeof v==='number'?0:typeof v==='string'?1:2,
ord=(a,b)=>{a=a===null?(typeof b==='number'?0:typeof b==='string'?'':false):a;b=b===null?(typeof a==='number'?0:typeof a==='string'?'':false):b;const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1)return(a=a.toLowerCase(),b=b.toLowerCase(),a<b?-1:a>b?1:0);return a<b?-1:a>b?1:0;},
st=(a,b)=>a!==null&&b!==null&&!a?.e&&!b?.e&&rk(a)===rk(b),
fin=x=>isFinite(x)?x:U,
get=(c,r)=>{const x=cells[r*32+c];if(!x)return null;if(x.ci)return Z;if(!x.ast)return x.v;x.v??=ev(x.ast)??0;return x.v;},
rect=n=>n[0]==='g'?n[1]:null,
all=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(get(c,r));return o;},
H=n=>{const v=N(ev(n));return v?.e?v:Math.trunc(v);},
nums=a=>{const o=[];for(const n of a){const q=rect(n);if(q)for(const v of all(q)){if(v?.e)return v;if(typeof v==='number')o.push(v);}else{const v=N(ev(n));if(v?.e)return v;o.push(v);}}return o;},
look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(!st(x,v))continue;const o=ord(x,v);if(!t){if(!o)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;},
pick=(q,r,c)=>get(q.c1+c-1,q.r1+r-1),
ex=(a,h)=>{const x=nums(a);if(x?.e)return x;let m=x.length?x[0]:0;for(const y of x)if(h?y>m:y<m)m=y;return m;},
part=(a,k)=>{if(a.length!==1)return W;let n=N(ev(a[0]));if(n?.e)return n;n=fl(n);if(n<61||n>2958465)return U;const s=new Date((n-25569)*864e5).toISOString();return[+s.slice(0,4),+s.slice(5,7),+s.slice(8,10)][k];},
side=(a,left)=>{if(a.length<1||a.length>2)return W;const t=S(ev(a[0]));if(t?.e)return t;const n=a.length===2?H(a[1]):1;if(n?.e)return n;if(n<0)return W;return left?t.slice(0,n):n===0?'':t.slice(-n);},
F={SUM:a=>{const x=nums(a);return x?.e?x:fin(x.reduce((s,y)=>s+y,0));},AVERAGE:a=>{const x=nums(a);if(x?.e)return x;return x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):Q;},MIN:a=>ex(a,0),MAX:a=>ex(a,1),COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))if(typeof v==='number')n++;continue;}const v=ev(x);if(typeof v==='number')n++;else if(typeof v==='boolean'||(typeof v==='string'&&!N(v)?.e))n++;}return n;},IF:a=>{if(a.length<2||a.length>3)return W;const c=B(ev(a[0]));if(c?.e)return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},VLOOKUP:a=>{if(a.length<3||a.length>4)return W;const v=ev(a[0]);if(v?.e)return v;if(v===null)return J;const q=rect(a[1]);if(!q)return W;const col=H(a[2]);if(col?.e)return col;const ap=a.length===4?B(ev(a[3])):true;if(ap?.e)return ap;if(col<1)return W;if(col>q.c2-q.c1+1)return R;const k=look(v,all({...q,c2:q.c1}),ap?1:0);return k<0?J:pick(q,k+1,col);},INDEX:a=>{if(a.length<2||a.length>3)return W;const q=rect(a[0]);if(!q)return W;let row=H(a[1]);if(row?.e)return row;let col=1;if(a.length===3){col=H(a[2]);if(col?.e)return col;}else if(q.r1===q.r2&&q.c2>q.c1){col=row;row=1;}if(row<1||col<1)return W;if(row>q.r2-q.r1+1||col>q.c2-q.c1+1)return R;return pick(q,row,col);},MATCH:a=>{if(a.length<2||a.length>3)return W;const v=ev(a[0]);if(v?.e)return v;if(v===null)return J;const q=rect(a[1]);if(!q)return W;let t=1;if(a.length===3){t=H(a[2]);if(t?.e)return t;t=Math.sign(t);}if(q.r1!==q.r2&&q.c1!==q.c2)return J;const k=look(v,all(q),t);return k<0?J:k+1;},CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)]){const t=S(v);if(t?.e)return t;s+=t;}}return s;},LEFT:a=>side(a,true),RIGHT:a=>side(a,false),LEN:a=>{if(a.length!==1)return W;const t=S(ev(a[0]));return t?.e?t:t.length;},DATE:a=>{if(a.length!==3)return W;const p=[];for(const x of a){const v=H(x);if(v?.e)return v;p.push(v);}const[y,m,d]=p;if(y<1900||y>9999)return U;const mo=y*12+(m-1),yy=fl(mo/12),t=new Date(0);t.setUTCFullYear(yy,mo-yy*12,1);const s=t/864e5+25569+d-1;return s<61||s>2958465?U:s;},YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)},
bin=(op,a,b)=>{if(op==='&'){const s=S(a),t=S(b);return s?.e?s:t?.e?t:s+t;}if('<=>'.includes(op[0])){if(a?.e)return a;if(b?.e)return b;const o=ord(a,b);return o<0?op.includes('<'):o>0?op.includes('>'):op.includes('=');}const x=N(a);if(x?.e)return x;const y=N(b);if(y?.e)return y;if(op==='/')return y?fin(x/y):Q;if(op==='^'&&!x&&y<=0)return y?Q:U;return fin(op=='+'?x+y:op==='-'?x-y:op==='*'?x*y:x**y);},
ev=n=>{const[k,a,b,c]=n;if(k==='l')return a;if(k==='g')return b?get(a.c1,a.r1):W;if(k==='n'){const x=N(ev(b));return a==='+'?ev(b):x?.e?x:x===0?0:-x;}if(k==='p'){const x=N(ev(a));return x?.e?x:x/100;}if(k==='f')return Object.hasOwn(F,a)?F[a](b):Y;return bin(a,ev(b),ev(c));},
fmt=v=>v?.e??(typeof v==='string'?JSON.stringify(v):v===true?'TRUE':v===false?'FALSE':v===null?'0':''+v);
return fs.map(f=>f.ref+'\t'+fmt(get(f.c,f.r))+'\n').join('');
}
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',w(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
