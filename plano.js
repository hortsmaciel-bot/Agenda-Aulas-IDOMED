/* Plano de práticas e traçado das peças — ITC × IDOMED (síntese final).
   Motor puro, sem tela: usado pela agenda e testável fora dela. */
(function(g){
'use strict';

const CICLOS={BAS:'Básico',CLI:'Clínico',INT:'Internato',MAG:'Aula Inaugural / Aula Magna'};
const ETAPAS={0:'Abertura',1:'Ultrassom',2:'Não invasivos',3:'Membros invasivos',4:'Punções cavitárias',5:'Vias aéreas e acessos',6:'Pericardiocentese',7:'Cirúrgico',9:'Anatomia'};

/* Janelas de descongelamento: 1º semestre usa o lado direito; 2º, o lado esquerdo */
const JANELAS=[
 {id:'w1',sem:1,letra:'A',lado:'R',desc:1,nome:'1º semestre · Janela A'},
 {id:'w2',sem:1,letra:'B',lado:'R',desc:2,nome:'1º semestre · Janela B'},
 {id:'w3',sem:2,letra:'A',lado:'L',desc:3,nome:'2º semestre · Janela A'},
 {id:'w4',sem:2,letra:'B',lado:'L',desc:4,nome:'2º semestre · Janela B'}];

/* Cada "passo" é uma aula do traçado (um chip da síntese B).
   meta = desgaste do protocolo; terr = território nos torsos (m = linha média, l = lado); rank = etapa de invasividade */
const PASSOS={
 inaug:{nome:'Aula Inaugural: toracocentese e colecistectomia por VLP',curto:'Inaugural (dia 1)',ciclo:'MAG',fmt:'D',meta:8,terr:'l',rank:0,especial:'dia1'},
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
 vaB:{nome:'Vias aéreas, acesso venoso central e punção venosa central',curto:'Bases VA + AVC + PVC',ciclo:'BAS',fmt:'D',meta:12,terr:'l',rank:5},
 vaC:{nome:'Vias aéreas e acesso venoso central',curto:'VA + AVC Clín',ciclo:'CLI',fmt:'H',meta:12,terr:'l',rank:5},
 vaI:{nome:'Vias aéreas, acesso venoso central e punção venosa central',curto:'VA + AVC + PVC Int',ciclo:'INT',fmt:'H',meta:12,terr:'l',rank:5},
 tiM:{nome:'Aula Magna: prática de terapia intensiva',curto:'Magna TI',ciclo:'MAG',fmt:'D',meta:8,terr:'l',rank:5},
 perM:{nome:'Aula Magna: pericardiocentese',curto:'Pericárdio Magna',ciclo:'MAG',fmt:'D',meta:4,terr:'l',rank:6},
 perI:{nome:'Pericardiocentese',curto:'Pericárdio Int',ciclo:'INT',fmt:'H',meta:8,terr:'l',rank:6},
 traq:{nome:'Aula Magna: traqueostomia e cricotireoidostomia',curto:'Traqueo + crico (último dia)',ciclo:'MAG',fmt:'D',meta:4,terr:'m',rank:7,especial:'ultimo'},
 anMem:{nome:'Anatomia: dissecção dos membros',curto:'Anatomia: membros',ciclo:'ALL',fmt:'D',meta:0,terr:'m',rank:9,anat:true},
 anCab:{nome:'Anatomia: dissecção de cabeça e pescoço',curto:'Anatomia: cabeça e pescoço',ciclo:'ALL',fmt:'D',meta:0,terr:'m',rank:9,anat:true},
 anTor:{nome:'Anatomia: dissecção do tórax',curto:'Anatomia: tórax dir.',ciclo:'ALL',fmt:'D',meta:0,terr:'m',rank:9,anat:true},
 anAbd:{nome:'Anatomia: dissecção de abdome, pelve e mediastino',curto:'Anatomia: abdome, pelve, mediastino',ciclo:'ALL',fmt:'D',meta:0,terr:'m',rank:9,anat:true}
};

/* Bancadas hands-on: as mesmas aulas para T1 a T4 (todas as peças ao mesmo tempo) */
const BANC={A:[['usA',1],['sngC',2],['sngI',3],['catC',4]],B:[['ptI',1],['vaC',2],['vaI',3]]};

/* Papéis das peças no plano e o traçado próprio de cada um em cada janela ([passo, posição]) */
const PAPEIS={
 T1:{nome:'T1',desc:'Torso 1 (masculino)',tipo:'torso',sexo:'Masculino',banc:true,unico:true,
  w1:[['inaug',0],['uroB',1],['uroC',2],['uroI',3]],w2:[],w3:[['uroC',1],['uroI',2]],w4:[]},
 T2:{nome:'T2',desc:'Torso 2 (masculino)',tipo:'torso',sexo:'Masculino',banc:true,unico:true,
  w1:[['fastC',1],['uroC',2],['uroI',3]],w2:[['tiM',1]],w3:[['uroB',1],['uroC',2],['uroI',3]],w4:[]},
 T3:{nome:'T3',desc:'Torso 3 (feminino)',tipo:'torso',sexo:'Feminino',banc:true,unico:true,
  w1:[['sngB',1],['catB',2]],w2:[['ptB',1],['vaB',2]],w3:[['sngB',1]],w4:[]},
 T4:{nome:'T4',desc:'Torso 4 (feminino)',tipo:'torso',sexo:'Feminino',banc:true,unico:true,
  w1:[['fastI',1]],w2:[['ptC',1],['perM',2],['perI',3]],w3:[['catB',1]],w4:[['traq',1]]},
 CORPO:{nome:'Corpo',desc:'Corpo completo (hemicorpo dissecado)',tipo:'torso',banc:false,unico:true,
  w1:[['anMem',1]],w2:[['anCab',1]],w3:[['fastC',1],['fastI',2],['anTor',3]],w4:[['ptB',1],['ptC',1],['vaB',2],['tiM',3],['perM',4],['perI',5],['anAbd',6]]},
 MS:{nome:'MMSS',desc:'Membro superior',tipo:'membro',banc:false,unico:false,
  w1:[['usA',1],['pvB',2],['pvC',2],['dvD',3]],w2:[],w3:[['usA',1],['pvB',2],['pvC',2],['dvP',3]],w4:[]},
 MI:{nome:'MMII',desc:'Membro inferior',tipo:'membro',banc:false,unico:false,
  w1:[['usA',1],['pvB',2],['pvC',2],['artJ',3],['dvD',4]],w2:[],w3:[['usA',1],['pvB',2],['pvC',2],['artT',3],['dvP',4]],w4:[]},
 RES:{nome:'Reserva',desc:'Reserva (fora do traçado)',tipo:'outro',banc:false,unico:false,w1:[],w2:[],w3:[],w4:[]},
 FORA:{nome:'Fora do plano',desc:'Não usada no plano',tipo:'outro',banc:false,unico:false,w1:[],w2:[],w3:[],w4:[]}
};
const ORDEM_PAPEIS=['T1','T2','T3','T4','CORPO','MS','MI','RES','FORA'];
const TETO={torso:100,membro:100};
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

const letraDe=w=>(JANELAS.find(j=>j.id===w)||{}).letra;
/* trilhas da peça numa janela: bancada (se houver) + traçado próprio */
function trilhas(papel,w){
 const P=PAPEIS[papel];if(!P||!w)return[];
 const out=[];
 if(P.banc)out.push({trilha:'banc',itens:BANC[letraDe(w)].map(([s,pos])=>({s,pos}))});
 const esp=P[w]||[];if(esp.length)out.push({trilha:'esp',itens:esp.map(([s,pos])=>({s,pos}))});
 return out;
}
const passosDoPapel=(papel,w)=>trilhas(papel,w).flatMap(t=>t.itens.map(i=>({...i,trilha:t.trilha})));
const temPasso=(papel,w,s)=>passosDoPapel(papel,w).some(i=>i.s===s);

/* passos que precisam acontecer antes: mesma trilha em posição anterior + outra trilha de etapa menos invasiva */
function antecessores(papel,w,s){
 const lst=passosDoPapel(papel,w),eu=lst.find(i=>i.s===s);if(!eu||PASSOS[s].anat)return[];
 const r=PASSOS[s].rank;
 return [...new Set(lst.filter(i=>i.s!==s&&!PASSOS[i.s].anat&&((i.trilha===eu.trilha&&i.pos<eu.pos)||(i.trilha!==eu.trilha&&PASSOS[i.s].rank<r))).map(i=>i.s))];
}
function sucessores(papel,w,s){
 const lst=passosDoPapel(papel,w),eu=lst.find(i=>i.s===s);if(!eu||PASSOS[s].anat)return[];
 const r=PASSOS[s].rank;
 return [...new Set(lst.filter(i=>i.s!==s&&!PASSOS[i.s].anat&&((i.trilha===eu.trilha&&i.pos>eu.pos)||(i.trilha!==eu.trilha&&PASSOS[i.s].rank>r))).map(i=>i.s))];
}

/* desgaste: torsos = linha média + lado mais usado; membros = soma */
function desgaste(papel,usos){
 const P=PAPEIS[papel];if(!P)return 0;
 if(P.tipo==='membro'||P.tipo==='outro')return usos.reduce((t,u)=>t+(PASSOS[u.s]?.meta||0),0);
 let m=0,R=0,L=0;
 for(const u of usos){const p=PASSOS[u.s];if(!p)continue;const j=JANELAS.find(x=>x.id===u.w);
  if(p.terr==='m')m+=p.meta;else if(j&&j.lado==='L')L+=p.meta;else R+=p.meta}
 return m+Math.max(R,L);
}
/* desgaste ideal ao fim de cada janela, calculado a partir do próprio traçado */
function ideal(papel,ateW){
 const idx=JANELAS.findIndex(j=>j.id===ateW);const usos=[];
 const vistos=new Set();
 JANELAS.slice(0,idx+1).forEach(j=>passosDoPapel(papel,j.id).forEach(i=>{if(PASSOS[i.s].reveza){if(vistos.has(i.s))return;vistos.add(i.s)}usos.push({s:i.s,w:j.id})}));
 return desgaste(papel,usos);
}

/* janela de uma data, pelas datas que a coordenação cadastrou */
function janelaDe(data,datas){
 for(const j of JANELAS){const d=datas&&datas[j.id];if(d&&d.ini&&d.fim&&d.ini<=data&&data<=d.fim)return j.id}
 return null;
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
  else if(p.segmento==='Torso com membros'||p.segmento==='Torso com cabeça')por(p,'RES','automático');
  else por(p,'FORA','automático');
 }
 for(const papel of ['T1','T2','T3','T4','CORPO'])if(!ocup.has(papel))avisos.push({papel,txt:`${PAPEIS[papel].desc}: nenhuma peça disponível. As aulas desse traçado ficam sem peça até você cadastrar uma.`});
 for(const papel of ['MS','MI'])if(!Object.values(res).some(r=>r.papel===papel))avisos.push({papel,txt:`${PAPEIS[papel].desc}: nenhuma peça cadastrada.`});
 for(const[id,r]of Object.entries(res))if(r.obs&&r.origem==='automático'&&PAPEIS[r.papel].unico)avisos.push({papel:r.papel,txt:`${PAPEIS[r.papel].desc}: ${r.obs}`});
 return{papeis:res,avisos};
}

g.PLANO={DESCONGELAMENTO,horasDescong,diasDescongelando,CICLOS,ETAPAS,JANELAS,PASSOS,BANC,PAPEIS,ORDEM_PAPEIS,TETO,trilhas,passosDoPapel,temPasso,antecessores,sucessores,desgaste,ideal,janelaDe,atribuir};
})(typeof window!=='undefined'?window:globalThis);
