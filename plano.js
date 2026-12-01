/* Plano de práticas e traçado das peças — ITC × IDOMED (síntese final).
   Motor puro, sem tela: usado pela agenda e testável fora dela. */
(function(g){
'use strict';

const CICLOS={BAS:'Básico',CLI:'Clínico',INT:'Internato'};
/* ciclo 'ALL' = prática aberta a qualquer ciclo (demonstrações gerais e anatomia) */
const ETAPAS={1:'Ultrassom',2:'Não invasivos',3:'Membros invasivos',4:'Punções cavitárias',5:'Intubação e acessos',6:'Pericardiocentese',7:'Cirúrgico',9:'Anatomia'};

/* Semestres do ano letivo: o 1º usa o lado direito das peças; o 2º, o lado esquerdo.
   Dentro de cada semestre o traçado segue as duas fases da síntese (A, depois B), do menos para o mais invasivo. */
const SEMESTRES=[{id:1,nome:'1º semestre',lado:'R',fases:['w1','w2']},{id:2,nome:'2º semestre',lado:'L',fases:['w3','w4']}];
const semestreDe=data=>{const y=+data.slice(0,4),m=+data.slice(5,7),sem=m<=6?1:2;return{ano:y,sem,chave:y+'-'+sem}};

/* Cada "passo" é uma aula do traçado (um chip da síntese B).
   meta = desgaste do protocolo; terr = território nos torsos (m = linha média, l = lado); rank = etapa de invasividade */
const PASSOS={
 inaug:{nome:'Toracocentese e colecistectomia por videolaparoscopia',curto:'Tóraco + colecistectomia VLP',ciclo:'ALL',fmt:'D',meta:8,terr:'l',rank:4},
 usA:{nome:'Anestesia guiada por ultrassom',curto:'US anestesia',ciclo:'CLI',fmt:'H',meta:4,terr:'l',rank:1},
 fastC:{nome:'Ultrassonografia FAST',curto:'FAST Clín',ciclo:'CLI',fmt:'D',meta:4,terr:'m',rank:1},
 fastI:{nome:'Ultrassonografia FAST',curto:'FAST Int',ciclo:'INT',fmt:'D',meta:4,terr:'m',rank:1},
 sngB:{nome:'Sonda nasogástrica',curto:'SOP SNG',ciclo:'BAS',fmt:'D',meta:4,terr:'m',rank:2},
 sngC:{nome:'Sonda nasogástrica',curto:'SNG Clín',ciclo:'CLI',fmt:'H',meta:4,terr:'m',rank:2},
 sngI:{nome:'Sonda nasogástrica',curto:'SNG Int',ciclo:'INT',fmt:'H',meta:4,terr:'m',rank:2},
 catB:{nome:'Cateterismo vesical de demora',curto:'SOP cateterismo',ciclo:'BAS',fmt:'D',meta:4,terr:'m',rank:2},
 catC:{nome:'Cateterismo vesical de demora + toque retal',curto:'Cat. + toque Clín',ciclo:'CLI',fmt:'H',meta:8,terr:'m',rank:2},
 uroB:{nome:'Avaliação urogenital e cateterismo intermitente',curto:'SOP uro',ciclo:'BAS',fmt:'D',meta:4,terr:'m',rank:2},
 uroC:{nome:'Avaliação urogenital e cateterismo intermitente',curto:'Uro Clín',ciclo:'CLI',fmt:'H',meta:4,terr:'m',rank:2},
 uroI:{nome:'Avaliação urogenital e cateterismo intermitente',curto:'Uro Int',ciclo:'INT',fmt:'H',meta:4,terr:'m',rank:2},
 pvB:{nome:'Punção venosa periférica',curto:'Periférica Bás',ciclo:'BAS',fmt:'D',meta:4,terr:'l',rank:2,reveza:true},
 pvC:{nome:'Punção venosa periférica',curto:'Periférica Clín',ciclo:'CLI',fmt:'H',meta:4,terr:'l',rank:2},
 artJ:{nome:'Infiltração e artrocentese (joelho)',curto:'Artrocentese joelho',ciclo:'CLI',fmt:'H',meta:12,terr:'l',rank:3},
 artT:{nome:'Infiltração e artrocentese (tornozelo)',curto:'Artrocentese tornozelo',ciclo:'CLI',fmt:'H',meta:12,terr:'l',rank:3},
 dvD:{nome:'Dissecção venosa periférica (distal)',curto:'Dissec. venosa distal',ciclo:'INT',fmt:'H',meta:8,terr:'l',rank:3},
 dvP:{nome:'Dissecção venosa periférica (proximal)',curto:'Dissec. venosa proximal',ciclo:'INT',fmt:'H',meta:8,terr:'l',rank:3},
 ptB:{nome:'Paracentese e toracocentese',curto:'Dissecação punções',ciclo:'BAS',fmt:'D',meta:8,terr:'l',rank:4},
 ptC:{nome:'Paracentese e toracocentese',curto:'CC punções',ciclo:'CLI',fmt:'D',meta:8,terr:'l',rank:4},
 ptI:{nome:'Paracentese e toracocentese',curto:'Para + tóraco Int',ciclo:'INT',fmt:'H',meta:8,terr:'l',rank:4},
 iotB:{nome:'Intubação orotraqueal',curto:'Bases IOT',ciclo:'BAS',fmt:'D',meta:4,terr:'l',rank:5},
 iotC:{nome:'Intubação orotraqueal',curto:'IOT Clín',ciclo:'CLI',fmt:'H',meta:4,terr:'l',rank:5},
 iotI:{nome:'Intubação orotraqueal',curto:'IOT Int',ciclo:'INT',fmt:'H',meta:4,terr:'l',rank:5},
 avcB:{nome:'Acesso venoso central e punção venosa central',curto:'Bases AVC + PVC',ciclo:'BAS',fmt:'D',meta:8,terr:'l',rank:5},
 avcC:{nome:'Acesso venoso central',curto:'AVC Clín',ciclo:'CLI',fmt:'H',meta:8,terr:'l',rank:5},
 avcI:{nome:'Acesso venoso central e punção venosa central',curto:'AVC + PVC Int',ciclo:'INT',fmt:'H',meta:8,terr:'l',rank:5},
 tiM:{nome:'Prática de terapia intensiva',curto:'Terapia intensiva',ciclo:'ALL',fmt:'D',meta:8,terr:'l',rank:5},
 perM:{nome:'Pericardiocentese',curto:'Pericárdio demonstração',ciclo:'ALL',fmt:'D',meta:4,terr:'l',rank:6},
 perI:{nome:'Pericardiocentese',curto:'Pericárdio Int',ciclo:'INT',fmt:'H',meta:8,terr:'l',rank:6},
 traq:{nome:'Traqueostomia e cricotireoidostomia',curto:'Traqueo + crico',ciclo:'ALL',fmt:'D',meta:4,terr:'m',rank:7},
 anMem:{nome:'Anatomia: dissecção dos membros',curto:'Anatomia: membros',ciclo:'ALL',fmt:'D',meta:0,terr:'m',rank:9,anat:true},
 anCab:{nome:'Anatomia: dissecção de cabeça e pescoço',curto:'Anatomia: cabeça e pescoço',ciclo:'ALL',fmt:'D',meta:0,terr:'m',rank:9,anat:true},
 anTor:{nome:'Anatomia: dissecção do tórax',curto:'Anatomia: tórax dir.',ciclo:'ALL',fmt:'D',meta:0,terr:'m',rank:9,anat:true},
 anAbd:{nome:'Anatomia: dissecção de abdome, pelve e mediastino',curto:'Anatomia: abdome, pelve, mediastino',ciclo:'ALL',fmt:'D',meta:0,terr:'m',rank:9,anat:true}
};

/* Bancadas hands-on: as mesmas aulas para T1 a T4 (todas as peças ao mesmo tempo), por semestre e fase */
const BANC_A=[['usA',1],['sngC',2],['sngI',3],['catC',4]],BANC_B=[['ptI',1],['iotC',2],['avcC',3],['iotI',4],['avcI',5]];
const BANC={1:{A:BANC_A.map(x=>[...x]),B:BANC_B.map(x=>[...x])},2:{A:BANC_A.map(x=>[...x]),B:BANC_B.map(x=>[...x])}};

/* Papéis das peças no plano e o traçado próprio de cada um em cada janela ([passo, posição]) */
const PAPEIS={
 T1:{nome:'T1',desc:'Torso 1 (masculino)',tipo:'torso',sexo:'Masculino',banc:true,unico:true,
  w1:[['uroB',1],['uroC',2],['uroI',3],['inaug',4]],w2:[],w3:[['uroC',1],['uroI',2]],w4:[]},
 T2:{nome:'T2',desc:'Torso 2 (masculino)',tipo:'torso',sexo:'Masculino',banc:true,unico:true,
  w1:[['fastC',1],['uroC',2],['uroI',3]],w2:[['tiM',1]],w3:[['uroB',1],['uroC',2],['uroI',3]],w4:[]},
 T3:{nome:'T3',desc:'Torso 3 (feminino)',tipo:'torso',sexo:'Feminino',banc:true,unico:true,
  w1:[['sngB',1],['catB',2]],w2:[['ptB',1],['iotB',2],['avcB',3]],w3:[['sngB',1]],w4:[]},
 T4:{nome:'T4',desc:'Torso 4 (feminino)',tipo:'torso',sexo:'Feminino',banc:true,unico:true,
  w1:[['fastI',1]],w2:[['ptC',1],['perM',2],['perI',3]],w3:[['catB',1]],w4:[['traq',1]]},
 CORPO:{nome:'Corpo',desc:'Corpo completo (hemicorpo dissecado)',tipo:'torso',banc:false,unico:true,
  w1:[['anMem',1]],w2:[['anCab',1]],w3:[['fastC',1],['fastI',2],['anTor',3]],w4:[['ptB',1],['ptC',1],['iotB',2],['avcB',3],['tiM',4],['perM',5],['perI',6],['anAbd',7]]},
 MS:{nome:'MMSS',desc:'Membro superior',tipo:'membro',banc:false,unico:false,
  w1:[['usA',1],['pvB',2],['pvC',2],['dvD',3]],w2:[],w3:[['usA',1],['pvB',2],['pvC',2],['dvP',3]],w4:[]},
 MI:{nome:'MMII',desc:'Membro inferior',tipo:'membro',banc:false,unico:false,
  w1:[['usA',1],['pvB',2],['pvC',2],['artJ',3],['dvD',4]],w2:[],w3:[['usA',1],['pvB',2],['pvC',2],['artT',3],['dvP',4]],w4:[]},
 CAB:{nome:'Cabeça',desc:'Cabeça avulsa',tipo:'cabeca',banc:false,unico:false,
  w1:[['anCab',1]],w2:[['iotB',1],['iotC',1],['iotI',1]],w3:[['anCab',1]],w4:[['iotB',1],['iotC',1],['iotI',1]]},
 RES:{nome:'Reserva',desc:'Reserva (fora do traçado)',tipo:'outro',banc:false,unico:false,w1:[],w2:[],w3:[],w4:[]},
 FORA:{nome:'Fora do plano',desc:'Não usada no plano',tipo:'outro',banc:false,unico:false,w1:[],w2:[],w3:[],w4:[]}
};
const ORDEM_PAPEIS=['T1','T2','T3','T4','CORPO','MS','MI','CAB','RES','FORA'];
/* papéis que podem receber práticas no traçado ('BANC' = bancada, T1 a T4 juntos) */
const LANES=['BANC','T1','T2','T3','T4','CORPO','MS','MI','CAB'];
const FASE={1:{A:'w1',B:'w2'},2:{A:'w3',B:'w4'}};
for(const k of Object.keys(PASSOS)){PASSOS[k].ativo=true}

/* ---------- Catálogo de práticas (editável pela coordenação) ----------
   Linha do catálogo: {id,nome,curto,ciclo,fmt,meta,terr,rank,reveza,ativo,ordem,tracado:[{p,sem,fase,pos}]} */
function catalogoAtual(){
 const keys=Object.keys(PASSOS),out=[];
 keys.forEach((k,i)=>{const P=PASSOS[k],tr=P._tr?P._tr.map(t=>({...t})):[];
  if(!P._tr)for(const sem of [1,2])for(const fase of ['A','B']){
   for(const[s,pos]of BANC[sem][fase])if(s===k)tr.push({p:'BANC',sem,fase,pos});
   for(const pa of LANES.slice(1))for(const[s,pos]of PAPEIS[pa][FASE[sem][fase]])if(s===k)tr.push({p:pa,sem,fase,pos})}
  out.push({id:k,nome:P.nome,curto:P.curto||P.nome,ciclo:P.ciclo,fmt:P.fmt,meta:P.meta,terr:P.terr,rank:P.rank,reveza:!!P.reveza,ativo:P.ativo!==false,ordem:P.ordem??i+1,tracado:tr})});
 return out;
}
/* práticas que vinham juntas viram práticas separadas (o desgaste é dividido entre elas;
   as duas juntas somam o desgaste original). Mesmo lugar no traçado. */
const DIVISOES={
 inaug:[['inaugT','Toracocentese','Toracocentese demo'],['inaugC','Colecistectomia por videolaparoscopia','Colecistectomia VLP']],
 catC:[['catCv','Cateterismo vesical de demora','Cateterismo Clín'],['catCt','Toque retal','Toque retal Clín']],
 uroB:[['uroBa','Avaliação urogenital','SOP aval. urogenital'],['uroBc','Cateterismo intermitente','SOP cat. intermitente']],
 uroC:[['uroCa','Avaliação urogenital','Aval. urogenital Clín'],['uroCc','Cateterismo intermitente','Cat. intermitente Clín']],
 uroI:[['uroIa','Avaliação urogenital','Aval. urogenital Int'],['uroIc','Cateterismo intermitente','Cat. intermitente Int']],
 artJ:[['artJi','Infiltração (joelho)','Infiltração joelho'],['artJa','Artrocentese (joelho)','Artrocentese joelho']],
 artT:[['artTi','Infiltração (tornozelo)','Infiltração tornozelo'],['artTa','Artrocentese (tornozelo)','Artrocentese tornozelo']],
 ptB:[['ptBp','Paracentese','Paracentese Bás'],['ptBt','Toracocentese','Toracocentese Bás']],
 ptC:[['ptCp','Paracentese','Paracentese Clín'],['ptCt','Toracocentese','Toracocentese Clín']],
 ptI:[['ptIp','Paracentese','Paracentese Int'],['ptIt','Toracocentese','Toracocentese Int']],
 avcB:[['avcBa','Acesso venoso central','Bases AVC'],['avcBp','Punção venosa central','Bases PVC']],
 avcI:[['avcIa','Acesso venoso central','AVC Int'],['avcIp','Punção venosa central','PVC Int']],
 traq:[['traqT','Traqueostomia','Traqueostomia'],['traqC','Cricotireoidostomia','Cricotireoidostomia']],
 anAbd:[['anAbdA','Anatomia: dissecção do abdome','Anatomia: abdome'],['anAbdP','Anatomia: dissecção da pelve','Anatomia: pelve'],['anAbdM','Anatomia: dissecção do mediastino','Anatomia: mediastino']]
};
function dividir(rows){
 const out=[];
 for(const r of rows){const d=DIVISOES[r.id];
  if(!d){out.push(r);continue}
  for(const[id,nome,curto]of d)out.push({...r,id,nome,curto,meta:Math.round(r.meta/d.length),tracado:r.tracado.map(t=>({...t}))});
 }
 return out;
}
const PADRAO=dividir(catalogoAtual());
const catalogoPadrao=()=>JSON.parse(JSON.stringify(PADRAO));
function normPratica(r){
 const rank=ETAPAS[+r.rank]?+r.rank:2;
 return{id:String(r.id),nome:String(r.nome||'').trim()||'Prática',curto:String(r.curto||'').trim()||String(r.nome||'').trim(),
  ciclo:['BAS','CLI','INT','ALL'].includes(r.ciclo)?r.ciclo:'ALL',fmt:r.fmt==='H'?'H':'D',meta:Math.max(0,Math.min(100,+r.meta||0)),
  terr:r.terr==='m'?'m':'l',rank,reveza:!!r.reveza,anat:rank===9,ativo:r.ativo!==false,ordem:+r.ordem||0,
  tracado:(Array.isArray(r.tracado)?r.tracado:[]).filter(t=>t&&LANES.includes(t.p)&&[1,2].includes(+t.sem)).map(t=>({p:t.p,sem:+t.sem,fase:t.fase==='B'?'B':'A',pos:+t.pos||0}))};
}
/* troca o catálogo em uso (os objetos são alterados no lugar, então quem já tem PASSOS/PAPEIS vê a mudança) */
function aplicarCatalogo(rows){
 const lst=(rows&&rows.length?rows:PADRAO).map(normPratica).sort((a,b)=>a.ordem-b.ordem||a.id.localeCompare(b.id));
 for(const k of Object.keys(PASSOS))delete PASSOS[k];
 for(const pa of LANES.slice(1))for(const w of ['w1','w2','w3','w4'])PAPEIS[pa][w]=[];
 for(const sem of [1,2])BANC[sem]={A:[],B:[]};
 for(const r of lst){
  const{tracado,...P}=r;PASSOS[r.id]={...P,_tr:tracado};
  if(!r.ativo)continue;
  for(const t of tracado){if(t.p==='BANC')BANC[t.sem][t.fase].push([r.id,t.pos]);else PAPEIS[t.p][FASE[t.sem][t.fase]].push([r.id,t.pos])}
 }
 for(const sem of [1,2])for(const f of ['A','B'])BANC[sem][f].sort((a,b)=>a[1]-b[1]);
 for(const pa of LANES.slice(1))for(const w of ['w1','w2','w3','w4'])PAPEIS[pa][w].sort((a,b)=>a[1]-b[1]);
 return lst;
}
aplicarCatalogo(PADRAO);
/* posição de uma prática nova num traçado: depois das práticas de etapa igual ou menos invasiva */
function posicaoNova(papel,sem,rank,ignorar){
 const lane=papel==='BANC'?BANC[sem]:{A:PAPEIS[papel][FASE[sem].A],B:PAPEIS[papel][FASE[sem].B]};
 const it=[...lane.A.map(([s,pos])=>({s,pos,fase:'A',ef:pos})),...lane.B.map(([s,pos])=>({s,pos,fase:'B',ef:pos+100}))].filter(i=>i.s!==ignorar&&PASSOS[i.s]).sort((a,b)=>a.ef-b.ef);
 const antes=it.filter(i=>+rank===9||(!PASSOS[i.s].anat&&PASSOS[i.s].rank<=+rank));
 if(!antes.length){const prim=it.find(i=>i.fase==='A');return{fase:'A',pos:prim?prim.pos-1:1}}
 const ult=antes[antes.length-1],prox=it.find(i=>i.ef>ult.ef&&i.fase===ult.fase);
 return{fase:ult.fase,pos:prox?(ult.pos+prox.pos)/2:ult.pos+1};
}
const TETO={torso:100,membro:100,cabeca:100};
/* Tempo médio para tirar do freezer antes da aula (horas), por segmento da peça */
const DESCONGELAMENTO={'Membro superior':24,'Membro inferior':24,'Cabeça':48,'Torso com cabeça':72,'Torso com membros':72};
const horasDescong=seg=>DESCONGELAMENTO[seg]??(/^Membro/.test(seg)?24:/^Torso/.test(seg)?72:/Cabe/.test(seg)?48:0);
/* dias (AAAA-MM-DD) em que as peças de uma aula ficam descongelando, antes do dia da aula */
function diasDescongelando(data,inicio,segmentos){
 const h=Math.max(0,...segmentos.map(horasDescong));if(!h)return{h:0,dias:[]};
 const [y,m,d]=data.split('-').map(Number),[hh,mm]=(inicio||'08:00').split(':').map(Number);
 const aula=new Date(y,m-1,d,hh||0,mm||0),ini=new Date(aula.getTime()-h*3600e3);
 const dias=[],cur=new Date(ini.getFullYear(),ini.getMonth(),ini.getDate()),fim=new Date(y,m-1,d);
 const p=n=>String(n).padStart(2,'0');
 while(cur<fim){dias.push(cur.getFullYear()+'-'+p(cur.getMonth()+1)+'-'+p(cur.getDate()));cur.setDate(cur.getDate()+1)}
 return{h,dias};
}

/* trilhas da peça num semestre: bancada (se houver) + traçado próprio; a fase B vem depois da fase A */
function trilhas(papel,sem){
 const P=PAPEIS[papel],S=SEMESTRES.find(x=>x.id===+sem);if(!P||!S)return[];
 const out=[];
 const B=BANC[S.id];if(P.banc&&(B.A.length||B.B.length))out.push({trilha:'banc',itens:[...B.A.map(([s,pos])=>({s,pos,fase:'A'})),...B.B.map(([s,pos])=>({s,pos:pos+100,fase:'B'}))]});
 const esp=[...(P[S.fases[0]]||[]).map(([s,pos])=>({s,pos,fase:'A'})),...(P[S.fases[1]]||[]).map(([s,pos])=>({s,pos:pos+100,fase:'B'}))];
 if(esp.length)out.push({trilha:'esp',itens:esp});
 return out;
}
const passosDoPapel=(papel,sem)=>trilhas(papel,sem).flatMap(t=>t.itens.map(i=>({...i,trilha:t.trilha})));
const temPasso=(papel,sem,s)=>passosDoPapel(papel,sem).some(i=>i.s===s);

/* passos que precisam acontecer antes: mesma trilha em posição anterior + outra trilha de etapa menos invasiva */
function antecessores(papel,sem,s){
 const lst=passosDoPapel(papel,sem),eu=lst.find(i=>i.s===s);if(!eu||PASSOS[s].anat)return[];
 const r=PASSOS[s].rank;
 return [...new Set(lst.filter(i=>i.s!==s&&!PASSOS[i.s].anat&&((i.trilha===eu.trilha&&i.pos<eu.pos)||(i.trilha!==eu.trilha&&PASSOS[i.s].rank<r))).map(i=>i.s))];
}
function sucessores(papel,sem,s){
 const lst=passosDoPapel(papel,sem),eu=lst.find(i=>i.s===s);if(!eu||PASSOS[s].anat)return[];
 const r=PASSOS[s].rank;
 return [...new Set(lst.filter(i=>i.s!==s&&!PASSOS[i.s].anat&&((i.trilha===eu.trilha&&i.pos>eu.pos)||(i.trilha!==eu.trilha&&PASSOS[i.s].rank>r))).map(i=>i.s))];
}

/* desgaste no ano letivo: torsos = linha média + lado mais usado; membros = soma. usos: [{s, sem}] */
function desgaste(papel,usos){
 const P=PAPEIS[papel];if(!P)return 0;
 if(P.tipo!=='torso')return usos.reduce((t,u)=>t+(PASSOS[u.s]?.meta||0),0);
 let m=0,R=0,L=0;
 for(const u of usos){const p=PASSOS[u.s];if(!p)continue;
  if(p.terr==='m')m+=p.meta;else if(+u.sem===2)L+=p.meta;else R+=p.meta}
 return m+Math.max(R,L);
}
/* desgaste ideal ao fim de cada semestre, calculado a partir do próprio traçado */
function ideal(papel,ateSem){
 const usos=[],vistos=new Set();
 SEMESTRES.filter(x=>x.id<=+ateSem).forEach(S=>passosDoPapel(papel,S.id).forEach(i=>{if(PASSOS[i.s].reveza){if(vistos.has(i.s))return;vistos.add(i.s)}usos.push({s:i.s,sem:S.id})}));
 return desgaste(papel,usos);
}

/* Distribui as peças da unidade pelos papéis do plano.
   pecas: [{id,codigo,segmento,sexo,papelFixo,papelHist}] — papelFixo vem da coordenação, papelHist das aulas já feitas */
function atribuir(pecas){
 const res={},ocup=new Set(),avisos=[];
 const ord=[...pecas].sort((a,b)=>a.codigo.localeCompare(b.codigo));
 const por=(p,papel,origem,obs)=>{res[p.id]={papel,origem,obs:obs||''};if(PAPEIS[papel]?.unico)ocup.add(papel)};
 for(const p of ord)if(p.papelFixo&&PAPEIS[p.papelFixo]&&!(PAPEIS[p.papelFixo].unico&&ocup.has(p.papelFixo)))por(p,p.papelFixo,'coordenação');
 for(const p of ord)if(!res[p.id]&&p.papelHist&&PAPEIS[p.papelHist]?.unico&&!ocup.has(p.papelHist))por(p,p.papelHist,'histórico');
 const livres=f=>ord.filter(p=>!res[p.id]&&f(p));
 const torsos=livres(p=>p.segmento==='Torso com membros');
 for(const papel of ['T1','T2','T3','T4']){if(ocup.has(papel))continue;
  const c=torsos.find(p=>!res[p.id]&&p.sexo===PAPEIS[papel].sexo);if(c)por(c,papel,'automático')}
 for(const papel of ['T1','T2','T3','T4']){if(ocup.has(papel))continue;
  const c=torsos.find(p=>!res[p.id]);if(c)por(c,papel,'automático',`O plano pede peça ${PAPEIS[papel].sexo.toLowerCase()}; usada peça ${c.sexo.toLowerCase()}.`)}
 if(!ocup.has('CORPO')){const c=livres(p=>p.segmento==='Torso com cabeça')[0];if(c)por(c,'CORPO','automático',`a unidade não tem corpo completo; o traçado usa o torso com cabeça ${c.codigo}.`)}
 for(const p of livres(()=>true)){
  if(p.segmento==='Membro superior')por(p,'MS','automático');
  else if(p.segmento==='Membro inferior')por(p,'MI','automático');
  else if(p.segmento==='Cabeça')por(p,'CAB','automático');
  else if(p.segmento==='Torso com membros'||p.segmento==='Torso com cabeça')por(p,'RES','automático');
  else por(p,'FORA','automático');
 }
 for(const papel of ['T1','T2','T3','T4','CORPO'])if(!ocup.has(papel))avisos.push({papel,txt:`${PAPEIS[papel].desc}: nenhuma peça disponível. As aulas desse traçado ficam sem peça até você cadastrar uma.`});
 for(const papel of ['MS','MI'])if(!Object.values(res).some(r=>r.papel===papel))avisos.push({papel,txt:`${PAPEIS[papel].desc}: nenhuma peça cadastrada.`});
 for(const[id,r]of Object.entries(res))if(r.obs&&r.origem==='automático'&&PAPEIS[r.papel].unico)avisos.push({papel:r.papel,txt:`${PAPEIS[r.papel].desc}: ${r.obs}`});
 return{papeis:res,avisos};
}

g.PLANO={DIVISOES,LANES,catalogoAtual,catalogoPadrao,aplicarCatalogo,posicaoNova,normPratica,DESCONGELAMENTO,horasDescong,diasDescongelando,CICLOS,ETAPAS,SEMESTRES,semestreDe,PASSOS,BANC,PAPEIS,ORDEM_PAPEIS,TETO,trilhas,passosDoPapel,temPasso,antecessores,sucessores,desgaste,ideal,atribuir};
})(typeof window!=='undefined'?window:globalThis);
