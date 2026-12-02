/* Agenda de aulas práticas · IDOMED × ITC — app (professores e coordenação) */
{
const PL=window.PLANO;
/* Configuração (config.js) e modo da página: 'prof' (link dos professores) ou 'coord' (link da coordenação) */
const CFG=window.AGENDA_CONFIG||{};
const MODO=window.AGENDA_MODO==='coord'?'coord':'prof';
let sb=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const fromIso=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const ddmm=s=>s?s.slice(8,10)+'/'+s.slice(5,7):'';
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const fmtMes=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'});
const fmtDia=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long'});
const fmtCurto=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'});
const fmtMesC=new Intl.DateTimeFormat('pt-BR',{month:'short',weekday:'short'});
const hojeIso=iso(new Date());
const UFS={AC:'Acre',AL:'Alagoas',AP:'Amapá',AM:'Amazonas',BA:'Bahia',CE:'Ceará',DF:'Distrito Federal',ES:'Espírito Santo',GO:'Goiás',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',MG:'Minas Gerais',PA:'Pará',PB:'Paraíba',PR:'Paraná',PE:'Pernambuco',PI:'Piauí',RJ:'Rio de Janeiro',RN:'Rio Grande do Norte',RS:'Rio Grande do Sul',RO:'Rondônia',RR:'Roraima',SC:'Santa Catarina',SP:'São Paulo',SE:'Sergipe',TO:'Tocantins'};
const SEGS=['Cabeça','Membro superior','Membro inferior','Torso com cabeça','Torso com membros'];
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'item';
const ordSeg=x=>{const i=SEGS.indexOf(x);return i<0?99:i};
function opts(sel,list,val){sel.innerHTML=list.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('');if(val!=null&&list.some(([v])=>v===val))sel.value=val}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3400)}
const FMT=f=>f==='H'?'<span class="fmt h">hands-on</span>':'<span class="fmt d">demonstrativa</span>';
/* Ilustrações simples de cada tipo de peça (desenho próprio, traço único) */
const LIMB=(d,w)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" style="stroke:var(--soft)" stroke-width="${w-3.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ILU={
 'Cabeça':'<path d="M24 6c-7 0-11 5.2-11 11.5 0 4 1.6 7.3 4.2 9.3V31c0 1.4 1 2.4 2.4 2.4h1.6V42h5.6v-8.6h1.6c1.4 0 2.4-1 2.4-2.4v-4.2c2.6-2 4.2-5.3 4.2-9.3C35 11.2 31 6 24 6z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M19.5 18.5h.01M28.5 18.5h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
 'Torso com cabeça':'<circle cx="24" cy="9" r="5.5" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.7"/><path d="M15 19.5c3-2.2 6-3 9-3s6 .8 9 3l-1 10.5c-.3 4 .5 8 1.5 11.5h-19c1-3.5 1.8-7.5 1.5-11.5z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M22 14.4v2.4M26 14.4v2.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
 'Torso com membros':LIMB('M17.5 11l-4 13',4.6)+LIMB('M30.5 11l4 13',4.6)+LIMB('M20.5 27l-1.3 15',5.2)+LIMB('M27.5 27l1.3 15',5.2)+'<path d="M17 9.5c2.5-1.6 4.7-2 7-2s4.5.4 7 2l-.8 9c-.2 3 .3 5.5 1 8H16.8c.7-2.5 1.2-5 1-8z" fill="var(--soft)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M17 9.5c2.5-1.6 4.7-2 7-2s4.5.4 7 2l-.8 9c-.2 3 .3 5.5 1 8H16.8c.7-2.5 1.2-5 1-8z" fill="currentColor" fill-opacity=".12"/><path d="M21.5 4.5v3M26.5 4.5v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
 'Membro superior':LIMB('M14 6l4 17 12 11',7.5)+LIMB('M30.5 34.5l3.2 4.2',5.6)+'<path d="M32.5 38.5l3.6 3.2M34.6 36.6l3.4 2.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 'Membro inferior':LIMB('M21 4.5l2 18.5-1.2 14.5',8.4)+LIMB('M22 39.5h8.5',5)
};
const ilu=seg=>`<svg viewBox="0 0 48 48" aria-hidden="true">${ILU[seg]||ILU['Cabeça']}</svg>`;
const SNOW='<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M8 1.5v13M2.4 4.8l11.2 6.4M2.4 11.2l11.2-6.4M6.3 2.6L8 4.2l1.7-1.6M6.3 13.4L8 11.8l1.7 1.6"/></svg>';


/* ---------- Feriados e segundas-feiras ---------- */
function pascoa(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;return new Date(y,mes-1,dia)}
const cacheNac={};
function nacionais(y){
 if(cacheNac[y])return cacheNac[y];
 const p=pascoa(y),mv=n=>{const d=new Date(p);d.setDate(p.getDate()+n);return iso(d)};
 const f={},N='Feriado nacional',P='Ponto facultativo';
 [['01-01','Confraternização Universal'],['04-21','Tiradentes'],['05-01','Dia do Trabalho'],['09-07','Independência do Brasil'],['10-12','Nossa Senhora Aparecida'],
  ['11-02','Finados'],['11-15','Proclamação da República'],['11-20','Dia Nacional de Zumbi e da Consciência Negra'],['12-25','Natal']].forEach(([md,n])=>f[y+'-'+md]={nome:n,tipo:N});
 f[mv(-48)]={nome:'Carnaval',tipo:P};f[mv(-47)]={nome:'Carnaval',tipo:P};f[mv(-46)]={nome:'Quarta-feira de Cinzas',tipo:P};
 f[mv(-2)]={nome:'Sexta-feira Santa',tipo:N};f[mv(60)]={nome:'Corpus Christi',tipo:P};
 return cacheNac[y]=f;
}
/* calendário acadêmico oficial (calendario-academico.js): dentro do período, valem só os feriados dele */
const CALS=(window.CAL_ACADEMICO||[]).filter(c=>c&&c.ini&&c.fim);
const calDe=k=>CALS.find(c=>c.ini<=k&&k<=c.fim)||null;
function feriadosDo(y){
 const f={...nacionais(y)};
 for(const l of (uni?.feriados||[])){const k=y+'-'+l.dia;if(!f[k]||f[k].tipo==='Ponto facultativo')f[k]={nome:l.nome,tipo:l.tipo||'Feriado local'}}
 for(const c of CALS){for(const k of Object.keys(f))if(c.ini<=k&&k<=c.fim)delete f[k];
  for(const[k,v]of Object.entries(c.feriados||{}))if(+k.slice(0,4)===y)f[k]={nome:v.nome,tipo:v.tipo||'Feriado'}}
 return f;
}
const feriado=k=>feriadosDo(+k.slice(0,4))[k]||null;
/* períodos de provas (PR1, PR2, 2ª chamada, prova final): sem aulas práticas */
const provaDe=k=>{const c=calDe(k);if(!c)return null;const n=[...new Set((c.provas||[]).filter(p=>p.ini<=k&&k<=p.fim).map(p=>p.nome))];return n.length?n.join(' · '):null};
const OUTRA='__outra';/* prática escrita pelo professor, fora do catálogo */
const MSG_PRV='Período de provas: não há aulas práticas nesta data.';
const MSG_SEG='Converse previamente com a coordenação para a aprovação do agendamento nesta data.';
/* bloqueio do dia: feriado (fechado) > segunda-feira (sob consulta) */
/* Descongelamento POR PEÇA: cada peça de uma aula sai do freezer antes dela (membros 24 h, cabeça 48 h, torso 72 h).
   Aula aprovada: a peça fica bloqueada nesses dias. Solicitação pendente: a peça aparece "em avaliação" (depende da aprovação).
   As demais peças da unidade seguem livres. */
let mapaDesc=null;
function descongelando(k){
 if(!mapaDesc){mapaDesc={};
  for(const a of aulas){const st=status(a);if(!ativa(a))continue;
   for(const q of a.pecas){const seg=q.segmento||pecas.find(p=>p.id===q.id)?.segmento||'';
    const r=PL.diasDescongelando(a.data,a.inicio,[seg]);
    for(const d of r.dias)(mapaDesc[d]=mapaDesc[d]||[]).push({aula:a,st,id:q.id,codigo:q.codigo||pecas.find(p=>p.id===q.id)?.codigo||'',h:r.h})}}}
 return mapaDesc[k]||[];
}
/* a peça está descongelando no dia k para outra aula? {aprov:[...], pend:[...]} */
function descDaPeca(id,k,ignorar){const l=descongelando(k).filter(e=>e.id===id&&e.aula.id!==ignorar);return{aprov:l.filter(e=>e.st==='aprovada'),pend:l.filter(e=>e.st==='pendente')}}
const aulaTxt=a=>`${a.pratica}, ${ddmm(a.data)} às ${a.inicio}`;
function bloqueio(k){
 const fe=feriado(k);if(fe)return{...fe,tipoB:'fer'};
 const pv=provaDe(k);if(pv)return{nome:pv,tipo:'Período de provas',tipoB:'prv'};
 if(fromIso(k).getDay()===1)return{nome:'Agendamento sob consulta',tipo:'Segunda-feira',tipoB:'con'};
 return null;
}

/* ---------- Estado ---------- */
let unidades=[],uni=null;
let ver=new Date();ver.setDate(1);
let sel=hojeIso,aulas=[],pecas=[],papeis={},ajustes=[];
let poll=null;
let somenteLeitura=false,admin=false,dono=false;
const modoProf=MODO==='prof';const LINK_PROF=location.origin+'/';
let fLer=false,editId=null,fAnt=null,fData=hojeIso,delArmado=false,fSel=new Set(),view='cal',aFiltro='pendente',recId=null;

/* status: só vale a aprovação feita sobre a versão atual da solicitação */
function status(a){return['aprovada','recusada','cancelada'].includes(a.status)?a.status:'pendente'}
/* aula que ocupa a data e as peças: pendente ou aprovada (recusadas e canceladas liberam) */
const ativa=a=>{const s=status(a);return s==='pendente'||s==='aprovada'};
const ROT={pendente:['pend','Aguardando aprovação'],aprovada:['ok','Aprovada'],recusada:['rec','Recusada'],cancelada:['can','Cancelada']};
const ICO={aprovada:'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>',
 pendente:'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2.2 1.6"/></svg>',
 recusada:'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>',
 cancelada:'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M3.8 12.2l8.4-8.4"/></svg>'};
const badge=st=>`<span class="badge ${ROT[st][0]}">${ICO[st]}${ROT[st][1]}</span>`;
const pecaLivre=(p,d)=>p.situacao==='disponivel'&&!p.bloqueios.some(b=>b.ini<=d&&d<=b.fim);
/* a coordenação libera ou não cada peça para cada prática (lista de práticas bloqueadas) */
const liberada=(p,s)=>!p.off.includes(s);

/* ---------- Plano: papéis, usos e avisos ---------- */
function recalcPapeis(){
 mapaDesc=null;
 const hist={};
 for(const a of [...aulas].sort((x,y)=>x.data.localeCompare(y.data)))if(ativa(a))for(const q of a.pecas)if(q.papel&&PL.PAPEIS[q.papel]?.unico)hist[q.id]=q.papel;
 const r=PL.atribuir(pecas.map(p=>({id:p.id,codigo:p.codigo,segmento:p.segmento,sexo:p.sexo,papelFixo:p.papel,papelHist:hist[p.id]})));
 papeis={};for(const[id,v]of Object.entries(r.papeis))papeis[id]=v;ajustes=r.avisos;
}
const papelDe=id=>papeis[id]?.papel||'FORA';
/* usos de uma peça no plano (aulas não recusadas, com prática do plano).
   O traçado vale por ano letivo: ano = só os usos daquele ano (1º e 2º semestres). */
/* numa aula com várias práticas, cada peça conta as práticas do traçado dela (se nenhuma estiver no traçado, conta todas) */
function passosDaPeca(id,passos,sem){if(passos.length<2)return passos;const t=passos.filter(s=>PL.temPasso(papelDe(id),sem,s));return t.length?t:passos}
function usosDe(id,ignorar,soAprovadas,ano){
 const out=[];for(const a of aulas){if(a.id===ignorar||!a.passos.length)continue;const st=status(a);if(!ativa(a)||(soAprovadas&&st!=='aprovada'))continue;
  const sd=PL.semestreDe(a.data);if(ano&&sd.ano!==ano)continue;
  if(a.pecas.some(q=>q.id===id))for(const s of passosDaPeca(id,a.passos,sd.sem))out.push({s,sem:sd.sem,ano:sd.ano,chave:sd.chave,data:a.data,st,id:a.id})}
 return out;
}
const anoAtual=()=>PL.semestreDe(hojeIso).ano;
const desgasteDe=(id,ignorar,soAprovadas,ano)=>PL.desgaste(papelDe(id),usosDe(id,ignorar,soAprovadas,ano||anoAtual()));
const antesDe=(id,data,ignorar)=>usosDe(id,ignorar,false,PL.semestreDe(data).ano).filter(u=>u.data<data);
const nomeP=s=>PL.PASSOS[s]?.curto||s;
/* práticas que o ciclo pode solicitar no semestre da data, com as peças da unidade */
function passosDisponiveis(sd,ciclo){
 const set=new Map();
 for(const p of pecas){const pa=papelDe(p.id);for(const i of PL.passosDoPapel(pa,sd.sem)){const P=PL.PASSOS[i.s];if(P.ciclo!==ciclo&&P.ciclo!=='ALL')continue;if(!dono&&!liberada(p,i.s))continue;if(!set.has(i.s))set.set(i.s,new Set());set.get(i.s).add(p.id)}}
 return set;
}
const pecasDoPasso=(s,sd)=>pecas.filter(p=>PL.temPasso(papelDe(p.id),sd.sem,s)&&liberada(p,s));
/* sugestão inicial: peças do traçado que ainda não fizeram esta prática no semestre (revezamento: 1 MMSS e 1 MMII) */
function sugestao(s,sd,data,ignorar){
 const P=PL.PASSOS[s];let lst=pecasDoPasso(s,sd).filter(p=>pecaLivre(p,data)&&!descDaPeca(p.id,data,ignorar).aprov.length&&!usosDe(p.id,ignorar,false,sd.ano).some(u=>u.s===s&&u.chave===sd.chave));
 if(P.reveza){const out=[];for(const pa of ['MS','MI']){const c=lst.filter(p=>papelDe(p.id)===pa&&!usosDe(p.id,ignorar,false,sd.ano).some(u=>u.s===s));if(c[0])out.push(c[0])}lst=out}
 return lst.map(p=>p.id);
}
function avisosPara(data,s,ids,ignorar,hIni){
 const av=[],sd=PL.semestreDe(data),P=PL.PASSOS[s];if(!P)return av;
 for(const id of ids){
  const p=pecas.find(x=>x.id===id);if(!p)continue;const pa=papelDe(id),cod=`${p.codigo} (${PL.PAPEIS[pa].nome})`;
  if(!pecaLivre(p,data))av.push(`${cod}: indisponível nesta data.`);
  if(!liberada(p,s))av.push(`${cod}: você não liberou esta peça para “${nomeP(s)}”.`);
  {const dd=descDaPeca(id,data,ignorar);
   for(const e of dd.aprov)av.push(`${cod}: em descongelamento nesta data para a aula aprovada de ${aulaTxt(e.aula)}.`);
   for(const e of dd.pend)av.push(`${cod}: pode estar em descongelamento nesta data, para a solicitação pendente de ${aulaTxt(e.aula)}.`);
   const r=PL.diasDescongelando(data,hIni||'08:00',[p.segmento]);
   const choque=aulas.filter(a=>a.id!==ignorar&&ativa(a)&&r.dias.includes(a.data)&&a.pecas.some(q=>q.id===id));
   if(choque.length)av.push(`${cod}: precisa sair do freezer ${r.h} h antes (desde ${ddmm(r.dias[0])}), mas está em: ${choque.map(a=>`${a.pratica} (${ddmm(a.data)}, ${ROT[status(a)][1].toLowerCase()})`).join('; ')}.`)}
  if(!PL.temPasso(pa,sd.sem,s)){av.push(`${cod}: esta prática não está no traçado da peça no ${sd.sem}º semestre.`);continue}
  const us=usosDe(id,ignorar,false,sd.ano);
  const dup=us.find(u=>u.s===s&&u.chave===sd.chave);if(dup)av.push(`${cod}: já tem “${nomeP(s)}” neste semestre (${ddmm(dup.data)}).`);
  if(P.reveza&&!dup){const out=us.find(u=>u.s===s);if(out)av.push(`${cod}: já recebeu a demonstração do Básico no outro semestre; o plano reveza os membros, use outra peça.`)}
  const faltam=PL.antecessores(pa,sd.sem,s).filter(x=>!PL.PASSOS[x].reveza&&!us.some(u=>u.s===x&&u.chave===sd.chave&&u.data<data));
  if(faltam.length)av.push(`Fora da ordem do traçado: ${cod} ainda não passou por ${faltam.map(nomeP).join(', ')}.`);
  const depois=PL.sucessores(pa,sd.sem,s).filter(x=>us.some(u=>u.s===x&&u.chave===sd.chave&&u.data<=data));
  if(depois.length)av.push(`${cod}: já recebeu etapa mais invasiva antes desta (${depois.map(nomeP).join(', ')}).`);
  const novo=PL.desgaste(pa,[...us,{s,sem:sd.sem}]);if(novo>(PL.TETO[PL.PAPEIS[pa].tipo]||100))av.push(`${cod}: o desgaste passaria de 100% (${novo}%).`);
 }
 return [...new Set(av)];
}
/* avisos de uma aula com uma ou mais práticas (cada prática vale para as peças em que ela se aplica) */
function avisosAula(data,passos,outra,ids,ignorar,hIni){
 const sem=PL.semestreDe(data).sem,av=[];
 if(outra)av.push('Prática fora do catálogo, escrita pelo professor: confira as peças e o desgaste.');
 for(const s of passos){const alvo=ids.filter(id=>passosDaPeca(id,passos,sem).includes(s));av.push(...avisosPara(data,s,alvo.length?alvo:ids,ignorar,hIni))}
 if(outra&&!passos.length){for(const id of ids){const p=pecas.find(x=>x.id===id);if(!p)continue;const cod=`${p.codigo} (${PL.PAPEIS[papelDe(id)].nome})`;
  if(!pecaLivre(p,data))av.push(`${cod}: indisponível nesta data.`);
  const dd=descDaPeca(id,data,ignorar);for(const e of dd.aprov)av.push(`${cod}: em descongelamento nesta data para a aula aprovada de ${aulaTxt(e.aula)}.`);for(const e of dd.pend)av.push(`${cod}: pode estar em descongelamento nesta data, para a solicitação pendente de ${aulaTxt(e.aula)}.`)}}
 return [...new Set(av)];
}

/* ---------- Entrada ---------- */
function normUni(id,x){
 const fer=Array.isArray(x.feriados)?x.feriados.filter(f=>f&&/^\d\d-\d\d$/.test(String(f.dia))).map(f=>({dia:String(f.dia),nome:String(f.nome||'Feriado local'),tipo:String(f.tipo||'Feriado local')})):[];
 return{id,nome:String(x.nome||''),uf:String(x.uf||'').toUpperCase(),cidade:String(x.cidade||''),feriados:fer};
}
function renderEntrada(){
 const ultima=unidades.find(u=>u.id===ls.get('idomed-unidade'));
 const ufs=[...new Set(unidades.map(u=>u.uf))].sort((a,b)=>(UFS[a]||a).localeCompare(UFS[b]||b,'pt'));
 $('esub').textContent=unidades.length?'Escolha a unidade em que você dará aula (o estado e a cidade ajudam a filtrar a lista).':'Nenhuma unidade cadastrada ainda.';
 $('fent').hidden=!unidades.length;
 /* "Todos": a lista de unidades mostra todas, agrupadas por cidade e estado */
 const ufAtual=$('euf').dataset.v??'';
 opts($('euf'),[['','Todos os estados'],...ufs.map(u=>[u,(UFS[u]||u)])],ufs.includes(ufAtual)?ufAtual:'');
 const cids=[...new Set(unidades.filter(u=>!$('euf').value||u.uf===$('euf').value).map(u=>u.cidade))].sort((a,b)=>a.localeCompare(b,'pt'));
 const cidAtual=$('ecid').dataset.v??'';
 opts($('ecid'),[['','Todas as cidades'],...cids.map(c=>[c,c])],cids.includes(cidAtual)?cidAtual:'');
 renderOps(ultima?.id);
}
function renderOps(marcar){
 const uf=$('euf').value,cid=$('ecid').value;
 const lst=unidades.filter(u=>(!uf||u.uf===uf)&&(!cid||u.cidade===cid)).sort((a,b)=>a.uf.localeCompare(b.uf)||a.cidade.localeCompare(b.cidade,'pt')||a.nome.localeCompare(b.nome,'pt'));
 const atual=$('eun').value||marcar;
 const grupos=new Map();for(const u of lst){const g=`${u.cidade} · ${u.uf}`;if(!grupos.has(g))grupos.set(g,[]);grupos.get(g).push(u)}
 const sel=$('eun');
 sel.innerHTML='<option value="" disabled>Selecione a unidade</option>'+(grupos.size>1
  ?[...grupos].map(([g,us])=>`<optgroup label="${esc(g)}">${us.map(u=>`<option value="${esc(u.id)}">${esc(u.nome)}</option>`).join('')}</optgroup>`).join('')
  :lst.map(u=>`<option value="${esc(u.id)}">${esc(u.nome)}</option>`).join(''));
 const alvo=lst.length===1?lst[0].id:(lst.some(u=>u.id===atual)?atual:'');
 sel.value=alvo;
}
$('euf').addEventListener('change',()=>{$('euf').dataset.v=$('euf').value;$('ecid').dataset.v='';$('eun').value='';renderEntrada()});
$('ecid').addEventListener('change',()=>{$('ecid').dataset.v=$('ecid').value;$('eun').value='';renderOps()});
$('eun').addEventListener('change',()=>{$('eerr').textContent=''});
$('fent').addEventListener('submit',e=>{e.preventDefault();
 const id=$('eun').value;
 if(!id){$('eerr').textContent='Selecione uma unidade.';return}
 $('eerr').textContent='';entrar(id)});
function entrar(id){
 uni=unidades.find(u=>u.id===id);if(!uni)return;
 ls.set('idomed-unidade',id);
 $('unome').textContent=uni.nome+' · '+uni.cidade+'/'+uni.uf;
 document.title='Agenda · '+uni.nome;
 $('entrada').hidden=true;$('agenda').hidden=false;window.scrollTo(0,0);
 ver=new Date();ver.setDate(1);sel=hojeIso;aulas=[];pecas=[];papeis={};pFiltro='';$('pbusca').value='';$('psexo').value='';
 assinar();
 const h=location.hash.slice(1);$('umodo').hidden=!dono;mostrar(dono&&['pecas','aprovacoes','plano','praticas'].includes(h)?h:'cal');
}
$('trocar').addEventListener('click',()=>{desassinar();uni=null;$('agenda').hidden=true;$('entrada').hidden=false;renderEntrada();window.scrollTo(0,0)});
function desassinar(){clearInterval(poll);poll=null}

/* ---------- Leitura do banco (Supabase) ---------- */
const msgErro=e=>{const m=e?.message||'';if(e?.code==='23505'||/uma_por_dia/.test(m))return'Esta data já tem uma prática agendada. Escolha outra data.';if(/permission denied for (table|function|schema)/i.test(m))return'O banco recusou o acesso ('+m+'). Rode no Supabase o arquivo banco/correcao-acesso-coordenacao.sql.';if(/row-level security/i.test(m))return'Sem permissão para esta ação: entre pelo link da coordenação.';if(/Failed to fetch|NetworkError/i.test(m))return'Sem conexão com o servidor. Verifique a internet e tente de novo.';return m||'Não foi possível concluir agora. Tente de novo.'};
function assinar(){
 desassinar();
 $('aviso').textContent='Carregando agenda…';
 carregarDados();
 poll=setInterval(()=>{if(!document.hidden)carregarDados()},30000);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&uni)carregarDados()});
async function carregarDados(){
 if(!uni)return;const uid=uni.id;
 const [rp,ra,rc]=await Promise.all([
  sb.from('pecas').select('*').eq('unidade_id',uid),
  dono?sb.from('aulas').select('*').eq('unidade_id',uid):sb.rpc('agenda_publica',{p_unidade:uid}),
  sb.from('praticas').select('*')
 ]);
 if(uni?.id!==uid)return;
 const err=rp.error||ra.error;
 if(err){$('aviso').textContent='Não foi possível atualizar a agenda: '+msgErro(err);return}
 catErro=!!rc?.error;catDB=rc?.error?[]:(rc?.data||[]);PL.aplicarCatalogo(catDB);
 pecas=(rp.data||[]).map(r=>normPeca(r.id,r)).filter(p=>p.codigo);
 aulas=(ra.data||[]).map(r=>comPasso(normAula(r.id,r))).filter(a=>/^\d{4}-\d\d-\d\d$/.test(a.data));
 $('aviso').textContent=dono?'Modo coordenação: você vê e edita tudo desta unidade.':'A agenda se atualiza sozinha a cada 30 segundos.';
 recalcPapeis();renderTudo();if($('dlg').open)renderForm();
}
function normAula(id,x){
 return{id,data:String(x.data||''),professor:String(x.professor||''),turma:String(x.turma||''),ciclo:String(x.ciclo||''),inicio:String(x.inicio||'').slice(0,5),fim:String(x.fim||'').slice(0,5),status:String(x.status||'pendente'),motivo:String(x.motivo||''),telefone:String(x.telefone||''),notificadoEm:x.notificado_em||null,cancelPedidoEm:x.cancel_pedido_em||(x.cancel_pedido?'sim':null),cancelPedidoMotivo:String(x.cancel_pedido_motivo||''),canceladoEm:x.cancelado_em||null,cancelMotivo:String(x.cancel_motivo||''),alunos:+x.alunos||0,conducao:['demo','pratica','misto'].includes(x.conducao)?x.conducao:'',grupos:+x.grupos||0,porGrupo:+x.por_grupo||0,avisos:Array.isArray(x.avisos)?x.avisos.map(String):[],
  pratica:String(x.pratica||''),
  passos:(()=>{const l=(Array.isArray(x.passos)?x.passos:[]).map(String).filter(k=>PL.PASSOS[k]);return l.length?[...new Set(l)]:(PL.PASSOS[x.passo]?[String(x.passo)]:[])})(),
  praticaOutra:String(x.pratica_outra||'')||(!PL.PASSOS[x.passo]&&!(Array.isArray(x.passos)&&x.passos.length)&&x.pratica?String(x.pratica):''),outraDecidida:!!x.outra_decidida,
  pecas:(Array.isArray(x.pecas)?x.pecas:[]).filter(q=>q&&q.id).map(q=>({id:String(q.id),codigo:String(q.codigo||''),segmento:String(q.segmento||''),papel:PL.PAPEIS[q.papel]?String(q.papel):''})),
  criadoEm:x.criado_em,atualizadoEm:String(x.atualizado_em||'')};
}
const comPasso=a=>(a.passo=a.passos[0]||'',a);
function normPeca(id,x){
 return{id,codigo:String(x.codigo||''),segmento:String(x.segmento||''),sexo:String(x.sexo||''),situacao:x.situacao==='indisponivel'?'indisponivel':'disponivel',obs:String(x.obs||''),
  papel:PL.PAPEIS[x.papel]?String(x.papel):'',off:(Array.isArray(x.praticas_off)?x.praticas_off:[]).map(String).filter(k=>PL.PASSOS[k]),
  bloqueios:(Array.isArray(x.bloqueios)?x.bloqueios:[]).filter(b=>b&&/^\d{4}-\d\d-\d\d$/.test(b.ini)&&/^\d{4}-\d\d-\d\d$/.test(b.fim)).map(b=>({ini:b.ini,fim:b.fim,motivo:String(b.motivo||'')}))};
}

/* ---------- Abas ---------- */
const ABAS=[['tcal','cal','vcal'],['tapr','aprovacoes','vapr'],['tpla','plano','vpla'],['tpec','pecas','vpec'],['tpra','praticas','vpra']];
function mostrar(v){
 view=v;
 for(const[b,k,m]of ABAS){$(m).hidden=v!==k;$(b).classList.toggle('on',v===k);$(b).setAttribute('aria-selected',v===k)}
 $('vnav').style.visibility=v==='cal'?'':'hidden';
 $('vsub').textContent={cal:'Escolha uma data no calendário para solicitar sua aula.',pecas:'Cadastro das peças: o que você altera aqui reajusta o plano na hora.',aprovacoes:'Toda solicitação só vira aula depois da sua aprovação.',plano:'Traçado das peças ao longo do ano letivo.',praticas:'Catálogo de práticas: o que você muda aqui aparece na hora para os professores e no traçado das peças.'}[v];
 if(!modoProf)try{history.replaceState(null,'',v==='cal'?location.pathname+location.search:'#'+v)}catch(e){}
 renderTudo();
}
for(const[b,k]of ABAS)$(b).addEventListener('click',()=>mostrar(k));
function renderTudo(){
 if(!uni)return;
 $('tpec').hidden=$('tapr').hidden=$('tpla').hidden=$('tpra').hidden=!dono;$('legcanc').hidden=!dono;
 const np=aulas.filter(a=>status(a)==='pendente'||(ativa(a)&&a.cancelPedidoEm)).length;
 $('tcnt').hidden=!np;$('tcnt').textContent=np;
 if(view==='cal'){renderCal();renderDia()}
 else if(view==='pecas')renderPecas();
 else if(view==='plano')renderPlano();
 else if(view==='praticas')renderPraticas();
 else renderAprov();
}

/* ---------- Calendário ---------- */
const doDia=d=>aulas.filter(a=>a.data===d).sort((a,b)=>a.inicio.localeCompare(b.inicio));
/* uma prática por dia: qualquer aula pendente ou aprovada ocupa a data */
function ocupacaoDia(k,ignorar){const l=aulas.filter(a=>a.data===k&&a.id!==ignorar&&ativa(a));if(!l.length)return null;return{st:l.some(a=>status(a)==='aprovada')?'aprovada':'pendente',aulas:l}}
const ROTD={aprovada:'Reservada',pendente:'Em avaliação'};
function podeSolicitar(k){const bl=bloqueio(k);if(somenteLeitura||ocupacaoDia(k))return false;if(!dono&&k<hojeIso)return false;if(!bl)return true;if(bl.tipoB==='fer')return false;return dono}
function msgOcupada(o){return o.st==='aprovada'?'Esta data já tem uma prática agendada e aprovada. Escolha outra data.':'Esta data já tem uma prática agendada, em avaliação pela coordenação. Escolha outra data.'}
function renderCal(){
 $('mes').textContent=cap(fmtMes.format(ver));
 const ini=new Date(ver.getFullYear(),ver.getMonth(),1-ver.getDay());
 let h='';
 for(let i=0;i<42;i++){
  const d=new Date(ini);d.setDate(ini.getDate()+i);
  const k=iso(d),lst=doDia(k).filter(a=>ativa(a)),out=d.getMonth()!==ver.getMonth(),bl=bloqueio(k);
  if(i===35&&out)break;
  const oc=bl?.tipoB==='fer'?null:ocupacaoDia(k);
  const dgL=bl?.tipoB==='fer'?[]:descongelando(k),dgS=dgL.length?(dgL.some(e=>e.st==='aprovada')?'aprovada':'pendente'):'';
  const cls=[out?'out':'',k===hojeIso?'hoje':'',k===sel?'sel':'',bl?'b-'+bl.tipoB:'',bl?.tipoB==='fer'?'fer':'',bl?.tipoB==='con'?'con':'',bl?.tipoB==='prv'?'prv':'',dgS&&!oc?'descg'+(dgS==='pendente'?' descg-p':''):'',oc?(oc.st==='aprovada'?'res-ok':'res-pend'):''].join(' ');
  let corpo='';
  corpo+=bl?.tipoB==='fer'?`<span class="fn">${esc(bl.nome)}</span>`:(bl?.tipoB==='con'&&!oc?'<span class="cn">Sob consulta</span>':bl?.tipoB==='prv'&&!oc?`<span class="pv">${esc(bl.nome)}</span>`:'');
  if(dgS&&!oc)corpo+=`<span class="dg${dgS==='pendente'?' p':''}" title="${dgS==='pendente'?'Peças possivelmente em descongelamento (em avaliação)':'Algumas peças em descongelamento'}">${SNOW}<span>${dgS==='pendente'?'Descong.?':'Descong.'}</span></span>`;
  if(oc){const a=oc.aulas.find(x=>status(x)===oc.st)||oc.aulas[0];corpo+=`<span class="rl s-${oc.st}">${ICO[oc.st]}<span>${ROTD[oc.st]}</span></span><span class="ct">${esc(a.inicio)} · ${esc(a.pratica)}</span>`;if(oc.aulas.some(x=>x.cancelPedidoEm))corpo+='<span class="cp">Cancelamento solicitado</span>'}
  const canc=dono?doDia(k).filter(a=>status(a)==='cancelada'):[];
  if(canc.length&&!oc&&bl?.tipoB!=='fer')corpo+=`<span class="cx" title="${esc(canc.map(a=>a.pratica+' ('+a.inicio+')').join('; '))}">${ICO.cancelada}<span>Cancelada</span></span>`;
  const lab=cap(fmtDia.format(d))+(bl?', '+bl.nome:'')+(dgS&&!oc?', peças em descongelamento':'')+(oc?', '+(oc.st==='aprovada'?'data reservada':'data em avaliação pela coordenação'):'')+(canc.length?', aula cancelada neste dia':'');
  h+=`<button data-d="${k}" class="${cls}" aria-label="${esc(lab)}"><span class="n">${d.getDate()}</span>${corpo}${lst.length||canc.length?`<span class="dots">${[...new Set([...lst,...canc].map(status))].map(st=>`<i class="s-${st}"></i>`).join('')}</span>`:(bl?'<span class="dot"></span>':'')}</button>`;
 }
 $('grid').innerHTML=h;
}
function renderDia(){
 const d=fromIso(sel),lst=doDia(sel).filter(a=>ativa(a)),bl=bloqueio(sel),sd=PL.semestreDe(sel);
 $('deye').textContent=bl?bl.tipo:(sel===hojeIso?'Hoje · ':'')+sd.sem+'º semestre de '+sd.ano;
 $('dtit').textContent=cap(fmtDia.format(d));
 $('dsub').textContent=bl?.tipoB==='fer'?'Agendamento bloqueado neste dia':lst.length?`${lst.length} aula${lst.length>1?'s':''} neste dia`:'Nenhuma aula neste dia';
 const c=$('dcorpo');const oc=bl?.tipoB==='fer'?null:ocupacaoDia(sel);
 c.innerHTML=bl?.tipoB==='fer'?`<div class="bloq"><strong>${esc(bl.nome)}</strong><span>Não é possível agendar aulas em feriados e pontos facultativos. Escolha outra data.</span></div>`
  :bl?.tipoB==='prv'&&!oc?`<div class="bloq prv-msg"><strong>Período de provas · ${esc(bl.nome)}</strong><span>Não há aulas práticas nesta data, conforme o calendário acadêmico.${dono?' Como coordenação, você pode registrar a aula mesmo assim.':' Escolha outra data.'}</span></div>`
  :bl?.tipoB==='con'&&!oc?`<div class="bloq con-msg"><strong>Segunda-feira: agendamento sob consulta</strong><span>${MSG_SEG}${dono?' Como coordenação, você pode registrar a aula mesmo assim.':''}</span></div>`:'';
 {const dgL=bl?.tipoB==='fer'||oc?[]:descongelando(sel);
  if(dgL.length){const grp=st=>{const m=new Map();for(const e of dgL.filter(x=>x.st===st)){if(!m.has(e.aula.id))m.set(e.aula.id,{a:e.aula,c:[]});m.get(e.aula.id).c.push(e.codigo)}return[...m.values()]};
   const ap=grp('aprovada'),pe=grp('pendente');
   c.innerHTML+=`<div class="bloq desc-msg"><strong>${SNOW} Peças em descongelamento neste dia</strong>${ap.length?`<span><b>Bloqueadas:</b> ${ap.map(g=>`${esc(g.c.join(', '))} (para ${esc(aulaTxt(g.a))})`).join('; ')}.</span>`:''}${pe.length?`<span class="dp"><b>Em avaliação:</b> ${pe.map(g=>`${esc(g.c.join(', '))} (para ${esc(aulaTxt(g.a))})`).join('; ')}. Se a coordenação aprovar essa solicitação, estas peças estarão descongelando nesta data.</span>`:''}<span>As demais peças da unidade seguem livres para agendamento.</span></div>`}}
 if(oc)c.innerHTML+=`<div class="bloq res-msg s-${oc.st}"><strong>${ICO[oc.st]}${oc.st==='aprovada'?'Data reservada':'Data em avaliação pela coordenação'}</strong><span>Já existe uma prática agendada neste dia. É possível apenas uma prática por dia${dono?'.':': escolha outra data.'}</span></div>`;
 if(lst.length)c.insertAdjacentHTML('beforeend','<ul class="lista">'+lst.map(a=>{const st=status(a);
  return`<li><button class="item" data-id="${esc(a.id)}"><span class="hr">${esc(a.inicio)}<small>até ${esc(a.fim)}</small></span><span><strong>${esc(a.pratica)}</strong><span class="m">${[a.professor,PL.CICLOS[a.ciclo]||a.ciclo,a.turma].filter(Boolean).map(esc).join(' · ')}</span>${dono&&txtTurma(a)?`<span class="m">${esc(txtTurma(a))}</span>`:''}${a.pecas.length?`<span class="pcs">${a.pecas.map(q=>`<span title="${esc(q.segmento)}">${esc(q.codigo)}</span>`).join('')}</span>`:''}<span style="display:block;margin-top:8px">${badge(st)}${a.cancelPedidoEm?' <span class="badge cpd">Cancelamento solicitado</span>':''}</span>${!dono&&!somenteLeitura&&!a.cancelPedidoEm?'<span class="m pc-hint">É a sua aula? Clique aqui para solicitar o cancelamento.</span>':''}</span></button></li>`}).join('')+'</ul>');
 else if(!bl)c.insertAdjacentHTML('beforeend','<p class="vazio">Dia livre para agendamento.</p>');
 if(dono){const canc=doDia(sel).filter(a=>status(a)==='cancelada');
  if(canc.length)c.insertAdjacentHTML('beforeend',`<div class="cancs"><p class="sec">Lembrete: aula${canc.length>1?'s':''} cancelada${canc.length>1?'s':''} neste dia</p><ul>${canc.map(a=>`<li><span class="hr">${esc(a.inicio)}<small>até ${esc(a.fim)}</small></span><span><strong>${esc(a.pratica)}</strong><span class="m">${[a.professor,PL.CICLOS[a.ciclo]||a.ciclo,a.turma].filter(Boolean).map(esc).join(' · ')}</span><span class="m">${badge('cancelada')}${a.canceladoEm?' em '+esc(ddmm(String(a.canceladoEm).slice(0,10))):''}${a.cancelMotivo?' · '+esc(a.cancelMotivo):''}</span>${a.cancelPedidoMotivo&&!a.cancelMotivo.includes(a.cancelPedidoMotivo)?`<span class="m">Pedido do professor: ${esc(a.cancelPedidoMotivo)}</span>`:''}</span></li>`).join('')}</ul></div>`)}
 $('nova').hidden=somenteLeitura;$('nova').disabled=!podeSolicitar(sel);
 $('nova').textContent=oc?(oc.st==='aprovada'?'Data já reservada':'Data em avaliação'):bl?.tipoB==='fer'?'Agendamento bloqueado':bl?.tipoB==='prv'?(dono?'Registrar aula (coordenação)':'Período de provas'):bl?.tipoB==='con'?(dono?'Registrar aula (coordenação)':'Agendamento sob consulta'):(dono?'Registrar aula neste dia':'Solicitar aula neste dia');
 const base=iso(new Date(ver.getFullYear(),ver.getMonth(),1));
 const todos=[...Object.entries(feriadosDo(ver.getFullYear())),...Object.entries(feriadosDo(ver.getFullYear()+1))].filter(([k])=>k>=base).sort().slice(0,5);
 $('lprof').hidden=!(dono&&!modoProf);$('lprofurl').textContent=LINK_PROF;
 $('proxfer').innerHTML=todos.map(([k,f])=>`<li><time datetime="${k}">${esc(fmtCurto.format(fromIso(k)).replace('.',''))}</time><span>${esc(f.nome)}<em>${esc(f.tipo)}</em></span></li>`).join('');
}
$('grid').addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(!b)return;
 const d=b.dataset.d;if(fromIso(d).getMonth()!==ver.getMonth()){ver=fromIso(d);ver.setDate(1)}
 sel=d;renderTudo();
 const bl=bloqueio(d),oc=bl?.tipoB==='fer'?null:ocupacaoDia(d);
 if(bl?.tipoB==='fer')toast(bl.nome+': agendamento bloqueado.');
 else if(oc)toast(msgOcupada(oc));
 else if(!dono&&d<hojeIso)toast('Esta data já passou.');
 else if(bl?.tipoB==='prv'&&!dono)toast(bl.nome+': '+MSG_PRV);
 else if(bl?.tipoB==='con'&&!dono)toast('Segunda-feira: '+MSG_SEG);
 else if(!somenteLeitura)abrir()});
$('dcorpo').addEventListener('click',e=>{const b=e.target.closest('.item');if(!b)return;if(dono){abrir(b.dataset.id);return}
 if(somenteLeitura)return;const a=aulas.find(x=>x.id===b.dataset.id);if(!a||!ativa(a))return;
 if(a.cancelPedidoEm){toast('O cancelamento desta aula já foi solicitado e está em avaliação pela coordenação.');return}
 abrirPedidoCanc(a.id)});
$('nova').addEventListener('click',()=>abrir());
$('ant').addEventListener('click',()=>{ver.setMonth(ver.getMonth()-1);renderTudo()});
$('prox').addEventListener('click',()=>{ver.setMonth(ver.getMonth()+1);renderTudo()});
$('hoje').addEventListener('click',()=>{ver=new Date();ver.setDate(1);sel=hojeIso;renderTudo()});
document.addEventListener('keydown',e=>{if(view!=='cal'||$('agenda').hidden||document.querySelector('dialog[open]')||e.target.closest('input,select,textarea'))return;
 if(e.key==='ArrowLeft')$('ant').click();if(e.key==='ArrowRight')$('prox').click()});

/* ---------- Solicitação de aula ---------- */
opts($('fciclo'),[['','Selecione o ciclo'],...Object.entries(PL.CICLOS)]);$('fciclo').options[0].disabled=true;
function abrir(id){
 const a=id?aulas.find(x=>x.id===id):null;
 if(!a&&!podeSolicitar(sel)){const bl=bloqueio(sel),oc=ocupacaoDia(sel);toast(oc?msgOcupada(oc):bl?.tipoB==='prv'?bl.nome+': '+MSG_PRV:bl?.tipoB==='con'?'Segunda-feira: '+MSG_SEG:bl?bl.nome+': agendamento bloqueado.':'Você está em modo de visualização.');return}
 editId=id||null;fAnt=a;delArmado=false;fData=a?a.data:sel;fLer=!!a&&!dono;
 $('ftit').textContent=a?(dono?'Solicitação de aula':'Aula agendada'):(dono?'Registrar aula':'Solicitar aula');
 const sdF=PL.semestreDe(fData);
 $('fdata').textContent=cap(fmtDia.format(fromIso(fData)))+' · '+uni.nome+' · '+sdF.sem+'º semestre';
 $('fprof').value=a?a.professor:(ls.get('idomed-prof')||'');$('ftel').value=a?a.telefone:(ls.get('idomed-tel')||'');
 $('fciclo').value=a?.ciclo||ls.get('idomed-ciclo')||'';$('fturma').value=a?a.turma:(ls.get('idomed-turma')||'');
 $('fini').value=a?a.inicio:'';$('ffim').value=a?a.fim:'';
 $('falunos').value=a?.alunos||'';$('fcond').value=a?.conducao||'';$('fgrupos').value=a?.grupos||'';$('fporg').value=a?.porGrupo||'';atualizaGrupos();
 fPassos=a?[...a.passos]:[];fOutra=!!a?.praticaOutra;$('foutra').value=a?.praticaOutra||'';
 fSel=new Set((a?.pecas||[]).map(q=>q.id));fToque=!!a;
 renderForm();
 $('ferr').style.color=fLer?'var(--mute)':'';
 $('ferr').textContent=fLer?(a.cancelPedidoEm?`${ROT[status(a)][1]}. Cancelamento solicitado: aguardando a decisão da coordenação.`:`${ROT[status(a)][1]}. Para cancelar, use “Solicitar cancelamento”. Para alterar, fale com a coordenação.`)
  :(a&&a.cancelPedidoEm?`O professor pediu o cancelamento: ${a.cancelPedidoMotivo||'sem motivo informado'}. Decida na aba Aprovações → Cancelamentos.`:(a&&status(a)==='aprovada'?'Atenção: alterar uma aula aprovada faz ela voltar para aprovação.':''));
 $('fcanc').hidden=!a||somenteLeitura||!ativa(a)||(fLer&&!!a.cancelPedidoEm);$('fcanc').textContent=dono?'Cancelar aula':'Solicitar cancelamento';
 $('fdel').hidden=!a||somenteLeitura||fLer;$('fdel').textContent='Excluir';
 $('fok').textContent=a?'Salvar alterações':(dono?'Registrar aula':'Solicitar');$('fok').hidden=somenteLeitura||fLer;
 $('fcan').textContent=fLer||a?'Fechar':'Cancelar';
 for(const i of $('form').querySelectorAll('input,select'))i.disabled=somenteLeitura||fLer;
 $('dlg').showModal();
 (a?$('fini'):($('fprof').value?($('fciclo').value?$('fturma'):$('fciclo')):$('fprof'))).focus();
}
let fToque=false;/* o professor já mexeu na seleção de peças? */
let fPassos=[],fOutra=false;/* práticas marcadas no formulário (uma ou mais) e a "Outra prática" */
const nomesPassos=ps=>ps.map(s=>PL.PASSOS[s]?.nome||s);
function renderForm(){
 const sd=PL.semestreDe(fData),ciclo=$('fciclo').value,disp=ciclo?passosDisponiveis(sd,ciclo):new Map();
 const ordemP=Object.keys(PL.PASSOS);const lista=[...disp.keys()].sort((a,b)=>PL.PASSOS[a].rank-PL.PASSOS[b].rank||ordemP.indexOf(a)-ordemP.indexOf(b));
 for(const s of fPassos)if(!disp.has(s)&&PL.PASSOS[s])lista.unshift(s);
 fPassos=fPassos.filter(s=>lista.includes(s));
 const dup=n=>lista.filter(x=>PL.PASSOS[x].nome===n).length>1;
 const dis=somenteLeitura||fLer?' disabled':'';
 $('fpassos').innerHTML=!ciclo?'<p class="pvazio">Escolha primeiro o ciclo.</p>'
  :(lista.length?'':`<p class="pvazio">Nenhuma prática do plano para este ciclo no ${sd.sem}º semestre.</p>`)
  +lista.map(s=>{const P=PL.PASSOS[s];return`<label class="pr${fPassos.includes(s)?' on':''}"><input type="checkbox" value="${esc(s)}"${fPassos.includes(s)?' checked':''}${dis}><span><b>${esc(P.nome)}${dup(P.nome)?` <em>(${esc(P.curto)})</em>`:''}</b><small>${P.fmt==='H'?'hands-on':'demonstrativa'} · ${esc(PL.ETAPAS[P.rank]||'')}${dono?` · ${P.meta}% por peça`:''}</small></span></label>`}).join('')
  +`<label class="pr outra${fOutra?' on':''}"><input type="checkbox" value="${OUTRA}"${fOutra?' checked':''}${dis}><span><b>Outra prática (não está na lista)</b><small>escreva o nome; todas as peças da unidade aparecem</small></span></label>`;
 $('foutrawrap').hidden=!fOutra;
 const n=fPassos.length+(fOutra?1:0);
 $('fpcnt').textContent=n?`${n} selecionada${n>1?'s':''}`:'nenhuma selecionada';
 const P=fPassos.length===1?PL.PASSOS[fPassos[0]]:null;
 $('fdica').innerHTML=fOutra?'Prática fora da lista: escreva o nome acima. Todas as peças da unidade aparecem abaixo; a coordenação avalia na aprovação.'
  :P?`${FMT(P.fmt)} Etapa: ${esc(PL.ETAPAS[P.rank]||'')}${dono?` · desgaste previsto ${P.meta}% por peça`:''}${P.reveza?' · demonstração em 1 MMSS e 1 MMII, revezados entre os semestres':''}`
  :fPassos.length>1?`${fPassos.length} práticas no mesmo dia. As peças indicadas são as do traçado de cada prática.`:'';
 renderFormPecas();
}
const grupoSeg=p=>/torso/i.test(p.segmento)?'torso':/cabe/i.test(p.segmento)?'cabeca':/membro/i.test(p.segmento)?'membro':'outro';
function renderFormPecas(){
 const ps=fPassos,sd=PL.semestreDe(fData);
 if(!ps.length&&!fOutra){$('fplist').innerHTML=`<p class="pvazio">${$('fciclo').value?'Marque a prática (ou as práticas) para ver as peças do traçado.':'Escolha o ciclo e a prática para ver as peças.'}</p>`;contar();renderAvisos();return}
 const libTodas=p=>ps.every(s=>liberada(p,s));
 const doTracado=[...new Set(ps.flatMap(s=>pecasDoPasso(s,sd).map(p=>p.id)))].filter(id=>dono||libTodas(pecas.find(p=>p.id===id)));
 if(!fToque&&!fAnt)fSel=new Set(ps.flatMap(s=>sugestao(s,sd,fData,editId)).filter(id=>dono||libTodas(pecas.find(p=>p.id===id))));
 else if(!fToque&&fAnt&&!fSel.size)fSel=new Set(ps.flatMap(s=>sugestao(s,sd,fData,editId)));
 const card=p=>{const pa=papelDe(p.id),ant=antesDe(p.id,fData,editId),meus=passosDaPeca(p.id,ps,sd.sem),atual=PL.desgaste(pa,ant),novo=PL.desgaste(pa,[...ant,...meus.map(s=>({s,sem:sd.sem}))]),livre=pecaLivre(p,fData);
  const dd=descDaPeca(p.id,fData,editId),travada=!dono&&(!livre||dd.aprov.length>0)&&!fSel.has(p.id);
  const tag=dd.aprov.length?`<small class="tg dz">${SNOW} Em descongelamento nesta data${dono?' (aula aprovada de '+esc(ddmm(dd.aprov[0].aula.data))+')':''}</small>`:dd.pend.length?`<small class="tg dzp">${SNOW} Possível descongelamento (depende da aprovação)</small>`:'';
  return`<label class="pc${!livre||dd.aprov.length?' ind':''}"><input type="checkbox" value="${esc(p.id)}"${fSel.has(p.id)?' checked':''}${somenteLeitura||fLer||travada?' disabled':''}><span class="ilu">${ilu(p.segmento)}</span><span><b>${esc(p.codigo)}${dono?`<span class="pp">${esc(PL.PAPEIS[pa].nome)}</span>`:''}</b><small>${esc(p.segmento)} · ${esc(p.sexo)}${livre?'':' · indisponível nesta data'}</small>${dono&&ps.length?`<small>desgaste ${atual}% → ${novo}%</small>`:''}</span>${tag}</label>`};
 const ord=(a,b)=>PL.ORDEM_PAPEIS.indexOf(papelDe(a.id))-PL.ORDEM_PAPEIS.indexOf(papelDe(b.id))||a.codigo.localeCompare(b.codigo);
 const tr=pecas.filter(p=>doTracado.includes(p.id)).sort(ord);
 if(fOutra){
  /* com "Outra prática": todas as peças da unidade aparecem, as do traçado primeiro */
  const nomeG={torso:'Torsos',cabeca:'Cabeças',membro:'Membros',outro:'Outras peças'};
  const resto=pecas.filter(p=>!doTracado.includes(p.id)&&(dono||libTodas(p)));
  $('fplist').innerHTML=(tr.length?`<p class="pgrp">${dono?'Previstas no traçado das práticas marcadas':'Peças indicadas para as práticas marcadas'}</p>`+tr.map(card).join(''):'')
   +['torso','cabeca','membro','outro'].map(g=>{const l=resto.filter(p=>grupoSeg(p)===g).sort((a,b)=>a.codigo.localeCompare(b.codigo));return l.length?`<p class="pgrp">${nomeG[g]}</p>`+l.map(card).join(''):''}).join('')
   ||'<p class="pvazio">Nenhuma peça cadastrada nesta unidade.</p>';
  contar();renderAvisos();return}
 const tipos=new Set(doTracado.map(id=>PL.PAPEIS[papelDe(id)].tipo));if(!tipos.size)tipos.add('torso');
 const outras=pecas.filter(p=>!doTracado.includes(p.id)&&libTodas(p)&&(fSel.has(p.id)||(['torso','membro','cabeca','outro'].includes(PL.PAPEIS[papelDe(p.id)].tipo)&&(tipos.has(PL.PAPEIS[papelDe(p.id)].tipo)||papelDe(p.id)==='RES'))));
 const naoLib=dono?pecas.filter(p=>!doTracado.includes(p.id)&&!outras.includes(p)&&!libTodas(p)&&(fSel.has(p.id)||ps.some(s=>PL.temPasso(papelDe(p.id),sd.sem,s)))):[];
 const umaP=ps.length===1;
 $('fplist').innerHTML=(tr.length?`<p class="pgrp">${dono?(umaP?'Previstas no traçado para esta prática':'Previstas no traçado das práticas marcadas'):(umaP?'Peças indicadas para esta prática':'Peças indicadas para as práticas marcadas')}</p>`+tr.map(card).join(''):`<p class="pvazio">Nenhuma peça desta unidade está indicada para ${umaP?'esta prática':'estas práticas'} no ${sd.sem}º semestre.</p>`)
  +(outras.length?`<p class="pgrp">${dono?'Outras peças (fora do traçado: a solicitação vai com aviso)':'Outras peças da unidade'}</p>`+outras.sort(ord).map(card).join(''):'')
  +(naoLib.length?`<p class="pgrp">Não liberadas por você para alguma das práticas (os professores não veem)</p>`+naoLib.sort(ord).map(card).join(''):'');
 contar();renderAvisos();
}
function contar(){const n=fSel.size;$('fpcount').textContent=n?`${n} selecionada${n>1?'s':''}`:'nenhuma selecionada'}
function renderAvisos(){
 const box=$('favs');
 if((!fPassos.length&&!fOutra)||fLer||!dono){box.hidden=true;return}
 const av=avisosAula(fData,fPassos,fOutra,[...fSel],editId,$('fini').value);
 box.hidden=false;box.className='avs'+(av.length?'':' ok');
 box.innerHTML=av.length?`<strong>Atenção: esta solicitação foge do plano</strong><ul>${av.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<strong>${ICO.aprovada} Dentro do plano: ordem do traçado e desgaste conferidos.</strong>`;
}
$('fini').addEventListener('change',()=>{if($('dlg').open)renderAvisos()});
$('fciclo').addEventListener('change',()=>{fPassos=[];fOutra=false;fToque=false;renderForm()});
$('fpassos').addEventListener('change',e=>{const i=e.target;if(i.type!=='checkbox')return;
 if(i.value===OUTRA){fOutra=i.checked;if(fOutra)setTimeout(()=>$('foutra').focus(),0)}
 else{fPassos=i.checked?[...fPassos,i.value]:fPassos.filter(x=>x!==i.value)}
 fToque=false;renderForm();$('ferr').textContent=''});
$('fplist').addEventListener('change',e=>{const i=e.target;if(i.type!=='checkbox')return;fToque=true;
 if(i.checked)fSel.add(i.value);else fSel.delete(i.value);contar();renderAvisos();if(fSel.size)$('ferr').textContent=''});
$('form').addEventListener('submit',async e=>{
 e.preventDefault();if(fLer)return;
 $('ferr').style.color='';
 const v={professor:$('fprof').value.trim(),telefone:$('ftel').value.trim(),ciclo:$('fciclo').value,turma:$('fturma').value.trim(),inicio:$('fini').value,fim:$('ffim').value,passo:fPassos.length||fOutra?'ok':'',alunos:+$('falunos').value||0,conducao:$('fcond').value,grupos:+$('fgrupos').value||0,porGrupo:+$('fporg').value||0};
 if(!praticam(v.conducao)){v.grupos=0;v.porGrupo=0}
 const outra=fOutra,nomeOutra=$('foutra').value.trim().replace(/\s+/g,' '),passosS=[...fPassos];
 if(outra&&!nomeOutra){$('ferr').textContent='Escreva qual prática você vai realizar.';$('foutra').focus();return}
 if(outra&&nomeOutra.length>140){$('ferr').textContent='O nome da prática ficou longo demais (até 140 caracteres).';$('foutra').focus();return}
 if(passosS.length>10){$('ferr').textContent='Marque no máximo 10 práticas por aula.';return}
 const passoS=passosS[0]||'',praticaS=[...nomesPassos(passosS),...(outra?[nomeOutra]:[])].join(' + ');
 const falta=[['professor','Preencha o nome do professor.'],['ciclo','Selecione o ciclo.'],['turma','Informe a turma.'],['inicio','Preencha o horário de início.'],['fim','Preencha o horário de término.'],['passo','Marque ao menos uma prática.']].find(([k])=>!v[k]);
 if(falta){$('ferr').textContent=falta[1];return}
 if(v.fim<=v.inicio){$('ferr').textContent='O término precisa ser depois do início.';return}
 if(!dono||v.alunos||v.conducao){
  if(!(v.alunos>=1&&v.alunos<=300)){$('ferr').textContent='Informe quantos alunos tem a turma (1 a 300).';$('falunos').focus();return}
  if(!v.conducao){$('ferr').textContent='Informe como será a aula: só demonstração ou com prática dos alunos.';$('fcond').focus();return}
  if(praticam(v.conducao)&&!(v.grupos>=1&&v.grupos<=50&&v.porGrupo>=1&&v.porGrupo<=100)){$('ferr').textContent='Informe quantos grupos e quantos alunos por grupo.';$('fgrupos').focus();return}
 }
 {const dg=v.telefone.replace(/\D/g,'');if((!dono||dg)&&(dg.length<10||dg.length>13)){$('ferr').textContent='Informe o WhatsApp com DDD, por exemplo (21) 99999-9999.';$('ftel').focus();return}}
 if(!fSel.size){$('ferr').textContent='Selecione ao menos uma peça para a aula.';return}
 if(!dono){const bad=[...fSel].map(id=>pecas.find(p=>p.id===id)).filter(p=>p&&(descDaPeca(p.id,fData,editId).aprov.length||!passosS.every(s=>liberada(p,s))));
  if(bad.length){$('ferr').textContent=`${bad.map(p=>p.codigo).join(', ')}: ${bad.length>1?'estas peças não estão disponíveis':'esta peça não está disponível'} para esta data ou prática. Escolha outra.`;return}}
 {const oc=ocupacaoDia(fData,editId);if(oc){$('ferr').textContent=msgOcupada(oc);return}}
 if(!fAnt&&!podeSolicitar(fData)){$('ferr').textContent='Esta data está bloqueada para agendamento.';return}
 const agora=new Date().toISOString(),sdS=PL.semestreDe(fData);
 const avisos=[...avisosAula(fData,passosS,outra,[...fSel],editId,v.inicio),...avisosTurma({...v,passos:passosS,pecas:[...fSel]})];
 const pcs=[...fSel].map(id=>{const p=pecas.find(x=>x.id===id);return{id,codigo:p?.codigo||'',segmento:p?.segmento||'',papel:papelDe(id)}});
 ls.set('idomed-prof',v.professor);ls.set('idomed-tel',v.telefone);ls.set('idomed-ciclo',v.ciclo);ls.set('idomed-turma',v.turma);
 $('fok').disabled=true;
 try{
  let r;
  if(dono){
   const row={unidade_id:uni.id,data:fData,inicio:v.inicio,fim:v.fim,professor:v.professor,telefone:v.telefone,ciclo:v.ciclo,turma:v.turma,passo:passoS,passos:passosS,pratica:praticaS,pratica_outra:outra?nomeOutra:'',...(outra&&nomeOutra!==fAnt?.praticaOutra?{outra_decidida:false}:{}),janela:sdS.chave,pecas:pcs,avisos,alunos:v.alunos||null,conducao:v.conducao,grupos:v.grupos||null,por_grupo:v.porGrupo||null,atualizado_em:agora};
   r=editId?await sb.from('aulas').update(row).eq('id',editId):await sb.from('aulas').insert({...row,status:'aprovada',decidido_em:agora});
  }else{
   r=await sb.rpc('solicitar_aula',{p_unidade:uni.id,p_data:fData,p_inicio:v.inicio,p_fim:v.fim,p_professor:v.professor,p_ciclo:v.ciclo,p_turma:v.turma,p_passo:passoS,p_passos:passosS,p_outra:outra?nomeOutra:'',p_pratica:praticaS,p_pecas:pcs,p_avisos:avisos,p_telefone:v.telefone,p_alunos:v.alunos,p_conducao:v.conducao,p_grupos:v.grupos||null,p_por_grupo:v.porGrupo||null});
  }
  if(r.error)throw r.error;
  $('dlg').close();toast(dono?(editId?'Aula atualizada.':'Aula registrada e aprovada.'):'Solicitação enviada. Aguarde a aprovação da coordenação.');
  carregarDados();
 }catch(err){$('ferr').textContent=msgErro(err)}
 finally{$('fok').disabled=false}
});
$('fcan').addEventListener('click',()=>$('dlg').close());
$('fcanc').addEventListener('click',()=>{const id=editId;$('dlg').close();if(dono)abrirDecisao(id,'cancelada');else abrirPedidoCanc(id)});
/* professor: pedido de cancelamento (confere o WhatsApp do pedido; a coordenação decide) */
let pcId=null;
function abrirPedidoCanc(id){const a=aulas.find(x=>x.id===id);if(!a)return;pcId=id;
 $('pcsub').textContent=`${a.pratica} · ${cap(fmtDia.format(fromIso(a.data)))} · ${a.inicio}–${a.fim}`;
 $('pctel').value=ls.get('idomed-tel')||'';$('pcmot').value='';$('pcerr').textContent='';$('dpc').showModal();($('pctel').value?$('pcmot'):$('pctel')).focus()}
$('pccan').addEventListener('click',()=>$('dpc').close());
$('pcform').addEventListener('submit',async e=>{e.preventDefault();
 const tel=$('pctel').value.trim(),mot=$('pcmot').value.trim(),dg=tel.replace(/\D/g,'');
 if(dg.length<10||dg.length>13){$('pcerr').textContent='Informe o WhatsApp com DDD, o mesmo usado no pedido da aula.';$('pctel').focus();return}
 if(!mot){$('pcerr').textContent='Conte para a coordenação o motivo do cancelamento.';$('pcmot').focus();return}
 $('pcok').disabled=true;
 try{const r=await sb.rpc('pedir_cancelamento',{p_aula:pcId,p_telefone:tel,p_motivo:mot});if(r.error)throw r.error;
  ls.set('idomed-tel',tel);$('dpc').close();toast('Pedido de cancelamento enviado. A coordenação vai avaliar e responder pelo WhatsApp.');carregarDados()}
 catch(err){$('pcerr').textContent=msgErro(err)}finally{$('pcok').disabled=false}
});
function atualizaGrupos(){
 const pr=praticam($('fcond').value);$('fgrp').hidden=!pr;
 const al=+$('falunos').value,g=+$('fgrupos').value,pg=+$('fporg').value,d=$('fgrpdica');
 if(pr&&g&&pg){d.hidden=false;const t=g*pg;d.textContent=`${g} grupo${g>1?'s':''} × ${pg} aluno${pg>1?'s':''} = ${t} alunos`+(al&&t!==al?` · a turma tem ${al}: confira os números.`:'.');d.style.color=al&&t!==al?'var(--pend)':''}
 else d.hidden=true;
}
for(const id of ['fcond','falunos','fgrupos','fporg'])$(id).addEventListener('input',atualizaGrupos);
$('fcond').addEventListener('change',atualizaGrupos);
$('fdel').addEventListener('click',async()=>{
 if(!delArmado){delArmado=true;$('fdel').textContent='Confirmar exclusão';return}
 try{
  const r=await sb.from('aulas').delete().eq('id',editId);if(r.error)throw r.error;
  $('dlg').close();toast('Aula excluída.');carregarDados();
 }catch(e){$('ferr').textContent='Não foi possível excluir agora.'}
});

/* ---------- Aprovações (somente a coordenação) ---------- */
function renderAprov(){
 const cont={pendente:0,cancelamento:0,aprovada:0,recusada:0,cancelada:0};for(const a of aulas){cont[status(a)]++;if(ativa(a)&&a.cancelPedidoEm)cont.cancelamento++}
 const pl=(n,u,p)=>`${n} ${n===1?u:p}`;
 $('arsumo').textContent=[pl(cont.pendente,'pendente','pendentes'),cont.cancelamento?pl(cont.cancelamento,'pedido de cancelamento','pedidos de cancelamento'):'',pl(cont.aprovada,'aprovada','aprovadas'),pl(cont.recusada,'recusada','recusadas'),cont.cancelada?pl(cont.cancelada,'cancelada','canceladas'):''].filter(Boolean).join(' · ');
 for(const b of $('afilt').children){const f=b.dataset.f;b.classList.toggle('on',f===aFiltro);b.setAttribute('aria-pressed',f===aFiltro);b.textContent={pendente:'Pendentes',cancelamento:'Cancelamentos',aprovada:'Aprovadas',recusada:'Recusadas',cancelada:'Canceladas'}[f]+(cont[f]?' · '+cont[f]:'');b.classList.toggle('alerta',f==='cancelamento'&&cont.cancelamento>0)}
 const lst=aulas.filter(a=>aFiltro==='cancelamento'?ativa(a)&&a.cancelPedidoEm:status(a)===aFiltro).sort((a,b)=>(a.data+a.inicio).localeCompare(b.data+b.inicio));
 $('areqs').innerHTML=lst.length?lst.map(a=>{const d=fromIso(a.data),st=status(a),P=PL.PASSOS[a.passo],sdA=PL.semestreDe(a.data);
  const outros=aulas.filter(o=>o.id!==a.id&&o.data===a.data&&ativa(o));
  const cAp=outros.filter(o=>status(o)==='aprovada'),cPe=outros.filter(o=>status(o)==='pendente');
  const desc=o=>`${esc(o.pratica)} (${esc(o.inicio)}–${esc(o.fim)}, ${esc(o.professor)})`;
  const av=ativa(a)&&aFiltro!=='cancelamento'?[...avisosAula(a.data,a.passos,!!a.praticaOutra,a.pecas.map(q=>q.id),a.id,a.inicio),...avisosTurma(a)]:[];
  const bloqApr=aFiltro==='pendente'&&cAp.length>0;
  const pcs=a.pecas.map(q=>{const p=pecas.find(x=>x.id===q.id);const pa=papelDe(q.id);const ant=antesDe(q.id,a.data,a.id);const des=p&&a.passos.length?`${PL.desgaste(pa,ant)}→${PL.desgaste(pa,[...ant,...passosDaPeca(q.id,a.passos,sdA.sem).map(s=>({s,sem:sdA.sem}))])}%`:'';
   return`<span title="${esc(q.segmento)}">${esc(q.codigo)} · ${esc(PL.PAPEIS[pa]?.nome||'')}${des?' · '+des:''}</span>`}).join('');
  return`<li class="req s-${st}"><div class="dt"><strong>${d.getDate()}</strong><span>${esc(fmtMesC.format(d).replace(/\./g,''))}</span></div>
  <div><h3>${esc(a.pratica)}${a.passos.length===1&&P?' '+FMT(P.fmt):''}${a.passos.length>1?` <span class="fmt d">${a.passos.length+(a.praticaOutra?1:0)} práticas</span>`:''}${a.praticaOutra?' <span class="fmt outra">fora do catálogo</span>':''}</h3><div class="m">${esc(a.inicio)}–${esc(a.fim)} · ${esc(a.professor)}${a.ciclo?' · '+esc(PL.CICLOS[a.ciclo]||a.ciclo):''}${a.turma?' · '+esc(a.turma):''}${' · '+sdA.sem+'º semestre'}</div>
  <div class="tel">WhatsApp: ${a.telefone?esc(a.telefone):'não informado'}</div>
  ${txtTurma(a)?`<div class="tel turma">Turma: ${esc(txtTurma(a))}</div>`:''}
  ${a.pecas.length?`<div class="pcs">${pcs}</div>`:''}
  ${cAp.length&&ativa(a)?`<div class="bad">Já existe aula aprovada neste dia: ${cAp.map(desc).join('; ')}.</div>`:''}
  ${cPe.length&&st==='pendente'?`<div class="alt">Outra solicitação pendente para o mesmo dia: ${cPe.map(desc).join('; ')}. Só uma pode ser aprovada.</div>`:''}
  ${bloqueio(a.data)?.tipoB==='con'?'<div class="alt">Segunda-feira: data sob consulta.</div>':''}
  ${bloqueio(a.data)?.tipoB==='prv'?`<div class="alt">Período de provas (${esc(bloqueio(a.data).nome)}): data bloqueada para os professores.</div>`:''}
  ${bloqueio(a.data)?.tipoB==='fer'?`<div class="alt">Feriado: ${esc(bloqueio(a.data).nome)}.</div>`:''}
  ${av.map(x=>`<div class="alt">${esc(x)}</div>`).join('')}
  ${a.data<hojeIso&&aFiltro==='pendente'?'<div class="alt">A data desta solicitação já passou.</div>':''}
  ${aFiltro==='recusada'&&a.motivo?`<div class="alt" style="color:var(--rec)">Justificativa: ${esc(a.motivo)}</div>`:''}${aFiltro==='aprovada'&&a.motivo?`<div class="alt" style="color:var(--mute)">Observação: ${esc(a.motivo)}</div>`:''}
  ${a.praticaOutra&&!a.outraDecidida&&st!=='recusada'?`<div class="nova-pr"><span><b>Prática nova sugerida pelo professor:</b> “${esc(a.praticaOutra)}”. Incluir na lista geral de práticas?</span><span class="b"><button class="btn" data-naoincl="${esc(a.id)}">Não incluir</button><button class="btn pri" data-incl="${esc(a.id)}">Incluir na lista</button></span></div>`:''}
  ${a.cancelPedidoEm&&ativa(a)?`<div class="cpd-msg"><b>Pedido de cancelamento do professor${/^\d{4}-/.test(String(a.cancelPedidoEm))?' em '+esc(ddmm(String(a.cancelPedidoEm).slice(0,10))):''}:</b> ${esc(a.cancelPedidoMotivo||'sem motivo informado')}</div>`:''}
  ${st==='cancelada'?`<div class="alt" style="color:var(--mute)">Cancelada${a.canceladoEm?' em '+esc(ddmm(String(a.canceladoEm).slice(0,10))):''}${a.cancelMotivo?' · Motivo: '+esc(a.cancelMotivo):''}${a.cancelPedidoMotivo&&!a.cancelMotivo.includes(a.cancelPedidoMotivo)?' · Pedido do professor: '+esc(a.cancelPedidoMotivo):''}</div>`:''}
  ${aFiltro!=='pendente'&&aFiltro!=='cancelamento'&&a.notificadoEm?`<div class="env">${ICO.aprovada} Devolutiva aberta no WhatsApp em ${esc(ddmm(String(a.notificadoEm).slice(0,10)))}</div>`:''}</div>
  <div class="acts">${aFiltro==='cancelamento'?`<button class="btn" data-manter="${esc(a.id)}">Manter aula</button><button class="btn del" data-canc="${esc(a.id)}">Cancelar aula</button>`:aFiltro==='pendente'?`<button class="btn del" data-rec="${esc(a.id)}">Recusar</button><button class="btn pri" data-ok="${esc(a.id)}"${bloqApr?' disabled title="Já existe aula aprovada neste dia"':''}>Aprovar</button>`:`${st==='aprovada'?`<button class="btn del" data-canc="${esc(a.id)}">Cancelar aula</button>`:''}<button class="btn" data-volta="${esc(a.id)}">${st==='cancelada'?'Reativar (volta para pendente)':'Voltar para pendente'}</button>${linkWA(a)?`<a class="btn wa sm" data-wa="${esc(a.id)}" href="${esc(linkWA(a))}" target="_blank" rel="noopener">${a.notificadoEm?'Reenviar':'Enviar'} devolutiva</a>`:''}`}</div></li>`}).join('')
  :`<li class="vz">${{pendente:'Nenhuma solicitação aguardando aprovação.',cancelamento:'Nenhum pedido de cancelamento.',aprovada:'Nenhuma aula aprovada ainda.',recusada:'Nenhuma solicitação recusada.',cancelada:'Nenhuma aula cancelada.'}[aFiltro]}</li>`;
}
/* ---------- Devolutiva por WhatsApp ---------- */
const numWA=t=>{let d=String(t||'').replace(/\D/g,'');if(d.length===10||d.length===11)d='55'+d;return d.length>=12&&d.length<=13?d:''};
/* turma e formato da aula */
const COND={demo:'Só demonstração do professor',pratica:'Os alunos praticam',misto:'Demonstração + prática dos alunos'};
const praticam=c=>c==='pratica'||c==='misto';
function txtTurma(a){
 if(!a.alunos&&!a.conducao)return'';
 return[a.alunos?`${a.alunos} alunos`:'',COND[a.conducao]||'',praticam(a.conducao)&&a.grupos?`${a.grupos} grupo${a.grupos>1?'s':''} de ${a.porGrupo} aluno${a.porGrupo>1?'s':''}`:''].filter(Boolean).join(' · ');
}
function avisosTurma(a){
 const av=[],fm=(a.passos||[]).map(s=>PL.PASSOS[s]?.fmt).filter(Boolean),P=fm.length?{fmt:fm.includes('H')?'H':'D'}:null;if(!a.conducao)return av;
 if(praticam(a.conducao)&&a.grupos&&a.porGrupo&&a.alunos&&a.grupos*a.porGrupo!==a.alunos)av.push(`Grupos: ${a.grupos} × ${a.porGrupo} = ${a.grupos*a.porGrupo} alunos, mas a turma tem ${a.alunos}.`);
 if(praticam(a.conducao)&&P?.fmt==='D')av.push(`O professor pretende que os alunos pratiquem, mas ${fm.length>1?'as práticas estão previstas':'a prática está prevista'} como demonstrativa${fm.length>1?'s':''} no plano.`);
 if(a.conducao==='demo'&&P?.fmt==='H')av.push('Prática prevista como hands-on, mas o professor fará só demonstração.');
 if(praticam(a.conducao)&&a.grupos&&a.pecas?.length&&a.grupos>a.pecas.length)av.push(`${a.grupos} grupos para ${a.pecas.length} peça${a.pecas.length>1?'s':''}.`);
 return av;
}
function msgWA(a,st,texto){
 const dia=cap(new Intl.DateTimeFormat('pt-BR',{weekday:'long'}).format(fromIso(a.data)))+', '+a.data.slice(8,10)+'/'+a.data.slice(5,7)+'/'+a.data.slice(0,4);
 const linhas=[`Olá, ${a.professor}!`,''];
 if(st==='aprovada'){
  linhas.push(`Sua solicitação de aula prática na ${uni.nome} foi APROVADA.`,'',`Data: ${dia}`,`Horário: ${a.inicio} às ${a.fim}`,`${a.passos.length+(a.praticaOutra?1:0)>1?'Práticas':'Prática'}: ${a.pratica}`,`Turma: ${a.turma}`,...(txtTurma(a)?[`Formato: ${txtTurma(a)}`]:[]),'','Peças reservadas:',...a.pecas.map(q=>`• ${q.codigo} – ${q.segmento||'peça'}`));
  if(texto)linhas.push('',`Observação da coordenação: ${texto}`);
 }else if(st==='cancelada'){
  linhas.push(a.cancelPedidoEm?`Seu pedido de cancelamento foi aceito: a aula prática na ${uni.nome} foi CANCELADA.`:`Sua aula prática na ${uni.nome} foi CANCELADA pela coordenação.`,'',`Data: ${dia}`,`Horário: ${a.inicio} às ${a.fim}`,`Prática: ${a.pratica}`,`Turma: ${a.turma}`,'',`Motivo: ${texto||'—'}`,'',`A data foi liberada. Se quiser, faça uma nova solicitação: ${LINK_PROF}`);
 }else if(st==='mantida'){
  linhas.push(`Seu pedido de cancelamento da aula prática na ${uni.nome} não foi aceito: a aula continua ${status(a)==='aprovada'?'confirmada':'em avaliação'}.`,'',`Data: ${dia}`,`Horário: ${a.inicio} às ${a.fim}`,`Prática: ${a.pratica}`,'',`Justificativa: ${texto||'—'}`);
 }else{
  linhas.push(`Sua solicitação de aula prática na ${uni.nome} não pôde ser aprovada.`,'',`Data solicitada: ${dia}, ${a.inicio} às ${a.fim}`,`Prática: ${a.pratica}`,'',`Justificativa: ${texto||'—'}`,'',`Se quiser, faça uma nova solicitação: ${LINK_PROF}`);
 }
 linhas.push('','Coordenação do Laboratório de Anatomia · IDOMED × ITC');
 return linhas.join('\n');
}
function linkWA(a,st,texto){
 const n=numWA(a.telefone);if(!n)return'';
 st=st||status(a);if(st==='pendente')return'';
 return`https://wa.me/${n}?text=${encodeURIComponent(msgWA(a,st,texto??(st==='cancelada'?a.cancelMotivo:a.motivo)))}`;
}
async function marcarAvisado(id){
 const a=aulas.find(x=>x.id===id);const agora=new Date().toISOString();
 if(a)a.notificadoEm=agora;
 try{await sb.from('aulas').update({notificado_em:agora}).eq('id',id)}catch(e){}
 renderTudo();
}

async function decidir(id,st,motivo){
 const a=aulas.find(x=>x.id===id);if(!a)return false;
 if(st==='aprovada'&&aulas.some(o=>o.id!==a.id&&o.data===a.data&&status(o)==='aprovada')){toast('Não é possível aprovar: já existe aula aprovada neste dia.');return false}
 try{
  const agora=new Date().toISOString();
  const upd=st==='cancelada'?{status:'cancelada',cancelado_em:agora,cancel_motivo:motivo||'',notificado_em:null}
   :st==='mantida'?{cancel_pedido_em:null,cancel_pedido_motivo:'',notificado_em:null}
   :{status:st,motivo:st==='pendente'?'':(motivo||''),decidido_em:st==='pendente'?null:agora,notificado_em:null,...(st==='pendente'?{cancelado_em:null,cancel_motivo:'',cancel_pedido_em:null,cancel_pedido_motivo:''}:{})};
  const r=await sb.from('aulas').update(upd).eq('id',id);
  if(r.error)throw r.error;
  if(st==='cancelada'){a.status='cancelada';a.canceladoEm=agora;a.cancelMotivo=motivo||''}
  else if(st==='mantida'){a.cancelPedidoEm=null;a.cancelPedidoMotivo=''}
  else{a.status=st;a.motivo=st==='pendente'?'':(motivo||'');if(st==='pendente'){a.canceladoEm=null;a.cancelMotivo='';a.cancelPedidoEm=null;a.cancelPedidoMotivo=''}}
  a.notificadoEm=null;recalcPapeis();renderTudo();carregarDados();
  if(st==='pendente')toast('Solicitação voltou para pendente.');
  return true;
 }catch(e){toast(msgErro(e));renderTudo();return false}
}
/* diálogo de decisão: texto para o professor, prévia da mensagem e, depois, o botão do WhatsApp */
let decId=null,decSt='aprovada';
function prevDec(){const a=aulas.find(x=>x.id===decId);if(a)$('dprev').textContent=msgWA(a,decSt,$('dmsg').value.trim())}
function abrirDecisao(id,st){
 const a=aulas.find(x=>x.id===id);if(!a)return;decId=id;decSt=st;
 const rec=st==='recusada',can=st==='cancelada',man=st==='mantida',obr=rec||can||man;
 $('dtit2').textContent=can?'Cancelar aula':man?'Manter aula (recusar o cancelamento)':rec?'Recusar solicitação':'Aprovar solicitação';
 $('dsub2').textContent=`${a.pratica} · ${ddmm(a.data)} · ${a.professor}`;
 $('dlab').firstChild.textContent=can?'Motivo do cancelamento ':obr?'Justificativa para o professor ':'Observação para o professor ';
 $('dlab').querySelector('small').textContent=obr?'(obrigatório, vai na devolutiva)':'(opcional, vai na devolutiva)';
 $('dmsg').value=can&&a.cancelPedidoMotivo?'A pedido do professor: '+a.cancelPedidoMotivo:'';
 $('dmsg').placeholder=can?'Ex.: Manutenção do laboratório nesta data.':man?'Ex.: As peças já estão descongeladas para esta aula.':rec?'Ex.: As peças estarão em preparo nesta data. Sugerimos quinta-feira, 18/02.':'Ex.: Chegar 15 minutos antes para a paramentação.';
 $('dok').textContent=can?'Cancelar aula':man?'Manter aula':rec?'Recusar':'Aprovar';$('dok').className='btn '+(rec||can?'del':'pri');
 $('derr').textContent='';$('dpasso1').hidden=false;$('dpasso2').hidden=true;prevDec();
 $('ddec').showModal();$('dmsg').focus();
}
$('dmsg').addEventListener('input',prevDec);
$('dcan').addEventListener('click',()=>$('ddec').close());
$('dfim').addEventListener('click',()=>$('ddec').close());
$('dform').addEventListener('submit',async e=>{e.preventDefault();
 const txt=$('dmsg').value.trim();
 if(['recusada','cancelada','mantida'].includes(decSt)&&!txt){$('derr').textContent=decSt==='cancelada'?'Escreva o motivo do cancelamento: ele vai para o professor.':'Escreva a justificativa: ela vai para o professor.';$('dmsg').focus();return}
 $('dok').disabled=true;const ok=await decidir(decId,decSt,txt);$('dok').disabled=false;
 if(!ok){$('derr').textContent='Não foi possível registrar a decisão.';return}
 const a=aulas.find(x=>x.id===decId),link=a?linkWA(a,decSt,txt):'';
 $('dfeito').textContent={aprovada:'Aula aprovada.',recusada:'Solicitação recusada.',cancelada:'Aula cancelada. A data foi liberada na agenda dos professores.',mantida:'Pedido de cancelamento recusado. A aula continua na agenda.'}[decSt];
 $('dwatxt').textContent=link?'Agora envie a devolutiva ao professor pelo WhatsApp: a conversa abre com a mensagem pronta, é só tocar em enviar.':'O professor não informou um WhatsApp válido. A devolutiva não pode ser enviada por aqui.';
 $('dwa').hidden=!link;if(link)$('dwa').href=link;
 $('dpasso1').hidden=true;$('dpasso2').hidden=false;
});
$('dwa').addEventListener('click',()=>{if(decId)marcarAvisado(decId);setTimeout(()=>$('ddec').close(),300)});
$('afilt').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;aFiltro=b.dataset.f;renderAprov()});
$('areqs').addEventListener('click',async e=>{
 const w=e.target.closest('[data-wa]');if(w){marcarAvisado(w.dataset.wa);return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ok)abrirDecisao(b.dataset.ok,'aprovada');
 else if(b.dataset.rec)abrirDecisao(b.dataset.rec,'recusada');
 else if(b.dataset.canc)abrirDecisao(b.dataset.canc,'cancelada');
 else if(b.dataset.incl){const a=aulas.find(x=>x.id===b.dataset.incl);if(a)abrirPratica(null,{nome:a.praticaOutra,ciclo:a.ciclo,aula:a})}
 else if(b.dataset.naoincl)naoIncluir(b.dataset.naoincl);
 else if(b.dataset.manter)abrirDecisao(b.dataset.manter,'mantida');
 else if(b.dataset.volta){b.disabled=true;await decidir(b.dataset.volta,'pendente');}
});

/* ---------- Plano do ano letivo (somente a coordenação) ---------- */
let anoPlano=anoAtual();
function renderPlano(){
 const anos=[...new Set([anoAtual(),anoAtual()+1,...aulas.map(a=>PL.semestreDe(a.data).ano)])].sort();
 opts($('pano'),anos.map(a=>[String(a),'Ano letivo '+a]),String(anoPlano));
 /* papéis */
 const grupos={};for(const p of pecas){const pa=papelDe(p.id);(grupos[pa]=grupos[pa]||[]).push(p)}
 const itens=PL.ORDEM_PAPEIS.filter(pa=>grupos[pa]?.length||PL.PAPEIS[pa].unico).map(pa=>{const ps=(grupos[pa]||[]).sort((a,b)=>a.codigo.localeCompare(b.codigo));
  return`<li${!ps.length?' class="w"':''}><b>${esc(PL.PAPEIS[pa].nome)}</b><span>${ps.length?ps.map(p=>`${esc(p.codigo)} <small style="color:var(--mute)">(${esc(p.segmento.toLowerCase())}, ${esc(p.sexo.toLowerCase())}${papeis[p.id]?.origem==='coordenação'?', fixado por você':''})</small>`).join(' · '):'Sem peça: '+esc(PL.PAPEIS[pa].desc.toLowerCase())}</span></li>`});
 $('ajs').innerHTML=itens.join('')+ajustes.filter(x=>!/nenhuma peça/.test(x.txt)).map(x=>`<li class="w"><b>Ajuste</b><span>${esc(x.txt)}</span></li>`).join('');
 /* traçado */
 const chave=sem=>anoPlano+'-'+sem;
 const statusPasso=(ids,s,sem)=>{let ap=0,pe=0;for(const id of ids){const u=usosDe(id,null,false,anoPlano).find(u=>u.s===s&&u.chave===chave(sem));if(u)u.st==='aprovada'?ap++:pe++}const n=PL.PASSOS[s].reveza?Math.min(1,ids.length):ids.length;return{ap:Math.min(ap,n),pe:Math.min(pe,Math.max(0,n-ap)),n}};
 const chip=(s,ids,sem)=>{const P=PL.PASSOS[s],r=statusPasso(ids,s,sem),cls=r.n&&r.ap===r.n?'s-aprovada':(r.ap||r.pe)?'s-pendente':(P.fmt==='H'?'h':'');
  return`<span class="${cls}" title="${esc(P.nome)} · ${PL.CICLOS[P.ciclo]||'todos os ciclos'} · ${P.fmt==='H'?'hands-on':'demonstrativa'} · ${P.meta}%">${esc(P.curto)}${r.n>1&&(r.ap||r.pe)?` ${r.ap+r.pe}/${r.n}`:''}</span>`};
 const tIds=['T1','T2','T3','T4'].flatMap(pa=>grupos[pa]||[]).map(p=>p.id);
 let h='<thead><tr><th>Peça</th>'+PL.SEMESTRES.map(S=>`<th>${S.nome} de ${anoPlano} · lado ${S.lado==='R'?'direito':'esquerdo'}</th>`).join('')+'</tr></thead><tbody>';
 h+=`<tr><td><strong>Bancadas</strong><small>hands-on · T1 a T4 juntas</small></td>${PL.SEMESTRES.map(S=>`<td><div class="chips">${PL.passosDoPapel('T1',S.id).filter(i=>i.trilha==='banc').map(i=>chip(i.s,tIds,S.id)).join('')||'<span>—</span>'}</div></td>`).join('')}</tr>`;
 for(const pa of ['T1','T2','T3','T4','CORPO','MS','MI','CAB']){
  const ps=grupos[pa]||[],ids=ps.map(p=>p.id),P=PL.PAPEIS[pa];
  h+=`<tr><td><strong>${esc(P.nome)}</strong><small>${ps.length?ps.map(p=>esc(p.codigo)).join(', '):'sem peça'}</small><small>${esc(P.desc)}</small></td>`;
  const usosAno=ids.map(id=>usosDe(id,null,true,anoPlano));
  const ultS=Math.max(0,...usosAno.flat().map(u=>u.sem));
  for(const S of PL.SEMESTRES){
   const esp=PL.passosDoPapel(pa,S.id).filter(i=>i.trilha==='esp');
   const real=ids.length&&S.id<=ultS?Math.max(...usosAno.map(us=>PL.desgaste(pa,us.filter(u=>u.sem<=S.id)))):0;
   const meta=PL.ideal(pa,S.id);
   h+=`<td><div class="chips">${esp.length?esp.map(i=>chip(i.s,ids,S.id)).join(''):`<span>${P.banc?'só bancadas':'—'}</span>`}</div>${meta||real?`<div class="bar${real>meta?' alto':''}"><i style="width:${Math.min(real,100)}%"></i><b style="left:calc(${Math.min(meta,100)}% - 1px)"></b></div><div class="barl"><span>${S.id<=ultS?`real <strong>${real}%</strong>${ids.length>1?' (maior)':''}`:'ainda sem aulas'}</span><span>meta ${meta}%</span></div>`:''}</td>`;
  }
  h+='</tr>';
 }
 $('trc').innerHTML=h+'</tbody>';
}
$('pano').addEventListener('change',()=>{anoPlano=+$('pano').value;renderPlano()});

/* ---------- Peças da unidade ---------- */
let pFiltro='',pEdit=null,pDelArmado=false;
opts($('pseg2'),SEGS.map(x=>[x,x]));
function situacaoTxt(p){
 if(p.situacao==='indisponivel')return'<span class="st ind">Indisponível</span>';
 const at=p.bloqueios.find(b=>b.ini<=hojeIso&&hojeIso<=b.fim);
 if(at)return`<span class="st ind">Indisponível até ${ddmm(at.fim)}</span>`;
 const prox=p.bloqueios.filter(b=>b.ini>hojeIso).sort((a,b)=>a.ini.localeCompare(b.ini))[0];
 return'<span class="st">Disponível</span>'+(prox?`<div class="obs">Bloqueio: ${ddmm(prox.ini)}–${ddmm(prox.fim)}</div>`:'');
}
function renderPecas(){
 const tot=pecas.length,f=pecas.filter(p=>p.sexo==='Feminino').length,m=pecas.filter(p=>p.sexo==='Masculino').length;
 $('presumo').textContent=tot?`${tot} peça${tot>1?'s':''} · ${f} feminina${f===1?'':'s'} · ${m} masculina${m===1?'':'s'}`:'Nenhuma peça cadastrada nesta unidade.';
 const segs=[...SEGS,...new Set(pecas.map(p=>p.segmento).filter(x=>!SEGS.includes(x)))];
 $('pseg').innerHTML=[['','Todas as peças',tot],...segs.map(x=>[x,x,pecas.filter(p=>p.segmento===x).length])].filter(([k,,n])=>k===''||n).map(([k,t,n])=>`<button data-s="${esc(k)}" class="${k===pFiltro?'on':''}" aria-pressed="${k===pFiltro}"><strong>${n}</strong><span>${esc(t)}</span></button>`).join('');
 const q=$('pbusca').value.trim().toLowerCase(),sx=$('psexo').value;
 const lst=pecas.filter(p=>(!pFiltro||p.segmento===pFiltro)&&(!sx||p.sexo===sx)&&(!q||p.codigo.toLowerCase().includes(q)))
  .sort((a,b)=>ordSeg(a.segmento)-ordSeg(b.segmento)||a.codigo.localeCompare(b.codigo));
 $('ptb').innerHTML=lst.length?lst.map(p=>{const pa=papelDe(p.id),P=PL.PAPEIS[pa],d=desgasteDe(p.id,null,true);
  return`<tr><td class="cod c1">${esc(p.codigo)}</td><td class="c2"><span class="seg"><i></i>${esc(p.segmento)} · ${esc(p.sexo)}</span>${p.obs?`<div class="obs">${esc(p.obs)}</div>`:''}${p.off.length?`<div class="obs off">Não liberada em ${p.off.length} prática${p.off.length>1?'s':''}</div>`:''}</td><td class="c3 desg"><strong>${esc(P.nome)}</strong> <span class="obs" style="display:inline">${papeis[p.id]?.origem==='coordenação'?'fixado':'automático'}</span>${['torso','membro','cabeca'].includes(P.tipo)?`<div class="bar${d>90?' alto':''}"><i style="width:${Math.min(d,100)}%"></i></div><div class="barl"><span>desgaste <strong>${d}%</strong></span></div>`:''}</td><td class="c4">${situacaoTxt(p)}</td><td class="c5"><button class="btn" data-p="${esc(p.id)}">Editar</button></td></tr>`}).join('')
  :`<tr><td colspan="5" class="obs" style="text-align:center;padding:28px">${tot?'Nenhuma peça encontrada com esses filtros.':'As peças desta unidade ainda não foram cadastradas.'}</td></tr>`;
 $('pnota').textContent=sb?'Somente você vê esta aba. Situação, períodos de indisponibilidade e papel no plano valem na hora para as novas solicitações.':'Modo de demonstração: as peças cadastradas aqui não ficam salvas.';
}
$('pseg').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;pFiltro=b.dataset.s;renderPecas()});
$('pbusca').addEventListener('input',renderPecas);
$('psexo').addEventListener('change',renderPecas);
$('ptb').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)abrirPeca(b.dataset.p)});
$('pnova').addEventListener('click',()=>abrirPeca());
$('pcan').addEventListener('click',()=>$('dpec').close());
function linhaBloqueio(b){const d=document.createElement('div');d.className='blr';
 d.innerHTML=`<input type="date" class="bi" aria-label="Início" value="${esc(b?.ini||'')}"><input type="date" class="bf" aria-label="Fim" value="${esc(b?.fim||'')}"><input class="bm" maxlength="80" placeholder="Motivo (opcional)" aria-label="Motivo" value="${esc(b?.motivo||'')}"><button type="button" aria-label="Remover período">×</button>`;
 d.querySelector('button').addEventListener('click',()=>d.remove());$('pbls').append(d)}
$('pbladd').addEventListener('click',()=>linhaBloqueio());
/* práticas liberadas para a peça (marcada = aparece para os professores) */
const CIC_ORD=[['BAS','Básico'],['CLI','Clínico'],['INT','Internato'],['ALL','Todos os ciclos']];
let pTrac=new Set();
function renderPrat(off,pa){
 pTrac=new Set(pa?[1,2].flatMap(sem=>PL.passosDoPapel(pa,sem).map(i=>i.s)):[]);
 $('pptr').hidden=!pTrac.size;
 $('pprat').innerHTML=CIC_ORD.map(([c,n])=>{const ks=Object.keys(PL.PASSOS).filter(k=>PL.PASSOS[k].ciclo===c);if(!ks.length)return'';
  return`<fieldset><legend>${n}</legend>${ks.map(k=>`<label><input type="checkbox" value="${k}"${off.includes(k)?'':' checked'}><span>${esc(PL.PASSOS[k].nome)}${pTrac.has(k)?' <em>no traçado</em>':''}</span></label>`).join('')}</fieldset>`}).join('');
 contarPrat();
}
function contarPrat(){const t=$('pprat').querySelectorAll('input'),m=[...t].filter(i=>i.checked).length;$('ppcnt').textContent=`${m} de ${t.length} práticas liberadas`}
$('pprat').addEventListener('change',contarPrat);
$('ppall').addEventListener('click',()=>{for(const i of $('pprat').querySelectorAll('input'))i.checked=true;contarPrat()});
$('ppnone').addEventListener('click',()=>{for(const i of $('pprat').querySelectorAll('input'))i.checked=false;contarPrat()});
$('pptr').addEventListener('click',()=>{for(const i of $('pprat').querySelectorAll('input'))i.checked=pTrac.has(i.value);contarPrat()});
function abrirPeca(id){
 pEdit=id?pecas.find(p=>p.id===id):null;pDelArmado=false;
 $('ptit').textContent=pEdit?'Editar peça':'Cadastrar peça';$('psub').textContent=uni.nome+(pEdit?' · '+pEdit.codigo:'');
 $('pcod').value=pEdit?.codigo||'';$('pseg2').value=pEdit?.segmento||pFiltro||SEGS[0];$('psx').value=pEdit?.sexo||'Feminino';
 $('pst').value=pEdit?.situacao||'disponivel';$('pobs').value=pEdit?.obs||'';
 const auto=pEdit?PL.PAPEIS[papelDe(pEdit.id)]:null;
 opts($('ppapel'),[['',`Automático${pEdit&&papeis[pEdit.id]?.origem!=='coordenação'?' (hoje: '+auto.nome+')':''}`],...PL.ORDEM_PAPEIS.map(k=>[k,`${PL.PAPEIS[k].nome} · ${PL.PAPEIS[k].desc}`])],pEdit?.papel||'');
 $('ppapeldica').textContent='No automático, o plano distribui os torsos com membros em T1/T2 (masculinos) e T3/T4 (femininos), o torso com cabeça como corpo completo, os membros nos traçados de MMSS e MMII e as cabeças avulsas no traçado de cabeça (intubação e anatomia).';
 renderPrat(pEdit?.off||[],pEdit?papelDe(pEdit.id):'');
 $('pbls').innerHTML='';(pEdit?.bloqueios||[]).forEach(linhaBloqueio);
 $('perr').textContent='';$('pdel').hidden=!pEdit;$('pdel').textContent='Excluir';
 $('dpec').showModal();$('pcod').focus();
}
$('pform').addEventListener('submit',async e=>{e.preventDefault();
 const codigo=$('pcod').value.trim().toUpperCase();
 if(!codigo){$('perr').textContent='Informe o código final da peça.';return}
 if(pecas.some(p=>p.codigo===codigo&&p.id!==pEdit?.id)){$('perr').textContent='Já existe uma peça com esse código nesta unidade.';return}
 const papel=$('ppapel').value;
 if(papel&&PL.PAPEIS[papel].unico){const outro=pecas.find(p=>p.id!==pEdit?.id&&p.papel===papel);if(outro){$('perr').textContent=`O papel ${PL.PAPEIS[papel].nome} já está fixado na peça ${outro.codigo}. Volte aquela peça para automático antes.`;return}}
 const bloqueios=[];
 for(const r of $('pbls').querySelectorAll('.blr')){const ini=r.querySelector('.bi').value,fim=r.querySelector('.bf').value||ini,motivo=r.querySelector('.bm').value.trim();
  if(!ini&&!fim)continue;if(!ini){$('perr').textContent='Informe a data de início de cada período.';return}
  if(fim<ini){$('perr').textContent='Em um dos períodos, o fim está antes do início.';return}
  bloqueios.push({ini,fim,motivo})}
 const praticas_off=[...$('pprat').querySelectorAll('input')].filter(i=>!i.checked).map(i=>i.value);
 const doc={unidade_id:uni.id,codigo,segmento:$('pseg2').value,sexo:$('psx').value,situacao:$('pst').value,obs:$('pobs').value.trim(),papel,bloqueios,praticas_off,atualizado_em:new Date().toISOString()};
 const id=pEdit?.id||(uni.id+'-'+slug(codigo));
 $('pok').disabled=true;
 try{
  const r=await sb.from('pecas').upsert({id,...doc});if(r.error)throw r.error;
  pecas=pecas.filter(p=>p.id!==id).concat(normPeca(id,doc));recalcPapeis();renderTudo();carregarDados();
  $('dpec').close();toast((pEdit?'Peça atualizada.':'Peça cadastrada.')+' O plano foi reajustado.');
 }catch(err){$('perr').textContent=/pecas_unidade_id_codigo_key|duplicate/.test(err?.message||'')?'Já existe uma peça com esse código nesta unidade.':msgErro(err)}
 finally{$('pok').disabled=false}
});
$('pdel').addEventListener('click',async()=>{
 if(!pDelArmado){pDelArmado=true;$('pdel').textContent='Confirmar exclusão';return}
 try{
  const r=await sb.from('pecas').delete().eq('id',pEdit.id);if(r.error)throw r.error;
  pecas=pecas.filter(p=>p.id!==pEdit.id);recalcPapeis();renderTudo();carregarDados();
  $('dpec').close();toast('Peça excluída. O plano foi reajustado.');
 }catch(e){$('perr').textContent='Não foi possível excluir agora.'}
});

/* ---------- Catálogo de práticas (somente a coordenação; vale para todas as unidades) ---------- */
let catDB=[],catErro=false,prEdit=null,prDelArmado=false;
const LANE_NOME=k=>k==='BANC'?'Bancada (T1 a T4 juntos)':PL.PAPEIS[k].nome+' · '+PL.PAPEIS[k].desc;
const LANE_CURTO=k=>k==='BANC'?'Bancada':PL.PAPEIS[k].nome;
opts($('prrank'),Object.entries(PL.ETAPAS).map(([k,n])=>[k,k==='9'?n+' (não segue a ordem)':k+' · '+n]));
function resumoTracado(r){
 const m=new Map();for(const t of r.tracado){if(!m.has(t.p))m.set(t.p,new Set());m.get(t.p).add(t.sem)}
 return PL.LANES.filter(k=>m.has(k)).map(k=>{const ss=[...m.get(k)].sort();return`${LANE_CURTO(k)} ${ss.length===2?'1º e 2º':ss[0]+'º'}`}).join(' · ');
}
function renderPraticas(){
 const cat=PL.catalogoAtual(),q=$('prbusca').value.trim().toLowerCase(),fc=$('prciclo').value;
 const at=cat.filter(r=>r.ativo).length;
 $('prresumo').textContent=`${cat.length} práticas · ${at} ativa${at===1?'':'s'}${cat.length-at?` · ${cat.length-at} arquivada${cat.length-at===1?'':'s'}`:''} · valem para todas as unidades`;
 const ordC={BAS:1,CLI:2,INT:3,ALL:4};
 const lst=cat.filter(r=>(!fc||r.ciclo===fc)&&(!q||r.nome.toLowerCase().includes(q)||r.curto.toLowerCase().includes(q)))
  .sort((a,b)=>(b.ativo-a.ativo)||ordC[a.ciclo]-ordC[b.ciclo]||a.rank-b.rank||a.ordem-b.ordem);
 $('prtb').innerHTML=lst.length?lst.map(r=>{const tr=resumoTracado(r);
  return`<tr${r.ativo?'':' class="arq"'}><td class="c1"><strong>${esc(r.nome)}</strong><div class="obs">${esc(r.curto)} · etapa ${r.rank===9?'anatomia':r.rank+' ('+esc(PL.ETAPAS[r.rank]||'')+')'}${r.ativo?'':' · <b>arquivada</b>'}</div></td><td class="c2">${esc(PL.CICLOS[r.ciclo]||'Todos os ciclos')}</td><td class="c3">${r.fmt==='H'?'Hands-on':'Demonstrativa'} · ${r.meta}%</td><td class="c4">${tr?esc(tr):'<span class="obs" style="color:var(--pend)">fora do traçado: não aparece para os professores</span>'}</td><td class="c5"><button class="btn" data-pr="${esc(r.id)}">Editar</button></td></tr>`}).join('')
  :`<tr><td colspan="5" class="obs" style="text-align:center;padding:28px">Nenhuma prática encontrada.</td></tr>`;
 $('prnota').innerHTML=catErro?'<strong style="color:var(--rec)">O banco ainda não tem o catálogo de práticas.</strong> O app está usando as práticas da síntese. Rode no Supabase o arquivo banco/atualizacao-banco.sql para poder editar.':'Somente você vê esta aba. Mudanças valem na hora para todas as unidades: nas opções do professor, no traçado das peças e nas práticas liberadas por peça. Aulas já marcadas guardam o nome da prática da época.';
}
$('prbusca').addEventListener('input',renderPraticas);$('prciclo').addEventListener('change',renderPraticas);
$('prtb').addEventListener('click',e=>{const b=e.target.closest('[data-pr]');if(b)abrirPratica(b.dataset.pr)});
$('prnova').addEventListener('click',()=>abrirPratica());
$('prcan').addEventListener('click',()=>$('dpra').close());
let prAula=null;/* aula de onde veio a prática sugerida pelo professor */
function abrirPratica(id,pre){
 const r=id?PL.catalogoAtual().find(x=>x.id===id):null;prEdit=r;prDelArmado=false;prAula=pre?.aula||null;
 $('prtit').textContent=r?'Editar prática':pre?'Incluir prática sugerida':'Nova prática';
 $('prnome').value=r?.nome||pre?.nome||'';$('prcurto').value=r&&r.curto!==r.nome?r.curto:'';$('prcic').value=r?.ciclo||pre?.ciclo||'CLI';$('prfmt').value=r?.fmt||'H';
 $('prmeta').value=r?r.meta:pre?'':4;$('prrank').value=String(r?.rank||2);$('prterr').value=r?.terr||'l';$('prrev').checked=!!r?.reveza;$('prativo').checked=r?r.ativo:true;
 const tem=(k,sem)=>!!r?.tracado.some(t=>t.p===k&&t.sem===sem);
 $('prtr').innerHTML=`<div class="trh"><span></span><span>1º sem.</span><span>2º sem.</span></div>`+PL.LANES.map(k=>`<div class="trl"><span>${esc(LANE_NOME(k))}</span>${[1,2].map(sem=>`<label><input type="checkbox" data-l="${k}" data-s="${sem}"${tem(k,sem)?' checked':''} aria-label="${esc(LANE_CURTO(k))}, ${sem}º semestre"></label>`).join('')}</div>`).join('');
 const usos=r?aulas.filter(a=>a.passos.includes(r.id)).length:0;
 $('prsub').textContent=prAula?`Sugerida por ${prAula.professor} para ${ddmm(prAula.data)}. Preencha o desgaste por peça e marque onde entra no traçado. Vale para todas as unidades.`:'Vale para todas as unidades.'+(r&&usos?` Usada em ${usos} aula${usos>1?'s':''} desta unidade.`:'');
 $('prerr').textContent='';$('prdel').hidden=!r;$('prdel').textContent='Excluir';
 $('dpra').showModal();$('prnome').focus();
}
$('prform').addEventListener('submit',async e=>{e.preventDefault();
 const nome=$('prnome').value.trim();if(!nome){$('prerr').textContent='Informe o nome da prática.';return}
 if($('prmeta').value.trim()===''){$('prerr').textContent='Informe o desgaste por peça (%).';$('prmeta').focus();return}
 const meta=+$('prmeta').value;if(!(meta>=0&&meta<=100)){$('prerr').textContent='O desgaste precisa ficar entre 0 e 100%.';return}
 const ciclo=$('prcic').value,rank=+$('prrank').value;
 if(PL.catalogoAtual().some(x=>x.id!==prEdit?.id&&x.nome.toLowerCase()===nome.toLowerCase()&&x.ciclo===ciclo)){$('prerr').textContent='Já existe uma prática com esse nome neste ciclo.';return}
 const id=prEdit?.id||('p'+Date.now().toString(36));
 const marc=[...$('prtr').querySelectorAll('input:checked')].map(i=>({p:i.dataset.l,sem:+i.dataset.s}));
 /* mantém a posição do que já existia; o que é novo entra pela etapa de invasividade */
 const tracado=marc.map(({p,sem})=>{const old=prEdit?.tracado.find(t=>t.p===p&&t.sem===sem);if(old&&prEdit.rank===rank)return old;const np=PL.posicaoNova(p,sem,rank,id);return{p,sem,fase:np.fase,pos:np.pos}});
 const cat=PL.catalogoAtual();
 const row={id,nome,curto:$('prcurto').value.trim()||nome,ciclo,fmt:$('prfmt').value,meta:Math.round(meta),terr:$('prterr').value,rank,reveza:$('prrev').checked,ativo:$('prativo').checked,
  ordem:prEdit?.ordem??(Math.max(0,...cat.map(x=>x.ordem))+1),tracado,atualizado_em:new Date().toISOString()};
 $('prok').disabled=true;
 try{
  /* banco ainda sem catálogo: grava primeiro as práticas da síntese, para nada sumir */
  if(!catDB.length){const r0=await sb.from('praticas').upsert(cat.filter(x=>x.id!==id).map(({anat,...x})=>x));if(r0.error)throw r0.error}
  const r=await sb.from('praticas').upsert(row);if(r.error)throw r.error;
  if(prAula){const a=prAula,ps=[...new Set([...a.passos,id])];
   const u=await sb.from('aulas').update({passos:ps,passo:a.passo||id,pratica_outra:'',outra_decidida:true}).eq('id',a.id);if(u.error)throw u.error;
   a.passos=ps;a.passo=a.passo||id;a.praticaOutra='';a.outraDecidida=true;prAula=null;}
  $('dpra').close();toast(prEdit?'Prática atualizada.':'Prática cadastrada e incluída na lista. Ela já aparece para os professores nas peças marcadas.');
  await carregarDados();
 }catch(err){$('prerr').textContent=/relation .*praticas|praticas.*does not exist|schema cache/i.test(err?.message||'')?'O banco ainda não tem o catálogo de práticas: rode banco/atualizacao-banco.sql no Supabase.':msgErro(err)}
 finally{$('prok').disabled=false}
});
async function naoIncluir(id){
 try{const r=await sb.from('aulas').update({outra_decidida:true}).eq('id',id);if(r.error)throw r.error;
  const a=aulas.find(x=>x.id===id);if(a)a.outraDecidida=true;toast('Certo: a prática fica só nesta aula, sem entrar na lista.');renderTudo()}
 catch(e){toast(msgErro(e))}
}
$('prdel').addEventListener('click',async()=>{
 if(!prDelArmado){prDelArmado=true;$('prdel').textContent='Confirmar exclusão';return}
 try{
  const u=await sb.from('aulas').select('id').contains('passos',[prEdit.id]);if(u.error)throw u.error;
  if(!catDB.length){const r0=await sb.from('praticas').upsert(PL.catalogoAtual().map(({anat,...x})=>x));if(r0.error)throw r0.error}
  let r;
  if((u.data||[]).length){r=await sb.from('praticas').update({ativo:false,atualizado_em:new Date().toISOString()}).eq('id',prEdit.id)}
  else r=await sb.from('praticas').delete().eq('id',prEdit.id);
  if(r.error)throw r.error;
  $('dpra').close();toast((u.data||[]).length?'A prática tem aulas no histórico: foi arquivada (não aparece mais para os professores).':'Prática excluída.');
  await carregarDados();
 }catch(e){$('prerr').textContent=msgErro(e)}
});

/* ---------- Gerenciar unidades ---------- */
opts($('auf'),Object.entries(UFS).map(([k,n])=>[k,n+' ('+k+')']),'RJ');
let aEdit=null,aDelArmado=false,nPecasUni={};
async function contarPecasUni(){
 try{const r=await sb.from('pecas').select('unidade_id');if(r.error)return;nPecasUni={};for(const u of unidades)nPecasUni[u.id]=0;for(const x of r.data||[])nPecasUni[x.unidade_id]=(nPecasUni[x.unidade_id]||0)+1}catch(e){}
}
function renderAdmLista(){
 $('atit').textContent='Unidades';$('asub').textContent='Cadastre e edite as unidades que usam a agenda.';
 $('alista').hidden=false;$('aform').hidden=true;
 $('aul').innerHTML=unidades.length?[...unidades].sort((a,b)=>a.nome.localeCompare(b.nome,'pt')).map(u=>`<li><div><strong>${esc(u.nome)}</strong><small>${esc(u.cidade)} · ${esc(u.uf)} · ${u.feriados.length} ${u.feriados.length===1?'feriado local':'feriados locais'}${nPecasUni[u.id]!=null?` · ${nPecasUni[u.id]} peça${nPecasUni[u.id]===1?'':'s'}`:''}</small></div><span class="b"><button class="btn" data-u="${esc(u.id)}">Editar</button><button class="btn pri" data-abrir="${esc(u.id)}">Abrir</button></span></li>`).join(''):'<li><div><small>Nenhuma unidade cadastrada.</small></div></li>';
}
function abrirAdmForm(id){
 aEdit=id?unidades.find(u=>u.id===id):null;aDelArmado=false;
 $('atit').textContent=aEdit?'Editar unidade':'Nova unidade';$('asub').textContent=aEdit?aEdit.nome:'O calendário acadêmico (feriados e provas), o bloqueio das segundas-feiras e o catálogo de práticas já valem automaticamente.';
 $('alista').hidden=true;$('aform').hidden=false;
 $('anome').value=aEdit?.nome||'';$('auf').value=aEdit?.uf||'RJ';$('acid').value=aEdit?.cidade||'';
 $('afer').value=(aEdit?.feriados||[]).map(f=>{const[m,d]=f.dia.split('-');return`${d}/${m} ${f.nome}${f.tipo&&f.tipo!=='Feriado local'?' - '+f.tipo:''}`}).join('\n');
 $('aerr').textContent='';$('adel').hidden=!aEdit;$('adel').textContent='Excluir unidade';
 const semPecas=!aEdit||(nPecasUni[aEdit.id]===0);$('acopwrap').hidden=!semPecas;
 const fontes=[...unidades].filter(u=>(nPecasUni[u.id]||0)>0).sort((a,b)=>(nPecasUni[b.id]||0)-(nPecasUni[a.id]||0)||a.nome.localeCompare(b.nome,'pt'));
 opts($('acop'),[...fontes.filter(u=>u.id!==aEdit?.id).map(u=>[u.id,`${u.nome} (${nPecasUni[u.id]} peças)`]),['',aEdit?'Não copiar peças agora':'Nenhuma: começar sem peças']],fontes.find(u=>u.id!==aEdit?.id)?.id||'');
 $('anome').focus();
}
function lerFeriados(txt){
 const out=[],erros=[];
 txt.split('\n').map(l=>l.trim()).filter(Boolean).forEach((l,i)=>{
  const m=l.match(/^(\d{1,2})\/(\d{1,2})\s*[-–—]?\s*(.+)$/);
  if(!m){erros.push(i+1);return}
  const d=+m[1],mo=+m[2];if(mo<1||mo>12||d<1||d>31){erros.push(i+1);return}
  const partes=m[3].split(/\s+[-–—]\s+/);
  out.push({dia:pad(mo)+'-'+pad(d),nome:partes[0].trim().slice(0,80),tipo:(partes[1]||'Feriado local').trim().slice(0,40)});
 });
 return{out,erros};
}
$('eadm').addEventListener('click',async()=>{renderAdmLista();$('dadm').showModal();await contarPecasUni();if(!$('alista').hidden)renderAdmLista()});
$('axx').addEventListener('click',()=>$('dadm').close());
$('anova').addEventListener('click',async()=>{if(!Object.keys(nPecasUni).length)await contarPecasUni();abrirAdmForm()});
$('avolta').addEventListener('click',renderAdmLista);
$('aul').addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(b){abrirAdmForm(b.dataset.u);return}
 const o=e.target.closest('[data-abrir]');if(o){$('dadm').close();entrar(o.dataset.abrir)}});
/* copia a estrutura de peças de outra unidade (tipo, sexo, papel, práticas liberadas), com códigos provisórios */
async function copiarPecas(origem,destino){
 const r=await sb.from('pecas').select('*').eq('unidade_id',origem);if(r.error)throw r.error;
 const sig={'Torso com cabeça':'TC','Torso com membros':'TM','Membro superior':'MS','Membro inferior':'MI','Cabeça':'CAB'},cont={};
 const lst=(r.data||[]).sort((a,b)=>String(a.segmento).localeCompare(String(b.segmento))||String(a.codigo).localeCompare(String(b.codigo)));
 const novas=lst.map(x=>{const s=sig[x.segmento]||'P';cont[s]=(cont[s]||0)+1;const codigo=`${s}-${pad(cont[s])}`;
  return{id:destino+'-'+slug(codigo),unidade_id:destino,codigo,segmento:x.segmento,sexo:x.sexo,situacao:'disponivel',papel:x.papel||'',bloqueios:[],praticas_off:Array.isArray(x.praticas_off)?x.praticas_off:[],obs:'Código provisório: troque pelo código real da peça.',atualizado_em:new Date().toISOString()}});
 if(novas.length){const w=await sb.from('pecas').upsert(novas);if(w.error)throw w.error}
 return novas.length;
}
$('aform').addEventListener('submit',async e=>{e.preventDefault();
 const nome=$('anome').value.trim(),uf=$('auf').value,cidade=$('acid').value.trim();
 if(!nome||!cidade){$('aerr').textContent='Preencha o nome da unidade e a cidade.';return}
 const{out,erros}=lerFeriados($('afer').value);
 if(erros.length){$('aerr').textContent='Confira a linha '+erros.join(', ')+' dos feriados (use dia/mês e nome, ex.: 20/01 Dia de São Sebastião).';return}
 let id=aEdit?.id;
 if(!id){id=slug(nome);let n=2;while(unidades.some(u=>u.id===id))id=slug(nome)+'-'+n++}
 const doc={nome,uf,cidade,feriados:out,atualizado_em:new Date().toISOString()};
 $('aok').disabled=true;
 try{
  const r=await sb.from('unidades').upsert({id,...doc});if(r.error)throw r.error;
  let copiadas=0;const origem=!$('acopwrap').hidden?$('acop').value:'';
  if(origem)copiadas=await copiarPecas(origem,id);
  if(!aEdit){ls.set('idomed-unidade',id);$('euf').dataset.v='';$('ecid').dataset.v='';$('eun').value=''}
  await carregarUnidades();await contarPecasUni();
  toast(aEdit?`Unidade atualizada${copiadas?` com ${copiadas} peças de modelo`:''}.`:`Unidade cadastrada${copiadas?` com ${copiadas} peças de modelo`:''}. Ela já está selecionada na tela inicial: clique em Abrir.`);renderAdmLista();
 }catch(err){$('aerr').textContent=msgErro(err)}
 finally{$('aok').disabled=false}
});
$('adel').addEventListener('click',async()=>{
 if(!aDelArmado){aDelArmado=true;$('adel').textContent='Confirmar: excluir unidade';$('aerr').textContent='Atenção: isso apaga também todas as aulas e peças desta unidade.';return}
 try{
  const r=await sb.from('unidades').delete().eq('id',aEdit.id);if(r.error)throw r.error;
  await carregarUnidades();
  toast('Unidade excluída.');renderAdmLista();
 }catch(e){$('aerr').textContent='Não foi possível excluir agora.'}
});

/* ---------- Modos de acesso ---------- */
function modoTexto(){$('erod').textContent=modoProf?'Acesso dos professores.':(dono?'Modo coordenação.':'Acesso restrito à coordenação.')}
$('lprofcp').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(LINK_PROF);toast('Link dos professores copiado.')}catch(e){toast('Não foi possível copiar: selecione o endereço e copie manualmente.')}});

/* ---------- Unidades ---------- */
async function carregarUnidades(){
 const r=await sb.from('unidades').select('*');
 if(r.error){$('esub').textContent='Não foi possível carregar as unidades: '+msgErro(r.error);return}
 unidades=(r.data||[]).map(x=>normUni(x.id,x)).filter(u=>u.nome&&u.uf&&u.cidade);
 if(uni){const n=unidades.find(u=>u.id===uni.id);if(n){uni=n;$('unome').textContent=n.nome+' · '+n.cidade+'/'+n.uf;renderTudo()}}
 renderEntrada();if($('dadm').open&&!$('alista').hidden)renderAdmLista();
}

/* ---------- Acesso da coordenação (login) ---------- */
let lModo='entrar';
function mostrarLogin(m,msg){
 lModo=m;$('scard').hidden=true;$('lcard').hidden=false;
 $('ltit').textContent={entrar:'Acesso da coordenação',esqueci:'Recuperar senha',nova:'Criar nova senha'}[m];
 $('lsub').textContent={entrar:'Entre com o e-mail e a senha da coordenação.',esqueci:'Informe seu e-mail: enviaremos um link para criar uma nova senha.',nova:'Digite a nova senha (mínimo de 8 caracteres).'}[m];
 $('lle').hidden=m==='nova';$('lls').hidden=m==='esqueci';
 $('lok').textContent={entrar:'Entrar',esqueci:'Enviar link',nova:'Salvar nova senha'}[m];
 $('lesq').textContent=m==='entrar'?'Esqueci minha senha':'Voltar para o login';
 $('lsenha').value='';$('lsenha').autocomplete=m==='nova'?'new-password':'current-password';
 $('lerr').style.color='';$('lerr').textContent=msg||'';
}
$('lesq').addEventListener('click',()=>mostrarLogin(lModo==='entrar'?'esqueci':'entrar'));
$('lform').addEventListener('submit',async e=>{e.preventDefault();
 const email=$('lemail').value.trim().toLowerCase(),senha=$('lsenha').value;$('lerr').style.color='';
 $('lok').disabled=true;
 try{
  if(lModo==='entrar'){if(!email||!senha){$('lerr').textContent='Informe e-mail e senha.';return}
   const r=await sb.auth.signInWithPassword({email,password:senha});if(r.error){$('lerr').textContent=/Invalid login/i.test(r.error.message)?'E-mail ou senha incorretos.':r.error.message;return}
   await entrouCoord();
  }else if(lModo==='esqueci'){if(!email){$('lerr').textContent='Informe o e-mail.';return}
   const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/coordenacao'});if(r.error){$('lerr').textContent=r.error.message;return}
   $('lerr').style.color='var(--ok)';$('lerr').textContent='Se este e-mail for da coordenação, o link chegará em alguns minutos.';
  }else{if(senha.length<8){$('lerr').textContent='A senha precisa ter pelo menos 8 caracteres.';return}
   const r=await sb.auth.updateUser({password:senha});if(r.error){$('lerr').textContent=r.error.message;return}
   toast('Senha alterada.');await entrouCoord();
  }
 }finally{$('lok').disabled=false}
});
async function entrouCoord(){
 const r=await sb.rpc('eh_coordenador');
 if(r.error||!r.data){const em=(await sb.auth.getUser()).data?.user?.email||'';await sb.auth.signOut();mostrarLogin('entrar',r.error?msgErro(r.error):`O login funcionou, mas o e-mail ${em} não está na lista da coordenação deste banco. No Supabase, rode: insert into public.coordenadores (email) values ('${em.trim().toLowerCase()}');`);return}
 dono=admin=true;$('lcard').hidden=true;$('scard').hidden=false;$('eadm').hidden=false;$('sair').hidden=false;modoTexto();
 await carregarUnidades();
}
$('sair').addEventListener('click',async()=>{await sb.auth.signOut();location.href=location.pathname});

/* ---------- Início ---------- */
renderEntrada();
(async()=>{
 modoTexto();
 if(!CFG.SUPABASE_URL||!CFG.SUPABASE_KEY||/COLE_AQUI/.test(CFG.SUPABASE_URL+CFG.SUPABASE_KEY)||!window.supabase){$('esub').textContent='Configuração incompleta: preencha o arquivo config.js com o endereço e a chave pública do Supabase.';return}
 sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_KEY);
 if(modoProf){await carregarUnidades();return}
 let recuperando=/type=recovery/.test(location.hash);
 sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){recuperando=true;mostrarLogin('nova')}});
 const {data:{session}}=await sb.auth.getSession();
 if(recuperando&&session){mostrarLogin('nova');return}
 if(session)await entrouCoord();else mostrarLogin('entrar');
})();
}


