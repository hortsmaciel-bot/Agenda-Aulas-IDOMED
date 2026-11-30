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
const SNOW='<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M8 1.5v13M2.4 4.8l11.2 6.4M2.4 11.2l11.2-6.4M6.3 2.6L8 4.2l1.7-1.6M6.3 13.4L8 11.8l1.7 1.6"/></svg>';


/* ---------- Feriados, segundas-feiras e janelas ---------- */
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
function feriadosDo(y){
 const f={...nacionais(y)};
 for(const l of (uni?.feriados||[])){const k=y+'-'+l.dia;if(!f[k]||f[k].tipo==='Ponto facultativo')f[k]={nome:l.nome,tipo:l.tipo||'Feriado local'}}
 return f;
}
const feriado=k=>feriadosDo(+k.slice(0,4))[k]||null;
const MSG_SEG='Converse previamente com a coordenação para a aprovação do agendamento nesta data.';
const temJanelas=()=>PL.JANELAS.some(j=>janelas[j.id]?.ini&&janelas[j.id]?.fim);
const janelaDe=k=>PL.janelaDe(k,janelas);
/* bloqueio do dia: feriado (fechado) > fora das janelas (fechado para professores) > segunda-feira (sob consulta) */
/* Descongelamento: aulas APROVADAS bloqueiam os dias anteriores em que as peças estão saindo do freezer */
let mapaDesc=null;
function descongelando(k){
 if(!mapaDesc){mapaDesc={};
  for(const a of aulas){if(status(a)!=='aprovada')continue;
   const segs=a.pecas.map(q=>q.segmento||pecas.find(p=>p.id===q.id)?.segmento||'');
   const r=PL.diasDescongelando(a.data,a.inicio,segs);
   for(const d of r.dias)(mapaDesc[d]=mapaDesc[d]||[]).push({aula:a,h:r.h})}}
 return mapaDesc[k]||null;
}
const descTxt=l=>l.map(({aula,h})=>`peças da aula de ${cap(fmtDia.format(fromIso(aula.data)))} às ${aula.inicio} (${aula.pratica}), ${h} h antes`).join('; ');
function bloqueio(k){
 const fe=feriado(k);if(fe)return{...fe,tipoB:'fer'};
 const dg=descongelando(k);if(dg)return{nome:'Peças em descongelamento',tipo:'Descongelamento',tipoB:'desc',lista:dg};
 if(!janelaDe(k))return{nome:'Fora das janelas de descongelamento',tipo:'Sem janela',tipoB:'fora'};
 if(fromIso(k).getDay()===1)return{nome:'Agendamento sob consulta',tipo:'Segunda-feira',tipoB:'con'};
 return null;
}
const inicioJanela=k=>PL.JANELAS.find(j=>janelas[j.id]?.ini===k);

/* ---------- Estado ---------- */
let unidades=[],uni=null;
let ver=new Date();ver.setDate(1);
let sel=hojeIso,aulas=[],pecas=[],janelas={},papeis={},ajustes=[];
let poll=null,jSujo=false;
let somenteLeitura=false,admin=false,dono=false;
const modoProf=MODO==='prof';const LINK_PROF=location.origin+'/';
let fLer=false,editId=null,fAnt=null,fData=hojeIso,delArmado=false,fSel=new Set(),view='cal',aFiltro='pendente',recId=null;

/* status: só vale a aprovação feita sobre a versão atual da solicitação */
function status(a){return a.status==='aprovada'||a.status==='recusada'?a.status:'pendente'}
const ROT={pendente:['pend','Aguardando aprovação'],aprovada:['ok','Aprovada'],recusada:['rec','Recusada']};
const ICO={aprovada:'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>',
 pendente:'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2.2 1.6"/></svg>',
 recusada:'<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>'};
const badge=st=>`<span class="badge ${ROT[st][0]}">${ICO[st]}${ROT[st][1]}</span>`;
const pecaLivre=(p,d)=>p.situacao==='disponivel'&&!p.bloqueios.some(b=>b.ini<=d&&d<=b.fim);

/* ---------- Plano: papéis, usos e avisos ---------- */
function recalcPapeis(){
 mapaDesc=null;
 const hist={};
 for(const a of [...aulas].sort((x,y)=>x.data.localeCompare(y.data)))if(status(a)!=='recusada')for(const q of a.pecas)if(q.papel&&PL.PAPEIS[q.papel]?.unico)hist[q.id]=q.papel;
 const r=PL.atribuir(pecas.map(p=>({id:p.id,codigo:p.codigo,segmento:p.segmento,sexo:p.sexo,papelFixo:p.papel,papelHist:hist[p.id]})));
 papeis={};for(const[id,v]of Object.entries(r.papeis))papeis[id]=v;ajustes=r.avisos;
}
const papelDe=id=>papeis[id]?.papel||'FORA';
/* usos de uma peça no plano (aulas não recusadas, com prática do plano) */
function usosDe(id,ignorar,soAprovadas){
 const out=[];for(const a of aulas){if(a.id===ignorar||!a.passo||!a.janela)continue;const st=status(a);if(st==='recusada'||(soAprovadas&&st!=='aprovada'))continue;
  if(a.pecas.some(q=>q.id===id))out.push({s:a.passo,w:a.janela,data:a.data,st,id:a.id})}
 return out;
}
const desgasteDe=(id,ignorar,soAprovadas)=>PL.desgaste(papelDe(id),usosDe(id,ignorar,soAprovadas));
const antesDe=(id,data,ignorar)=>usosDe(id,ignorar).filter(u=>u.data<data);
const nomeP=s=>PL.PASSOS[s]?.curto||s;
/* práticas que o ciclo pode solicitar numa janela, com as peças da unidade */
function passosDisponiveis(w,ciclo){
 const ws=w?[w]:(dono?PL.JANELAS.map(j=>j.id):[]);const set=new Map();
 for(const p of pecas){const pa=papelDe(p.id);for(const ww of ws)for(const i of PL.passosDoPapel(pa,ww)){const P=PL.PASSOS[i.s];if(P.ciclo!==ciclo&&P.ciclo!=='ALL')continue;if(!set.has(i.s))set.set(i.s,new Set());set.get(i.s).add(p.id)}}
 return set;
}
function pecasDoPasso(s,w){return pecas.filter(p=>{const pa=papelDe(p.id);return w?PL.temPasso(pa,w,s):PL.JANELAS.some(j=>PL.temPasso(pa,j.id,s))})}
/* sugestão inicial: peças do traçado que ainda não fizeram esta prática na janela (revezamento: 1 MMSS e 1 MMII) */
function sugestao(s,w,data,ignorar){
 const P=PL.PASSOS[s];let lst=pecasDoPasso(s,w).filter(p=>pecaLivre(p,data)&&!usosDe(p.id,ignorar).some(u=>u.s===s&&u.w===w));
 if(P.reveza){const out=[];for(const pa of ['MS','MI']){const c=lst.filter(p=>papelDe(p.id)===pa&&!usosDe(p.id,ignorar).some(u=>u.s===s));if(c[0])out.push(c[0])}lst=out}
 return lst.map(p=>p.id);
}
function avisosPara(data,s,ids,ignorar,hIni){
 const av=[],w=janelaDe(data),P=PL.PASSOS[s];if(!P)return av;
 if(!w)av.push('A data está fora das janelas de descongelamento.');
 if(P.especial==='dia1'&&janelas.w1?.ini&&data!==janelas.w1.ini)av.push(`A Aula Inaugural é prevista para o 1º dia da Janela A do 1º semestre (${ddmm(janelas.w1.ini)}).`);
 {const segs=ids.map(id=>pecas.find(p=>p.id===id)?.segmento||'');const r=PL.diasDescongelando(data,hIni||'08:00',segs);
  const choque=aulas.filter(a=>a.id!==ignorar&&status(a)!=='recusada'&&r.dias.includes(a.data));
  if(choque.length)av.push(`As peças desta aula precisam sair do freezer ${r.h} h antes (desde ${ddmm(r.dias[0])}), e esse período coincide com: ${choque.map(a=>`${a.pratica} em ${ddmm(a.data)}`).join('; ')}.`)}
 if(P.especial==='ultimo'&&janelas.w4?.fim&&data!==janelas.w4.fim)av.push(`Traqueostomia e cricotireoidostomia são previstas para o último dia do ano letivo (${ddmm(janelas.w4.fim)}).`);
 for(const id of ids){
  const p=pecas.find(x=>x.id===id);if(!p)continue;const pa=papelDe(id),cod=`${p.codigo} (${PL.PAPEIS[pa].nome})`;
  if(!pecaLivre(p,data))av.push(`${cod}: indisponível nesta data.`);
  if(!w)continue;
  if(!PL.temPasso(pa,w,s)){av.push(`${cod}: esta prática não está no traçado da peça nesta janela.`);continue}
  const us=usosDe(id,ignorar);
  const dup=us.find(u=>u.s===s&&u.w===w);if(dup)av.push(`${cod}: já tem “${nomeP(s)}” nesta janela (${ddmm(dup.data)}).`);
  if(P.reveza&&!dup){const out=us.find(u=>u.s===s);if(out)av.push(`${cod}: já recebeu a demonstração do Básico no outro semestre; o plano reveza os membros, use outra peça.`)}
  const faltam=PL.antecessores(pa,w,s).filter(x=>!PL.PASSOS[x].reveza&&!us.some(u=>u.s===x&&u.w===w&&u.data<data));
  if(faltam.length)av.push(`Fora da ordem do traçado: ${cod} ainda não passou por ${faltam.map(nomeP).join(', ')}.`);
  const depois=PL.sucessores(pa,w,s).filter(x=>us.some(u=>u.s===x&&u.w===w&&u.data<=data));
  if(depois.length)av.push(`${cod}: já recebeu etapa mais invasiva antes desta (${depois.map(nomeP).join(', ')}).`);
  const novo=PL.desgaste(pa,[...us,{s,w}]);if(novo>PL.TETO[PL.PAPEIS[pa].tipo]||0)av.push(`${cod}: o desgaste passaria de 100% (${novo}%).`);
 }
 return [...new Set(av)];
}

/* ---------- Entrada ---------- */
function normUni(id,x){
 const fer=Array.isArray(x.feriados)?x.feriados.filter(f=>f&&/^\d\d-\d\d$/.test(String(f.dia))).map(f=>({dia:String(f.dia),nome:String(f.nome||'Feriado local'),tipo:String(f.tipo||'Feriado local')})):[];
 return{id,nome:String(x.nome||''),uf:String(x.uf||'').toUpperCase(),cidade:String(x.cidade||''),feriados:fer};
}
function renderEntrada(){
 const ultima=unidades.find(u=>u.id===ls.get('idomed-unidade'));
 const ufs=[...new Set(unidades.map(u=>u.uf))].sort();
 $('esub').textContent=unidades.length?'Escolha o estado, a cidade e a unidade em que você dará aula.':'Nenhuma unidade cadastrada ainda.';
 $('fent').hidden=!unidades.length;
 opts($('euf'),ufs.map(u=>[u,(UFS[u]||u)]),$('euf').value||ultima?.uf);
 const cids=[...new Set(unidades.filter(u=>u.uf===$('euf').value).map(u=>u.cidade))].sort((a,b)=>a.localeCompare(b,'pt'));
 opts($('ecid'),cids.map(c=>[c,c]),$('ecid').value||ultima?.cidade);
 renderOps(ultima?.id);
}
function renderOps(marcar){
 const lst=unidades.filter(u=>u.uf===$('euf').value&&u.cidade===$('ecid').value).sort((a,b)=>a.nome.localeCompare(b.nome,'pt'));
 const atual=$('eun').value||marcar;
 opts($('eun'),[['','Selecione a unidade'],...lst.map(u=>[u.id,u.nome])],lst.length===1?lst[0].id:atual);
 $('eun').options[0].disabled=true;
}
$('euf').addEventListener('change',()=>{$('ecid').value='';$('eun').value='';renderEntrada()});
$('ecid').addEventListener('change',()=>{$('eun').value='';renderOps()});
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
 ver=new Date();ver.setDate(1);sel=hojeIso;aulas=[];pecas=[];janelas={};papeis={};jSujo=false;pFiltro='';$('pbusca').value='';$('psexo').value='';
 assinar();
 const h=location.hash.slice(1);$('umodo').hidden=!dono;mostrar(dono&&['pecas','aprovacoes','plano'].includes(h)?h:'cal');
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
 const [rp,rj,ra]=await Promise.all([
  sb.from('pecas').select('*').eq('unidade_id',uid),
  sb.from('planos').select('*').eq('unidade_id',uid).maybeSingle(),
  dono?sb.from('aulas').select('*').eq('unidade_id',uid):sb.rpc('agenda_publica',{p_unidade:uid})
 ]);
 if(uni?.id!==uid)return;
 const err=rp.error||rj.error||ra.error;
 if(err){$('aviso').textContent='Não foi possível atualizar a agenda: '+msgErro(err);return}
 pecas=(rp.data||[]).map(r=>normPeca(r.id,r)).filter(p=>p.codigo);
 janelas={};const jx=rj.data?.janelas||{};
 for(const j of PL.JANELAS){const v=jx[j.id];if(v&&/^\d{4}-\d\d-\d\d$/.test(v.ini)&&/^\d{4}-\d\d-\d\d$/.test(v.fim))janelas[j.id]={ini:v.ini,fim:v.fim}}
 aulas=(ra.data||[]).map(r=>normAula(r.id,r)).filter(a=>/^\d{4}-\d\d-\d\d$/.test(a.data));
 $('aviso').textContent=dono?'Modo coordenação: você vê e edita tudo desta unidade.':'A agenda se atualiza sozinha a cada 30 segundos.';
 recalcPapeis();renderTudo();if($('dlg').open)renderForm();
}
function normAula(id,x){
 return{id,data:String(x.data||''),professor:String(x.professor||''),turma:String(x.turma||''),ciclo:String(x.ciclo||''),inicio:String(x.inicio||'').slice(0,5),fim:String(x.fim||'').slice(0,5),status:String(x.status||'pendente'),motivo:String(x.motivo||''),avisos:Array.isArray(x.avisos)?x.avisos.map(String):[],
  pratica:String(x.pratica||''),passo:PL.PASSOS[x.passo]?String(x.passo):'',janela:PL.JANELAS.some(j=>j.id===x.janela)?String(x.janela):'',
  pecas:(Array.isArray(x.pecas)?x.pecas:[]).filter(q=>q&&q.id).map(q=>({id:String(q.id),codigo:String(q.codigo||''),segmento:String(q.segmento||''),papel:PL.PAPEIS[q.papel]?String(q.papel):''})),
  criadoEm:x.criado_em,atualizadoEm:String(x.atualizado_em||'')};
}
function normPeca(id,x){
 return{id,codigo:String(x.codigo||''),segmento:String(x.segmento||''),sexo:String(x.sexo||''),situacao:x.situacao==='indisponivel'?'indisponivel':'disponivel',obs:String(x.obs||''),
  papel:PL.PAPEIS[x.papel]?String(x.papel):'',
  bloqueios:(Array.isArray(x.bloqueios)?x.bloqueios:[]).filter(b=>b&&/^\d{4}-\d\d-\d\d$/.test(b.ini)&&/^\d{4}-\d\d-\d\d$/.test(b.fim)).map(b=>({ini:b.ini,fim:b.fim,motivo:String(b.motivo||'')}))};
}

/* ---------- Abas ---------- */
const ABAS=[['tcal','cal','vcal'],['tapr','aprovacoes','vapr'],['tpla','plano','vpla'],['tpec','pecas','vpec']];
function mostrar(v){
 view=v;
 for(const[b,k,m]of ABAS){$(m).hidden=v!==k;$(b).classList.toggle('on',v===k);$(b).setAttribute('aria-selected',v===k)}
 $('vnav').style.visibility=v==='cal'?'':'hidden';
 $('vsub').textContent={cal:'Escolha uma data no calendário para solicitar sua aula.',pecas:'Cadastro das peças: o que você altera aqui reajusta o plano na hora.',aprovacoes:'Toda solicitação só vira aula depois da sua aprovação.',plano:'Janelas de descongelamento e traçado das peças ao longo do ano.'}[v];
 if(!modoProf)try{history.replaceState(null,'',v==='cal'?location.pathname+location.search:'#'+v)}catch(e){}
 renderTudo();
}
for(const[b,k]of ABAS)$(b).addEventListener('click',()=>mostrar(k));
function renderTudo(){
 if(!uni)return;
 $('tpec').hidden=$('tapr').hidden=$('tpla').hidden=!dono;
 const np=aulas.filter(a=>status(a)==='pendente').length;
 $('tcnt').hidden=!np;$('tcnt').textContent=np;
 if(view==='cal'){renderCal();renderDia()}
 else if(view==='pecas')renderPecas();
 else if(view==='plano')renderPlano();
 else renderAprov();
}

/* ---------- Calendário ---------- */
const doDia=d=>aulas.filter(a=>a.data===d).sort((a,b)=>a.inicio.localeCompare(b.inicio));
/* uma prática por dia: qualquer aula pendente ou aprovada ocupa a data */
function ocupacaoDia(k,ignorar){const l=aulas.filter(a=>a.data===k&&a.id!==ignorar&&status(a)!=='recusada');if(!l.length)return null;return{st:l.some(a=>status(a)==='aprovada')?'aprovada':'pendente',aulas:l}}
const ROTD={aprovada:'Reservada',pendente:'Em avaliação'};
function podeSolicitar(k){const bl=bloqueio(k);if(somenteLeitura||ocupacaoDia(k))return false;if(!dono&&k<hojeIso)return false;if(!bl)return true;if(bl.tipoB==='fer')return false;return dono}
function msgOcupada(o){return o.st==='aprovada'?'Esta data já tem uma prática agendada e aprovada. Escolha outra data.':'Esta data já tem uma prática agendada, em avaliação pela coordenação. Escolha outra data.'}
function msgFora(){return temJanelas()?'Esta data está fora das janelas de descongelamento: não é possível agendar.':'A coordenação ainda não abriu as janelas de descongelamento deste ano.'}
function renderCal(){
 $('mes').textContent=cap(fmtMes.format(ver));
 const ini=new Date(ver.getFullYear(),ver.getMonth(),1-ver.getDay());
 let h='';
 for(let i=0;i<42;i++){
  const d=new Date(ini);d.setDate(ini.getDate()+i);
  const k=iso(d),lst=doDia(k).filter(a=>status(a)!=='recusada'),out=d.getMonth()!==ver.getMonth(),bl=bloqueio(k);
  if(i===35&&out)break;
  const oc=bl?.tipoB==='fer'?null:ocupacaoDia(k),ij=inicioJanela(k);
  const cls=[out?'out':'',k===hojeIso?'hoje':'',k===sel?'sel':'',bl?'b-'+bl.tipoB:'',bl?.tipoB==='fer'?'fer':'',bl?.tipoB==='con'?'con':'',bl?.tipoB==='fora'&&!oc?'fora':'',bl?.tipoB==='desc'&&!oc?'descg':'',oc?(oc.st==='aprovada'?'res-ok':'res-pend'):''].join(' ');
  let corpo=ij?`<span class="dsc">${SNOW}Desc. ${ij.desc}</span>`:'';
  corpo+=bl?.tipoB==='fer'?`<span class="fn">${esc(bl.nome)}</span>`:bl?.tipoB==='desc'&&!oc?`<span class="dg" title="Peças em descongelamento">${SNOW}<span>Descong.</span></span>`:(bl?.tipoB==='con'&&!oc?'<span class="cn">Sob consulta</span>':'');
  if(oc){const a=oc.aulas.find(x=>status(x)===oc.st)||oc.aulas[0];corpo+=`<span class="rl s-${oc.st}">${ICO[oc.st]}<span>${ROTD[oc.st]}</span></span><span class="ct">${esc(a.inicio)} · ${esc(a.pratica)}</span>`}
  const lab=cap(fmtDia.format(d))+(bl?', '+bl.nome:'')+(oc?', '+(oc.st==='aprovada'?'data reservada':'data em avaliação pela coordenação'):'');
  h+=`<button data-d="${k}" class="${cls}" aria-label="${esc(lab)}"><span class="n">${d.getDate()}</span>${corpo}${lst.length?`<span class="dots">${[...new Set(lst.map(status))].map(st=>`<i class="s-${st}"></i>`).join('')}</span>`:(bl&&bl.tipoB!=='fora'?'<span class="dot"></span>':'')}</button>`;
 }
 $('grid').innerHTML=h;
}
function renderDia(){
 const d=fromIso(sel),lst=doDia(sel).filter(a=>status(a)!=='recusada'),bl=bloqueio(sel),w=janelaDe(sel),J=PL.JANELAS.find(j=>j.id===w);
 $('deye').textContent=bl&&bl.tipoB!=='fora'?bl.tipo:(J?J.nome:(sel===hojeIso?'Hoje':'Dia selecionado'));
 $('dtit').textContent=cap(fmtDia.format(d));
 $('dsub').textContent=bl?.tipoB==='fer'?'Agendamento bloqueado neste dia':lst.length?`${lst.length} aula${lst.length>1?'s':''} neste dia`:'Nenhuma aula neste dia';
 const c=$('dcorpo');const oc=bl?.tipoB==='fer'?null:ocupacaoDia(sel);
 c.innerHTML=bl?.tipoB==='fer'?`<div class="bloq"><strong>${esc(bl.nome)}</strong><span>Não é possível agendar aulas em feriados e pontos facultativos. Escolha outra data.</span></div>`
  :bl?.tipoB==='desc'&&!oc?`<div class="bloq desc-msg"><strong>${SNOW} Peças em descongelamento</strong><span>Neste dia as peças estão saindo do freezer para a próxima prática (${esc(descTxt(bl.lista))}). ${dono?'Como coordenação, você pode registrar a aula mesmo assim.':'Não é possível agendar nesta data: escolha outra.'}</span></div>`
  :bl?.tipoB==='fora'&&!oc?`<div class="bloq con-msg"><strong>Fora das janelas de descongelamento</strong><span>${temJanelas()?'As peças só ficam disponíveis dentro das janelas definidas pela coordenação.':'A coordenação ainda não abriu as janelas de descongelamento deste ano.'}${dono?' Como coordenação, você pode registrar a aula mesmo assim.':''}</span></div>`
  :bl?.tipoB==='con'&&!oc?`<div class="bloq con-msg"><strong>Segunda-feira: agendamento sob consulta</strong><span>${MSG_SEG}${dono?' Como coordenação, você pode registrar a aula mesmo assim.':''}</span></div>`:'';
 if(oc)c.innerHTML+=`<div class="bloq res-msg s-${oc.st}"><strong>${ICO[oc.st]}${oc.st==='aprovada'?'Data reservada':'Data em avaliação pela coordenação'}</strong><span>Já existe uma prática agendada neste dia. É possível apenas uma prática por dia${dono?'.':': escolha outra data.'}</span></div>`;
 if(lst.length)c.insertAdjacentHTML('beforeend','<ul class="lista">'+lst.map(a=>{const st=status(a);
  return`<li><button class="item" data-id="${esc(a.id)}"><span class="hr">${esc(a.inicio)}<small>até ${esc(a.fim)}</small></span><span><strong>${esc(a.pratica)}</strong><span class="m">${[a.professor,PL.CICLOS[a.ciclo]||a.ciclo,a.turma].filter(Boolean).map(esc).join(' · ')}</span>${a.pecas.length?`<span class="pcs">${a.pecas.map(q=>`<span title="${esc(q.segmento)}">${esc(q.codigo)}</span>`).join('')}</span>`:''}<span style="display:block;margin-top:8px">${badge(st)}</span></span></button></li>`}).join('')+'</ul>');
 else if(!bl)c.insertAdjacentHTML('beforeend','<p class="vazio">Dia livre para agendamento.</p>');
 $('nova').hidden=somenteLeitura;$('nova').disabled=!podeSolicitar(sel);
 $('nova').textContent=oc?(oc.st==='aprovada'?'Data já reservada':'Data em avaliação'):bl?.tipoB==='fer'?'Agendamento bloqueado':bl?.tipoB==='desc'?(dono?'Registrar aula (coordenação)':'Peças em descongelamento'):bl?.tipoB==='fora'?(dono?'Registrar aula (coordenação)':'Fora das janelas'):bl?.tipoB==='con'?(dono?'Registrar aula (coordenação)':'Agendamento sob consulta'):(dono?'Registrar aula neste dia':'Solicitar aula neste dia');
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
 else if(bl?.tipoB==='desc'&&!dono)toast('Peças em descongelamento para a próxima prática: não é possível agendar nesta data.');
 else if(bl?.tipoB==='fora'&&!dono)toast(msgFora());
 else if(bl?.tipoB==='con'&&!dono)toast('Segunda-feira: '+MSG_SEG);
 else if(!somenteLeitura)abrir()});
$('dcorpo').addEventListener('click',e=>{const b=e.target.closest('.item');if(b&&dono)abrir(b.dataset.id)});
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
 if(!a&&!podeSolicitar(sel)){const bl=bloqueio(sel),oc=ocupacaoDia(sel);toast(oc?msgOcupada(oc):bl?.tipoB==='desc'?'Peças em descongelamento para a próxima prática: não é possível agendar nesta data.':bl?.tipoB==='fora'?msgFora():bl?.tipoB==='con'?'Segunda-feira: '+MSG_SEG:bl?bl.nome+': agendamento bloqueado.':'Você está em modo de visualização.');return}
 editId=id||null;fAnt=a;delArmado=false;fData=a?a.data:sel;fLer=!!a&&!dono;
 $('ftit').textContent=a?(dono?'Solicitação de aula':'Aula agendada'):(dono?'Registrar aula':'Solicitar aula');
 const J=PL.JANELAS.find(j=>j.id===janelaDe(fData));
 $('fdata').textContent=cap(fmtDia.format(fromIso(fData)))+' · '+uni.nome+(J?' · '+J.nome:'');
 $('fprof').value=a?a.professor:(ls.get('idomed-prof')||'');
 $('fciclo').value=a?.ciclo||ls.get('idomed-ciclo')||'';$('fturma').value=a?a.turma:(ls.get('idomed-turma')||'');
 $('fini').value=a?a.inicio:'';$('ffim').value=a?a.fim:'';
 $('fpasso').dataset.v=a?.passo||'';$('fpasso').value='';
 fSel=new Set((a?.pecas||[]).map(q=>q.id));fToque=!!a;
 renderForm();
 $('ferr').style.color=fLer?'var(--mute)':'';
 $('ferr').textContent=fLer?`${ROT[status(a)][1]}. Para alterar ou cancelar esta aula, fale com a coordenação.`:(a&&status(a)==='aprovada'?'Atenção: alterar uma aula aprovada faz ela voltar para aprovação.':'');
 $('fdel').hidden=!a||somenteLeitura||fLer;$('fdel').textContent='Excluir';
 $('fok').textContent=a?'Salvar alterações':(dono?'Registrar aula':'Solicitar');$('fok').hidden=somenteLeitura||fLer;
 $('fcan').textContent=fLer?'Fechar':'Cancelar';
 for(const i of $('form').querySelectorAll('input,select'))i.disabled=somenteLeitura||fLer;
 $('dlg').showModal();
 (a?$('fini'):($('fprof').value?($('fciclo').value?$('fturma'):$('fciclo')):$('fprof'))).focus();
}
let fToque=false;/* o professor já mexeu na seleção de peças? */
function renderForm(){
 const w=janelaDe(fData),ciclo=$('fciclo').value,disp=ciclo?passosDisponiveis(w,ciclo):new Map();
 const atual=$('fpasso').value||$('fpasso').dataset.v||'';
 const lista=[...disp.keys()].sort((a,b)=>PL.PASSOS[a].rank-PL.PASSOS[b].rank||PL.PASSOS[a].nome.localeCompare(PL.PASSOS[b].nome,'pt'));
 if(atual&&!disp.has(atual)&&PL.PASSOS[atual])lista.unshift(atual);
 const vazio=!ciclo?'Escolha primeiro o ciclo':lista.length?'Selecione a prática':(w?'Nenhuma prática do plano para este ciclo nesta janela':'Data fora das janelas de descongelamento');
 opts($('fpasso'),[['',vazio],...lista.map(s=>{const P=PL.PASSOS[s];return[s,`${P.nome} · ${P.fmt==='H'?'hands-on':'demonstrativa'}`]})],atual);
 $('fpasso').options[0].disabled=true;
 const s=$('fpasso').value,P=PL.PASSOS[s];
 $('fdica').innerHTML=P?`${FMT(P.fmt)} Etapa: ${esc(PL.ETAPAS[P.rank]||'')} · desgaste previsto ${P.meta}% por peça${P.reveza?' · demonstração em 1 MMSS e 1 MMII, revezados entre os semestres':''}`:'';
 renderFormPecas();
}
function renderFormPecas(){
 const s=$('fpasso').value,w=janelaDe(fData);
 if(!s){$('fplist').innerHTML=`<p class="pvazio">${$('fciclo').value?'Escolha a prática para ver as peças do traçado.':'Escolha o ciclo e a prática para ver as peças.'}</p>`;contar();renderAvisos();return}
 const doTracado=pecasDoPasso(s,w).map(p=>p.id);
 if(!fToque){fSel=new Set(sugestao(s,w,fData,editId))}
 const tipoAlvo=doTracado.length?PL.PAPEIS[papelDe(doTracado[0])].tipo:'torso';
 const outras=pecas.filter(p=>!doTracado.includes(p.id)&&(fSel.has(p.id)||(['torso','membro','outro'].includes(PL.PAPEIS[papelDe(p.id)].tipo)&&p.segmento!=='Cabeça'&&(PL.PAPEIS[papelDe(p.id)].tipo===tipoAlvo||papelDe(p.id)==='RES'))));
 const card=p=>{const pa=papelDe(p.id),ant=antesDe(p.id,fData,editId),atual=PL.desgaste(pa,ant),novo=PL.desgaste(pa,[...ant,{s,w:w||'w1'}]),livre=pecaLivre(p,fData);
  return`<label class="pc${!livre?' ind':''}"><input type="checkbox" value="${esc(p.id)}"${fSel.has(p.id)?' checked':''}${somenteLeitura||fLer?' disabled':''}><span><b>${esc(p.codigo)}<span class="pp">${esc(PL.PAPEIS[pa].nome)}</span></b><small>${esc(p.segmento)} · ${esc(p.sexo)}${livre?'':' · indisponível nesta data'}</small><small>desgaste ${atual}% → ${novo}%</small></span></label>`};
 const ord=(a,b)=>PL.ORDEM_PAPEIS.indexOf(papelDe(a.id))-PL.ORDEM_PAPEIS.indexOf(papelDe(b.id))||a.codigo.localeCompare(b.codigo);
 const tr=pecas.filter(p=>doTracado.includes(p.id)).sort(ord);
 $('fplist').innerHTML=(tr.length?`<p class="pgrp">Previstas no traçado para esta prática</p>`+tr.map(card).join(''):`<p class="pvazio">Nenhuma peça desta unidade está prevista para esta prática${w?' nesta janela':''}.</p>`)
  +(outras.length?`<p class="pgrp">Outras peças (fora do traçado desta prática: a solicitação vai com aviso)</p>`+outras.sort(ord).map(card).join(''):'');
 contar();renderAvisos();
}
function contar(){const n=fSel.size;$('fpcount').textContent=n?`${n} selecionada${n>1?'s':''}`:'nenhuma selecionada'}
function renderAvisos(){
 const s=$('fpasso').value,box=$('favs');
 if(!s||fLer){box.hidden=true;return}
 const av=avisosPara(fData,s,[...fSel],editId,$('fini').value);
 box.hidden=false;box.className='avs'+(av.length?'':' ok');
 box.innerHTML=av.length?`<strong>Atenção: esta solicitação foge do plano</strong><ul>${av.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p style="margin:8px 0 0;color:var(--mute);font-size:12.5px">Você ainda pode enviar: a coordenação verá estes avisos antes de aprovar.</p>`:`<strong>${ICO.aprovada} Dentro do plano: ordem do traçado e desgaste conferidos.</strong>`;
}
$('fini').addEventListener('change',()=>{if($('dlg').open)renderAvisos()});
$('fciclo').addEventListener('change',()=>{$('fpasso').value='';$('fpasso').dataset.v='';fToque=false;renderForm()});
$('fpasso').addEventListener('change',()=>{fToque=false;$('fpasso').dataset.v=$('fpasso').value;renderForm();$('ferr').textContent=''});
$('fplist').addEventListener('change',e=>{const i=e.target;if(i.type!=='checkbox')return;fToque=true;
 if(i.checked)fSel.add(i.value);else fSel.delete(i.value);contar();renderAvisos();if(fSel.size)$('ferr').textContent=''});
$('form').addEventListener('submit',async e=>{
 e.preventDefault();if(fLer)return;
 $('ferr').style.color='';
 const v={professor:$('fprof').value.trim(),ciclo:$('fciclo').value,turma:$('fturma').value.trim(),inicio:$('fini').value,fim:$('ffim').value,passo:$('fpasso').value};
 const falta=[['professor','Preencha o nome do professor.'],['ciclo','Selecione o ciclo.'],['turma','Informe a turma.'],['inicio','Preencha o horário de início.'],['fim','Preencha o horário de término.'],['passo','Selecione a prática.']].find(([k])=>!v[k]);
 if(falta){$('ferr').textContent=falta[1];return}
 if(v.fim<=v.inicio){$('ferr').textContent='O término precisa ser depois do início.';return}
 if(!fSel.size){$('ferr').textContent='Selecione ao menos uma peça para a aula.';return}
 {const oc=ocupacaoDia(fData,editId);if(oc){$('ferr').textContent=msgOcupada(oc);return}}
 if(!fAnt&&!podeSolicitar(fData)){$('ferr').textContent='Esta data está bloqueada para agendamento.';return}
 const agora=new Date().toISOString(),w=janelaDe(fData);
 const avisos=avisosPara(fData,v.passo,[...fSel],editId,v.inicio);
 const pcs=[...fSel].map(id=>{const p=pecas.find(x=>x.id===id);return{id,codigo:p?.codigo||'',segmento:p?.segmento||'',papel:papelDe(id)}});
 ls.set('idomed-prof',v.professor);ls.set('idomed-ciclo',v.ciclo);ls.set('idomed-turma',v.turma);
 $('fok').disabled=true;
 try{
  let r;
  if(dono){
   const row={unidade_id:uni.id,data:fData,inicio:v.inicio,fim:v.fim,professor:v.professor,ciclo:v.ciclo,turma:v.turma,passo:v.passo,pratica:PL.PASSOS[v.passo].nome,janela:w||'',pecas:pcs,avisos,atualizado_em:agora};
   r=editId?await sb.from('aulas').update(row).eq('id',editId):await sb.from('aulas').insert({...row,status:'aprovada',decidido_em:agora});
  }else{
   r=await sb.rpc('solicitar_aula',{p_unidade:uni.id,p_data:fData,p_inicio:v.inicio,p_fim:v.fim,p_professor:v.professor,p_ciclo:v.ciclo,p_turma:v.turma,p_passo:v.passo,p_pratica:PL.PASSOS[v.passo].nome,p_pecas:pcs,p_avisos:avisos});
  }
  if(r.error)throw r.error;
  $('dlg').close();toast(dono?(editId?'Aula atualizada.':'Aula registrada e aprovada.'):'Solicitação enviada. Aguarde a aprovação da coordenação.');
  carregarDados();
 }catch(err){$('ferr').textContent=msgErro(err)}
 finally{$('fok').disabled=false}
});
$('fcan').addEventListener('click',()=>$('dlg').close());
$('fdel').addEventListener('click',async()=>{
 if(!delArmado){delArmado=true;$('fdel').textContent='Confirmar exclusão';return}
 try{
  const r=await sb.from('aulas').delete().eq('id',editId);if(r.error)throw r.error;
  $('dlg').close();toast('Aula excluída.');carregarDados();
 }catch(e){$('ferr').textContent='Não foi possível excluir agora.'}
});

/* ---------- Aprovações (somente a coordenação) ---------- */
function renderAprov(){
 const cont={pendente:0,aprovada:0,recusada:0};for(const a of aulas)cont[status(a)]++;
 $('arsumo').textContent=`${cont.pendente} pendente${cont.pendente===1?'':'s'} · ${cont.aprovada} aprovada${cont.aprovada===1?'':'s'} · ${cont.recusada} recusada${cont.recusada===1?'':'s'}`;
 for(const b of $('afilt').children){const f=b.dataset.f;b.classList.toggle('on',f===aFiltro);b.setAttribute('aria-pressed',f===aFiltro);b.textContent={pendente:'Pendentes',aprovada:'Aprovadas',recusada:'Recusadas'}[f]+(cont[f]?' · '+cont[f]:'')}
 const lst=aulas.filter(a=>status(a)===aFiltro).sort((a,b)=>(a.data+a.inicio).localeCompare(b.data+b.inicio));
 $('areqs').innerHTML=lst.length?lst.map(a=>{const d=fromIso(a.data),st=status(a),P=PL.PASSOS[a.passo],J=PL.JANELAS.find(j=>j.id===janelaDe(a.data));
  const outros=aulas.filter(o=>o.id!==a.id&&o.data===a.data&&status(o)!=='recusada');
  const cAp=outros.filter(o=>status(o)==='aprovada'),cPe=outros.filter(o=>status(o)==='pendente');
  const desc=o=>`${esc(o.pratica)} (${esc(o.inicio)}–${esc(o.fim)}, ${esc(o.professor)})`;
  const av=a.passo&&st!=='recusada'?avisosPara(a.data,a.passo,a.pecas.map(q=>q.id),a.id,a.inicio):[];
  const bloqApr=aFiltro==='pendente'&&cAp.length>0;
  const pcs=a.pecas.map(q=>{const p=pecas.find(x=>x.id===q.id);const pa=papelDe(q.id);const ant=antesDe(q.id,a.data,a.id);const des=p&&a.passo?`${PL.desgaste(pa,ant)}→${PL.desgaste(pa,[...ant,{s:a.passo,w:a.janela||janelaDe(a.data)||'w1'}])}%`:'';
   return`<span title="${esc(q.segmento)}">${esc(q.codigo)} · ${esc(PL.PAPEIS[pa]?.nome||'')}${des?' · '+des:''}</span>`}).join('');
  return`<li class="req s-${st}"><div class="dt"><strong>${d.getDate()}</strong><span>${esc(fmtMesC.format(d).replace(/\./g,''))}</span></div>
  <div><h3>${esc(a.pratica)}${P?' '+FMT(P.fmt):''}</h3><div class="m">${esc(a.inicio)}–${esc(a.fim)} · ${esc(a.professor)}${a.ciclo?' · '+esc(PL.CICLOS[a.ciclo]||a.ciclo):''}${a.turma?' · '+esc(a.turma):''}${J?' · '+esc(J.nome):''}</div>
  ${a.pecas.length?`<div class="pcs">${pcs}</div>`:''}
  ${cAp.length&&st!=='recusada'?`<div class="bad">Já existe aula aprovada neste dia: ${cAp.map(desc).join('; ')}.</div>`:''}
  ${cPe.length&&st==='pendente'?`<div class="alt">Outra solicitação pendente para o mesmo dia: ${cPe.map(desc).join('; ')}. Só uma pode ser aprovada.</div>`:''}
  ${bloqueio(a.data)?.tipoB==='con'?'<div class="alt">Segunda-feira: data sob consulta.</div>':''}
  ${av.map(x=>`<div class="alt">${esc(x)}</div>`).join('')}
  ${a.data<hojeIso&&aFiltro==='pendente'?'<div class="alt">A data desta solicitação já passou.</div>':''}
  ${aFiltro==='recusada'&&a.motivo?`<div class="alt" style="color:var(--rec)">Motivo: ${esc(a.motivo)}</div>`:''}</div>
  <div class="acts">${aFiltro==='pendente'?`<button class="btn del" data-rec="${esc(a.id)}">Recusar</button><button class="btn pri" data-ok="${esc(a.id)}"${bloqApr?' disabled title="Já existe aula aprovada neste dia"':''}>Aprovar</button>`:`<button class="btn" data-volta="${esc(a.id)}">Voltar para pendente</button>`}</div></li>`}).join('')
  :`<li class="vz">${{pendente:'Nenhuma solicitação aguardando aprovação.',aprovada:'Nenhuma aula aprovada ainda.',recusada:'Nenhuma solicitação recusada.'}[aFiltro]}</li>`;
}
async function decidir(id,st,motivo){
 const a=aulas.find(x=>x.id===id);if(!a)return;
 if(st==='aprovada'&&aulas.some(o=>o.id!==a.id&&o.data===a.data&&status(o)==='aprovada')){toast('Não é possível aprovar: já existe aula aprovada neste dia.');return false}
 try{
  const r=await sb.from('aulas').update({status:st,motivo:st==='recusada'?(motivo||''):'',decidido_em:st==='pendente'?null:new Date().toISOString()}).eq('id',id);
  if(r.error)throw r.error;
  a.status=st;a.motivo=st==='recusada'?(motivo||''):'';recalcPapeis();renderTudo();carregarDados();
  toast({aprovada:'Aula aprovada.',recusada:'Solicitação recusada.',pendente:'Solicitação voltou para pendente.'}[st]);
  return true;
 }catch(e){toast(msgErro(e));renderTudo();return false}
}
$('afilt').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;aFiltro=b.dataset.f;renderAprov()});
$('areqs').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ok){b.disabled=true;await decidir(b.dataset.ok,'aprovada');}
 else if(b.dataset.volta){b.disabled=true;await decidir(b.dataset.volta,'pendente');}
 else if(b.dataset.rec){recId=b.dataset.rec;const a=aulas.find(x=>x.id===recId);$('rsub').textContent=a?`${a.pratica} · ${ddmm(a.data)} · ${a.professor}`:'';$('rmot').value='';$('rerr').textContent='';$('drec').showModal();$('rmot').focus()}});
$('rcan').addEventListener('click',()=>$('drec').close());
$('rform').addEventListener('submit',async e=>{e.preventDefault();$('rok').disabled=true;if(await decidir(recId,'recusada',$('rmot').value.trim()))$('drec').close();$('rok').disabled=false});

/* ---------- Plano do semestre (somente a coordenação) ---------- */
function renderPlano(){
 if(!jSujo&&!$('jan').contains(document.activeElement))
  $('jan').innerHTML=PL.JANELAS.map(j=>`<div class="jc"><div><strong>${esc(j.nome)}</strong><br><small>${SNOW} Descongelamento ${j.desc} · lado ${j.lado==='R'?'direito':'esquerdo'}</small></div><div class="row"><label>Início<input type="date" data-j="${j.id}" data-k="ini" value="${esc(janelas[j.id]?.ini||'')}"></label><label>Fim<input type="date" data-j="${j.id}" data-k="fim" value="${esc(janelas[j.id]?.fim||'')}"></label></div></div>`).join('');
 /* papéis */
 const grupos={};for(const p of pecas){const pa=papelDe(p.id);(grupos[pa]=grupos[pa]||[]).push(p)}
 const itens=PL.ORDEM_PAPEIS.filter(pa=>grupos[pa]?.length||PL.PAPEIS[pa].unico).map(pa=>{const ps=(grupos[pa]||[]).sort((a,b)=>a.codigo.localeCompare(b.codigo));
  return`<li${!ps.length?' class="w"':''}><b>${esc(PL.PAPEIS[pa].nome)}</b><span>${ps.length?ps.map(p=>`${esc(p.codigo)} <small style="color:var(--mute)">(${esc(p.segmento.toLowerCase())}, ${esc(p.sexo.toLowerCase())}${papeis[p.id]?.origem==='coordenação'?', fixado por você':''})</small>`).join(' · '):'Sem peça: '+esc(PL.PAPEIS[pa].desc.toLowerCase())}</span></li>`});
 $('ajs').innerHTML=itens.join('')+ajustes.filter(x=>!/nenhuma peça/.test(x.txt)).map(x=>`<li class="w"><b>Ajuste</b><span>${esc(x.txt)}</span></li>`).join('');
 /* traçado */
 const statusPasso=(ids,s,w)=>{let ap=0,pe=0;for(const id of ids){const u=usosDe(id).find(u=>u.s===s&&u.w===w);if(u)u.st==='aprovada'?ap++:pe++}const n=PL.PASSOS[s].reveza?Math.min(1,ids.length):ids.length;return{ap:Math.min(ap,n),pe:Math.min(pe,Math.max(0,n-ap)),n}};
 const chip=(s,ids,w)=>{const P=PL.PASSOS[s],r=statusPasso(ids,s,w),cls=r.n&&r.ap===r.n?'s-aprovada':(r.ap||r.pe)?'s-pendente':(P.fmt==='H'?'h':'');
  return`<span class="${cls}" title="${esc(P.nome)} · ${PL.CICLOS[P.ciclo]||'todos os ciclos'} · ${P.fmt==='H'?'hands-on':'demonstrativa'} · ${P.meta}%">${esc(P.curto)}${r.n>1&&(r.ap||r.pe)?` ${r.ap+r.pe}/${r.n}`:''}</span>`};
 const tIds=['T1','T2','T3','T4'].flatMap(pa=>grupos[pa]||[]).map(p=>p.id);
 let h='<thead><tr><th rowspan="2">Peça</th><th colspan="2">1º semestre · lado direito</th><th colspan="2">2º semestre · lado esquerdo</th></tr><tr>'+PL.JANELAS.map(j=>`<th>Janela ${j.letra} ${janelas[j.id]?`· ${ddmm(janelas[j.id].ini)}–${ddmm(janelas[j.id].fim)}`:'· sem datas'}</th>`).join('')+'</tr></thead><tbody>';
 h+=`<tr><td><strong>Bancadas</strong><small>hands-on · T1 a T4 juntas</small></td>${PL.JANELAS.map(j=>`<td><div class="chips">${PL.BANC[j.letra].map(([s])=>chip(s,tIds,j.id)).join('')}</div></td>`).join('')}</tr>`;
 for(const pa of ['T1','T2','T3','T4','CORPO','MS','MI']){
  const ps=grupos[pa]||[],ids=ps.map(p=>p.id),P=PL.PAPEIS[pa];
  h+=`<tr><td><strong>${esc(P.nome)}</strong><small>${ps.length?ps.map(p=>esc(p.codigo)).join(', '):'sem peça'}</small><small>${esc(P.desc)}</small></td>`;
  const ultW=Math.max(-1,...ids.flatMap(id=>usosDe(id,null,true).map(u=>PL.JANELAS.findIndex(x=>x.id===u.w))));
  for(const[ji,j]of PL.JANELAS.entries()){
   const esp=P[j.id]||[];
   const real=ids.length&&ji<=ultW?Math.max(...ids.map(id=>{const us=usosDe(id,null,true).filter(u=>PL.JANELAS.findIndex(x=>x.id===u.w)<=PL.JANELAS.findIndex(x=>x.id===j.id));return PL.desgaste(pa,us)})):0;
   const meta=PL.ideal(pa,j.id);
   h+=`<td><div class="chips">${esp.length?esp.map(([s])=>chip(s,ids,j.id)).join(''):`<span>${P.banc?'só bancadas':(P.tipo==='membro'?'congelados':'—')}</span>`}</div>${meta||real?`<div class="bar${real>meta?' alto':''}"><i style="width:${Math.min(real,100)}%"></i><b style="left:calc(${Math.min(meta,100)}% - 1px)"></b></div><div class="barl"><span>${ji<=ultW?`real <strong>${real}%</strong>${ids.length>1?' (maior)':''}`:'ainda sem aulas'}</span><span>meta ${meta}%</span></div>`:''}</td>`;
  }
  h+='</tr>';
 }
 $('trc').innerHTML=h+'</tbody>';
}
$('jan').addEventListener('input',()=>{jSujo=true});
$('jsalvar').addEventListener('click',async()=>{
 const nov={};
 for(const j of PL.JANELAS){const ini=$('jan').querySelector(`[data-j="${j.id}"][data-k="ini"]`).value,fim=$('jan').querySelector(`[data-j="${j.id}"][data-k="fim"]`).value;
  if(!ini&&!fim)continue;if(!ini||!fim){$('jerr').textContent=`${j.nome}: preencha início e fim.`;return}if(fim<ini){$('jerr').textContent=`${j.nome}: o fim está antes do início.`;return}nov[j.id]={ini,fim}}
 const ord=PL.JANELAS.filter(j=>nov[j.id]);for(let i=1;i<ord.length;i++)if(nov[ord[i].id].ini<=nov[ord[i-1].id].fim){$('jerr').textContent=`${ord[i].nome} começa antes do fim da janela anterior.`;return}
 $('jerr').textContent='';
 try{const r=await sb.from('planos').upsert({unidade_id:uni.id,janelas:nov,atualizado_em:new Date().toISOString()});if(r.error)throw r.error;jSujo=false;janelas=nov;renderTudo();toast('Janelas salvas: o calendário dos professores já foi atualizado.')}
 catch(e){$('jerr').textContent=msgErro(e)}
});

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
  return`<tr><td class="cod c1">${esc(p.codigo)}</td><td class="c2"><span class="seg"><i></i>${esc(p.segmento)} · ${esc(p.sexo)}</span>${p.obs?`<div class="obs">${esc(p.obs)}</div>`:''}</td><td class="c3 desg"><strong>${esc(P.nome)}</strong> <span class="obs" style="display:inline">${papeis[p.id]?.origem==='coordenação'?'fixado':'automático'}</span>${['torso','membro'].includes(P.tipo)?`<div class="bar${d>90?' alto':''}"><i style="width:${Math.min(d,100)}%"></i></div><div class="barl"><span>desgaste <strong>${d}%</strong></span></div>`:''}</td><td class="c4">${situacaoTxt(p)}</td><td class="c5"><button class="btn" data-p="${esc(p.id)}">Editar</button></td></tr>`}).join('')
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
function abrirPeca(id){
 pEdit=id?pecas.find(p=>p.id===id):null;pDelArmado=false;
 $('ptit').textContent=pEdit?'Editar peça':'Cadastrar peça';$('psub').textContent=uni.nome+(pEdit?' · '+pEdit.codigo:'');
 $('pcod').value=pEdit?.codigo||'';$('pseg2').value=pEdit?.segmento||pFiltro||SEGS[0];$('psx').value=pEdit?.sexo||'Feminino';
 $('pst').value=pEdit?.situacao||'disponivel';$('pobs').value=pEdit?.obs||'';
 const auto=pEdit?PL.PAPEIS[papelDe(pEdit.id)]:null;
 opts($('ppapel'),[['',`Automático${pEdit&&papeis[pEdit.id]?.origem!=='coordenação'?' (hoje: '+auto.nome+')':''}`],...PL.ORDEM_PAPEIS.map(k=>[k,`${PL.PAPEIS[k].nome} · ${PL.PAPEIS[k].desc}`])],pEdit?.papel||'');
 $('ppapeldica').textContent='No automático, o plano distribui os torsos com membros em T1/T2 (masculinos) e T3/T4 (femininos), o torso com cabeça como corpo completo e os membros nos traçados de MMSS e MMII.';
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
 const doc={unidade_id:uni.id,codigo,segmento:$('pseg2').value,sexo:$('psx').value,situacao:$('pst').value,obs:$('pobs').value.trim(),papel,bloqueios,atualizado_em:new Date().toISOString()};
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

/* ---------- Gerenciar unidades ---------- */
opts($('auf'),Object.entries(UFS).map(([k,n])=>[k,n+' ('+k+')']),'RJ');
let aEdit=null,aDelArmado=false;
function renderAdmLista(){
 $('atit').textContent='Unidades';$('asub').textContent='Cadastre e edite as unidades que usam a agenda.';
 $('alista').hidden=false;$('aform').hidden=true;
 $('aul').innerHTML=unidades.length?[...unidades].sort((a,b)=>a.nome.localeCompare(b.nome,'pt')).map(u=>`<li><div><strong>${esc(u.nome)}</strong><small>${esc(u.cidade)} · ${esc(u.uf)} · ${u.feriados.length} ${u.feriados.length===1?'feriado local':'feriados locais'}</small></div><button class="btn" data-u="${esc(u.id)}">Editar</button></li>`).join(''):'<li><div><small>Nenhuma unidade cadastrada.</small></div></li>';
}
function abrirAdmForm(id){
 aEdit=id?unidades.find(u=>u.id===id):null;aDelArmado=false;
 $('atit').textContent=aEdit?'Editar unidade':'Nova unidade';$('asub').textContent=aEdit?aEdit.nome:'Os feriados nacionais e o bloqueio das segundas-feiras já entram automaticamente.';
 $('alista').hidden=true;$('aform').hidden=false;
 $('anome').value=aEdit?.nome||'';$('auf').value=aEdit?.uf||'RJ';$('acid').value=aEdit?.cidade||'';
 $('afer').value=(aEdit?.feriados||[]).map(f=>{const[m,d]=f.dia.split('-');return`${d}/${m} ${f.nome}${f.tipo&&f.tipo!=='Feriado local'?' - '+f.tipo:''}`}).join('\n');
 $('aerr').textContent='';$('adel').hidden=!aEdit;$('adel').textContent='Excluir unidade';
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
$('eadm').addEventListener('click',()=>{renderAdmLista();$('dadm').showModal()});
$('axx').addEventListener('click',()=>$('dadm').close());
$('anova').addEventListener('click',()=>abrirAdmForm());
$('avolta').addEventListener('click',renderAdmLista);
$('aul').addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(b)abrirAdmForm(b.dataset.u)});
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
  if(!aEdit){const r2=await sb.from('planos').upsert({unidade_id:id});if(r2.error)throw r2.error}
  await carregarUnidades();
  toast(aEdit?'Unidade atualizada.':'Unidade cadastrada.');renderAdmLista();
 }catch(err){$('aerr').textContent=msgErro(err)}
 finally{$('aok').disabled=false}
});
$('adel').addEventListener('click',async()=>{
 if(!aDelArmado){aDelArmado=true;$('adel').textContent='Confirmar: excluir unidade';$('aerr').textContent='Atenção: isso apaga também todas as aulas, peças e janelas desta unidade.';return}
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

