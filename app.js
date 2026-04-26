const STORAGE_KEY = 'secretaria_igreja_windows_pwa_v1'
const $ = (sel) => document.querySelector(sel)
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const today = () => new Date().toISOString().slice(0, 10)
const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const brDate = (v) => v ? new Date(`${v}T00:00:00`).toLocaleDateString('pt-BR') : ''
const money = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function prepareLogoFile(file, callback){
  const reader = new FileReader()
  reader.onload = () => {
    const img = new Image()
    img.onload = () => {
      const maxSide = 900
      const ratio = Math.min(1, maxSide / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height))
      const w = Math.max(1, Math.round((img.naturalWidth || img.width) * ratio))
      const h = Math.max(1, Math.round((img.naturalHeight || img.height) * ratio))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(img, 0, 0, w, h)
      callback({ data: canvas.toDataURL('image/jpeg', 0.9), width: w, height: h })
    }
    img.onerror = () => alert('Não foi possível carregar essa imagem de logo.')
    img.src = reader.result
  }
  reader.readAsDataURL(file)
}
const opt = (arr) => arr.map((x) => ({ value: x, label: x }))
const monthNow = () => new Date().getMonth() + 1
const CARD_TEMPLATES = [
  { id:'classic-blue', name:'01 - Clássico Azul' },
  { id:'navy-gold', name:'02 - Azul Marinho Premium' },
  { id:'green-ministry', name:'03 - Verde Ministério' },
  { id:'wine-elegant', name:'04 - Bordô Elegante' },
  { id:'silver-clean', name:'05 - Prata Clean' },
  { id:'royal-modern', name:'06 - Royal Moderno' }
]
const CERT_TEMPLATES = [
  { id:'cert-classic', name:'01 - Clássico Solene' },
  { id:'cert-blue', name:'02 - Azul Oficial' },
  { id:'cert-green', name:'03 - Verde Esperança' },
  { id:'cert-gold', name:'04 - Dourado Cerimonial' },
  { id:'cert-burgundy', name:'05 - Bordô Honorífico' },
  { id:'cert-minimal', name:'06 - Minimalista Moderno' }
]
const optionList = (list, selected) => list.map(item => `<option value="${item.id}" ${item.id===selected?'selected':''}>${esc(item.name)}</option>`).join('')
const templateName = (list, id) => (list.find(x => x.id===id) || list[0] || {}).name || ''

const MODULES = {
  membros: { title: 'Cadastro de Membros', icon: '👥', singular: 'membro', fields: [
    { key:'codigo', label:'Código', type:'text', required:true }, { key:'nome', label:'Nome completo', type:'text', required:true }, { key:'foto', label:'Foto', type:'file' },
    { key:'nascimento', label:'Nascimento', type:'date' }, { key:'sexo', label:'Sexo', type:'select', options: opt(['','Feminino','Masculino']) }, { key:'estadoCivil', label:'Estado civil', type:'select', options: opt(['','Solteiro(a)','Casado(a)','Divorciado(a)','Viúvo(a)','União estável']) },
    { key:'telefone', label:'Telefone/WhatsApp', type:'tel' }, { key:'email', label:'E-mail', type:'email' }, { key:'endereco', label:'Endereço', type:'text' }, { key:'bairro', label:'Bairro', type:'text' }, { key:'cidade', label:'Cidade', type:'text' },
    { key:'dataBatismo', label:'Data do batismo', type:'date' }, { key:'dataRecebimento', label:'Recebimento na igreja', type:'date' }, { key:'cargo', label:'Cargo/Função', type:'text' }, { key:'departamento', label:'Departamento/Ministério', type:'text' }, { key:'familia', label:'Família', type:'text' },
    { key:'situacao', label:'Situação', type:'select', options: opt(['Ativo','Afastado','Transferido','Visitante frequente','Falecido']) }, { key:'observacoes', label:'Observações e histórico', type:'textarea' }
  ]},
  visitantes: { title:'Visitantes e Novos Convertidos', icon:'🤝', singular:'visitante', fields:[
    { key:'nome', label:'Nome', type:'text', required:true }, { key:'telefone', label:'Telefone/WhatsApp', type:'tel' }, { key:'email', label:'E-mail', type:'email' }, { key:'dataVisita', label:'Data da visita', type:'date' }, { key:'cultoEvento', label:'Culto/Evento', type:'text' }, { key:'igrejaOrigem', label:'Igreja de origem', type:'text' }, { key:'responsavel', label:'Responsável pelo acompanhamento', type:'text' }, { key:'status', label:'Status', type:'select', options: opt(['Novo','Em acompanhamento','Integrado','Sem retorno']) }, { key:'observacoes', label:'Observações', type:'textarea' }
  ]},
  familias: { title:'Famílias', icon:'🏠', singular:'família', fields:[ { key:'nome', label:'Nome da família', type:'text', required:true }, { key:'responsavel', label:'Responsável', type:'text' }, { key:'endereco', label:'Endereço', type:'text' }, { key:'telefone', label:'Telefone principal', type:'tel' }, { key:'membros', label:'Membros da família', type:'textarea' }, { key:'observacoes', label:'Observações', type:'textarea' } ]},
  departamentos: { title:'Departamentos e Ministérios', icon:'🧩', singular:'departamento', fields:[ { key:'nome', label:'Nome', type:'text', required:true }, { key:'lider', label:'Líder', type:'text' }, { key:'viceLider', label:'Vice-líder', type:'text' }, { key:'participantes', label:'Participantes', type:'textarea' }, { key:'agenda', label:'Agenda do ministério', type:'textarea' }, { key:'observacoes', label:'Observações', type:'textarea' } ]},
  agenda: { title:'Agenda da Igreja', icon:'📅', singular:'evento', fields:[ { key:'titulo', label:'Título', type:'text', required:true }, { key:'data', label:'Data', type:'date' }, { key:'hora', label:'Hora', type:'time' }, { key:'local', label:'Local', type:'text' }, { key:'tipo', label:'Tipo', type:'select', options: opt(['Culto','Reunião','Ensaio','Congresso','Batismo','Santa Ceia','Assembleia','Casamento','Visita','Outro']) }, { key:'responsavel', label:'Responsável', type:'text' }, { key:'descricao', label:'Descrição', type:'textarea' } ]},
  escalas: { title:'Escalas de Trabalho', icon:'📋', singular:'escala', fields:[ { key:'data', label:'Data', type:'date' }, { key:'cultoEvento', label:'Culto/Evento', type:'text', required:true }, { key:'pregador', label:'Pregador', type:'text' }, { key:'louvor', label:'Louvor', type:'text' }, { key:'recepcao', label:'Recepção', type:'text' }, { key:'diaconos', label:'Diáconos', type:'text' }, { key:'midia', label:'Mídia/Som', type:'text' }, { key:'limpeza', label:'Limpeza', type:'text' }, { key:'professorEbd', label:'Professor EBD', type:'text' }, { key:'observacoes', label:'Observações', type:'textarea' } ]},
  frequencias: { title:'Presença e Frequência', icon:'✅', singular:'frequência', fields:[ { key:'data', label:'Data', type:'date' }, { key:'atividade', label:'Atividade', type:'select', options: opt(['Culto','EBD','Célula','Discipulado','Curso','Ensaio','Reunião']) }, { key:'presentes', label:'Presentes', type:'number' }, { key:'visitantes', label:'Visitantes', type:'number' }, { key:'criancas', label:'Crianças', type:'number' }, { key:'lista', label:'Lista de presença/observações', type:'textarea' } ]},
  financeiro: { title:'Financeiro', icon:'💰', singular:'lançamento', fields:[ { key:'data', label:'Data', type:'date' }, { key:'tipo', label:'Tipo', type:'select', options: opt(['Entrada','Saída']) }, { key:'categoria', label:'Categoria', type:'select', options: opt(['Dízimo','Oferta','Campanha','Doação','Aluguel','Água/Luz','Manutenção','Missões','Compra','Salário/Ajuda','Outros']) }, { key:'descricao', label:'Descrição', type:'text', required:true }, { key:'membroDoador', label:'Membro/Doador/Fornecedor', type:'text' }, { key:'valor', label:'Valor', type:'number' }, { key:'formaPagamento', label:'Forma de pagamento', type:'select', options: opt(['Dinheiro','Pix','Cartão','Transferência','Boleto','Cheque']) }, { key:'comprovante', label:'Comprovante/observação', type:'textarea' } ]},
  patrimonio: { title:'Patrimônio', icon:'🪑', singular:'item', fields:[ { key:'codigo', label:'Código', type:'text' }, { key:'item', label:'Item', type:'text', required:true }, { key:'categoria', label:'Categoria', type:'text' }, { key:'local', label:'Local', type:'text' }, { key:'estado', label:'Estado', type:'select', options: opt(['Novo','Bom','Regular','Precisa manutenção','Baixado']) }, { key:'valor', label:'Valor estimado', type:'number' }, { key:'observacoes', label:'Observações', type:'textarea' } ]},
  atas: { title:'Atas e Assembleias', icon:'📜', singular:'ata', fields:[ { key:'titulo', label:'Título', type:'text', required:true }, { key:'data', label:'Data', type:'date' }, { key:'presidente', label:'Presidente da reunião', type:'text' }, { key:'secretario', label:'Secretário(a)', type:'text' }, { key:'pauta', label:'Pauta', type:'textarea' }, { key:'deliberacoes', label:'Deliberações', type:'textarea' }, { key:'assinaturas', label:'Assinaturas', type:'textarea' } ]},
  usuarios: { title:'Usuários e Permissões Locais', icon:'🔐', singular:'usuário', fields:[ { key:'nome', label:'Nome', type:'text', required:true }, { key:'perfil', label:'Perfil', type:'select', options: opt(['Administrador','Secretaria','Financeiro','Leitura']) }, { key:'email', label:'E-mail', type:'email' }, { key:'status', label:'Status', type:'select', options: opt(['Ativo','Inativo']) }, { key:'observacoes', label:'Observações', type:'textarea' } ]}
}

function emptyRecord(key){ const rec = { id: uid(), criadoEm: today(), atualizadoEm: today() }; MODULES[key].fields.forEach(f => rec[f.key] = f.type === 'select' ? (f.options?.[0]?.value || '') : ''); if(key==='membros') rec.situacao='Ativo'; if(key==='visitantes') rec.status='Novo'; if(key==='financeiro') rec.tipo='Entrada'; return rec }
function seed(){ return { settings:{ appTitle:'Secretaria de Igreja', igreja:'Igreja Exemplo', pastor:'Pr. Nome do Pastor', secretaria:'Secretaria da Igreja', cnpj:'', endereco:'Rua da Igreja, 123', cidade:'Sua Cidade/UF', telefone:'(00) 00000-0000', email:'contato@igreja.org', validadeCarteirinha:'12/2026', rodape:'Sistema de Secretaria de Igreja', logo:'', logoW:0, logoH:0, modeloCarteirinha:'classic-blue', modeloCertificado:'cert-classic', pin:'1234', exigirPin:false }, membros:[{...emptyRecord('membros'),codigo:'0001',nome:'Maria de Souza',nascimento:'1988-05-18',telefone:'(11) 99999-0001',dataBatismo:'2012-09-16',cargo:'Membro',departamento:'Mulheres',situacao:'Ativo'},{...emptyRecord('membros'),codigo:'0002',nome:'João Pereira',nascimento:'1979-10-02',telefone:'(11) 99999-0002',dataBatismo:'2007-03-11',cargo:'Diácono',departamento:'Diaconato',situacao:'Ativo'}], visitantes:[{...emptyRecord('visitantes'),nome:'Ana Visitante',telefone:'(11) 98888-7777',dataVisita:today(),cultoEvento:'Culto de Domingo',responsavel:'Equipe de Recepção'}], familias:[], departamentos:[], agenda:[], escalas:[], frequencias:[], financeiro:[], patrimonio:[], atas:[], usuarios:[{...emptyRecord('usuarios'),nome:'Administrador',perfil:'Administrador',status:'Ativo'}] } }
function load(){ try{ const s = JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'); if(!s) return seed(); const b=seed(); return {...b,...s,settings:{...b.settings,...(s.settings||{})}} }catch{ return seed() } }
function applyBranding(){
  const title = db.settings.appTitle || 'Secretaria de Igreja'
  const church = db.settings.igreja || 'Sistema Administrativo'
  document.title = title
  const titleText = $('.titleText')
  if(titleText) titleText.textContent = title
  const icon = $('.titleIcon')
  if(icon){
    if(db.settings.logo){ icon.innerHTML = `<img src="${db.settings.logo}" alt="Logo">`; icon.classList.add('hasLogo') }
    else { icon.textContent = '✝'; icon.classList.remove('hasLogo') }
  }
  const churchName = $('#churchName')
  if(churchName) churchName.textContent = church
}
function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); applyBranding() }
let db = load(), active = 'inicio', selectedId = null, form = null, search = ''

function setStatus(t){ $('#statusText').textContent=t }
function go(key){ active=key; selectedId=null; form=null; search=''; render() }
function rowsFor(key, items=(db[key]||[]), all=false){ return items.map(r=>{ const o={}; MODULES[key].fields.filter(f=>all||f.type!=='file').forEach(f=>{ let v=r[f.key]||''; if(f.type==='date') v=brDate(v); if(f.key==='valor') v=money(v); o[f.label]=v }); return o }) }

function render(){ $('#dateText').textContent = new Date().toLocaleDateString('pt-BR'); applyBranding(); renderNav(); renderToolbar(); if(MODULES[active]) renderModule(); else if(active==='inicio') renderHome(); else if(active==='relatorios') renderReports(); else if(active==='documentos') renderDocuments(); else if(active==='comunicacao') renderCommunication(); else if(active==='config') renderConfig() }
function renderNav(){ const custom = [{key:'inicio',icon:'🏁',title:'Início'}, ...Object.entries(MODULES).map(([key,m])=>({key,...m})), {key:'relatorios',icon:'📊',title:'Relatórios PDF/Excel'}, {key:'documentos',icon:'🖨️',title:'Cartas, Carteirinhas e Certificados'}, {key:'comunicacao',icon:'📣',title:'Comunicação'}, {key:'config',icon:'⚙️',title:'Configurações e Backup'}]; $('#navList').innerHTML = custom.map(i=>`<button class="treeItem ${active===i.key?'active':''}" data-go="${i.key}">${i.icon} ${esc(i.title)}</button>`).join('') }
function renderToolbar(){ const mod=MODULES[active]; if(mod){ $('#toolbar').innerHTML=`<button class="winBtn primary" id="newBtn">Novo</button><button class="winBtn" id="saveBtn" ${!form?'disabled':''}>Salvar</button><button class="winBtn" id="dupBtn" ${!form?'disabled':''}>Duplicar</button><button class="winBtn danger" id="delBtn" ${!selectedId?'disabled':''}>Excluir</button><span class="separator"></span><button class="winBtn" id="pdfBtn">PDF</button><button class="winBtn" id="xlsBtn">Excel</button>${active==='atas'?'<button class="winBtn" id="ataPdfBtn">Gerar Ata PDF</button>':''}<div class="toolbarSpacer"></div><input id="searchBox" class="searchBox" placeholder="Pesquisar..." value="${esc(search)}">` } else { $('#toolbar').innerHTML=`<button class="winBtn" id="backupBtn">Backup JSON</button><button class="winBtn" id="allPdfBtn">Relatório geral PDF</button><button class="winBtn" id="allXlsBtn">Relatório geral Excel</button><div class="toolbarSpacer"></div>` } }
function renderModule(){ const mod=MODULES[active], all=db[active]||[], q=norm(search), list=q?all.filter(r=>norm(Object.values(r).join(' ')).includes(q)):all, cols=mod.fields.filter(f=>f.type!=='file').slice(0,7); $('#content').innerHTML=`<div class="moduleLayout"><div class="tablePane"><div class="sectionTitle">${esc(mod.title)} <span>(${list.length})</span></div><div class="tableWrap"><table class="dataTable"><thead><tr>${cols.map(f=>`<th>${esc(f.label)}</th>`).join('')}</tr></thead><tbody>${list.map(r=>`<tr data-id="${r.id}" class="${r.id===selectedId?'selected':''}">${cols.map(f=>`<td>${esc(f.type==='date'?brDate(r[f.key]):f.key==='valor'?money(r[f.key]):r[f.key])}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${cols.length}">Nenhum registro encontrado.</td></tr>`}</tbody></table></div></div><div class="formPane"><div class="sectionTitle">Ficha</div>${form?`<div class="formGrid">${mod.fields.map(fieldHtml).join('')}</div>`:'<div class="emptyForm">Clique em “Novo” ou selecione um registro.</div>'}</div></div>` }
function fieldHtml(f){ const v=form?.[f.key]||''; if(f.type==='textarea') return `<label class="formField wide"><span>${esc(f.label)}</span><textarea data-field="${f.key}">${esc(v)}</textarea></label>`; if(f.type==='select') return `<label class="formField"><span>${esc(f.label)}</span><select data-field="${f.key}">${f.options.map(o=>`<option value="${esc(o.value)}" ${o.value===v?'selected':''}>${esc(o.label)}</option>`).join('')}</select></label>`; if(f.type==='file') return `<label class="formField wide"><span>${esc(f.label)}</span><input data-field="${f.key}" type="file" accept="image/*">${v?`<img class="photoPreview" src="${v}" alt="Foto">`:''}</label>`; return `<label class="formField"><span>${esc(f.label)}${f.required?' *':''}</span><input data-field="${f.key}" type="${f.type||'text'}" value="${esc(v)}"></label>` }


const DASH_COLORS = ['#2563eb','#16a34a','#f59e0b','#dc2626','#7c3aed','#0891b2','#db2777','#4b5563']
function tally(items, getLabel){
  const map = {}
  ;(items||[]).forEach(item=>{
    const label = String(getLabel(item)||'Não informado').trim() || 'Não informado'
    map[label] = (map[label]||0) + 1
  })
  return Object.entries(map).map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value)
}
function topChart(data, max=6){
  const arr=(data||[]).filter(x=>Number(x.value)>0)
  if(arr.length<=max) return arr
  const head=arr.slice(0,max-1)
  const rest=arr.slice(max-1).reduce((s,x)=>s+Number(x.value||0),0)
  return [...head,{label:'Outros',value:rest}]
}
function polar(cx,cy,r,ang){ const rad=(ang-90)*Math.PI/180; return {x:cx+r*Math.cos(rad), y:cy+r*Math.sin(rad)} }
function pieSvg(data){
  const total=data.reduce((s,x)=>s+Number(x.value||0),0)
  if(!total) return `<div class="emptyChart">Sem dados</div>`
  const cx=72, cy=72, r=58
  let start=0
  const paths=data.map((d,i)=>{
    const val=Number(d.value||0), end=start+(val/total)*360, large=end-start>180?1:0
    const a=polar(cx,cy,r,start), b=polar(cx,cy,r,end)
    let path
    if(val===total) path=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${DASH_COLORS[i%DASH_COLORS.length]}"></circle>`
    else path=`<path d="M ${cx} ${cy} L ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)} Z" fill="${DASH_COLORS[i%DASH_COLORS.length]}"></path>`
    start=end
    return path
  }).join('')
  return `<svg class="chartSvg" viewBox="0 0 144 144" role="img">${paths}<circle cx="72" cy="72" r="31" fill="rgba(255,255,255,.20)"></circle></svg>`
}
function donutSvg(data){
  const total=data.reduce((s,x)=>s+Number(x.value||0),0)
  if(!total) return `<div class="emptyChart">Sem dados</div>`
  const r=54, c=2*Math.PI*r
  let offset=0
  const circles=data.map((d,i)=>{
    const len=(Number(d.value||0)/total)*c
    const html=`<circle cx="72" cy="72" r="${r}" fill="none" stroke="${DASH_COLORS[i%DASH_COLORS.length]}" stroke-width="24" stroke-linecap="round" stroke-dasharray="${len.toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 72 72)"></circle>`
    offset += len
    return html
  }).join('')
  return `<svg class="chartSvg" viewBox="0 0 144 144" role="img"><circle cx="72" cy="72" r="${r}" fill="none" stroke="rgba(15,59,101,.10)" stroke-width="24"></circle>${circles}<circle cx="72" cy="72" r="32" fill="#fff"></circle><text x="72" y="68" text-anchor="middle" class="donutValue">${total}</text><text x="72" y="86" text-anchor="middle" class="donutLabel">total</text></svg>`
}
function chartLegend(data, moneyMode=false){
  const total=data.reduce((s,x)=>s+Number(x.value||0),0)
  if(!total) return '<div class="chartHint">Cadastre registros para visualizar o gráfico.</div>'
  return `<div class="chartLegend">${data.map((d,i)=>`<div class="legendRow"><span class="legendDot" style="background:${DASH_COLORS[i%DASH_COLORS.length]}"></span><span>${esc(d.label)}</span><b>${moneyMode?money(d.value):d.value}</b></div>`).join('')}</div>`
}
function chartCard(title, type, data, subtitle='', moneyMode=false){
  const safe=topChart(data,6)
  return `<div class="chartCard"><div class="chartHead"><strong>${title}</strong><small>${subtitle}</small></div><div class="chartBody"><div class="chartVisual">${type==='pie'?pieSvg(safe):donutSvg(safe)}</div>${chartLegend(safe,moneyMode)}</div></div>`
}

function renderHome(){
  const members=db.membros||[], activeMembers=members.filter(m=>m.situacao==='Ativo'), visitors=db.visitantes||[], lanc=db.financeiro||[]
  const entradas=lanc.filter(x=>x.tipo==='Entrada').reduce((s,x)=>s+Number(x.valor||0),0)
  const saidas=lanc.filter(x=>x.tipo==='Saída').reduce((s,x)=>s+Number(x.valor||0),0)
  const saldo=entradas-saidas
  const bdays=activeMembers.filter(p=>p.nascimento&&Number(p.nascimento.slice(5,7))===monthNow())
  const upcoming=(db.agenda||[]).filter(e=>e.data>=today()).sort((a,b)=>String(a.data).localeCompare(String(b.data))).slice(0,5)
  const situacaoData=topChart(tally(members, m=>m.situacao||'Sem situação'))
  const deptData=topChart(tally(activeMembers, m=>m.departamento||'Sem departamento'))
  const financeData=[{label:'Entradas',value:entradas},{label:'Saídas',value:saidas}]
  const visitorData=topChart(tally(visitors, v=>v.status||'Novo'))
  $('#content').innerHTML=`<div class="page dashboardPage"><section class="dashboardHero"><div><span class="heroBadge">Painel inicial</span><h2>${esc(db.settings.igreja||'Secretaria de Igreja')}</h2><p>Resumo visual da igreja com indicadores, gráficos e atalhos rápidos.</p></div><div class="heroActions"><button class="winBtn primary" data-go="membros">Novo membro</button><button class="winBtn" data-go="financeiro">Lançamento financeiro</button></div></section><div class="cardsGrid upgradedStats"><div class="dashCard"><span class="cardIcon">👥</span><b>${activeMembers.length}</b><span>Membros ativos</span></div><div class="dashCard"><span class="cardIcon">🤝</span><b>${visitors.length}</b><span>Visitantes</span></div><div class="dashCard"><span class="cardIcon">🎂</span><b>${bdays.length}</b><span>Aniversariantes do mês</span></div><div class="dashCard"><span class="cardIcon">💰</span><b>${money(saldo)}</b><span>Saldo financeiro</span></div></div><div class="dashboardCharts">${chartCard('Situação dos membros','donut',situacaoData,'Distribuição por status')}${chartCard('Departamentos','pie',deptData,'Membros ativos por ministério')}${chartCard('Financeiro','donut',financeData,'Entradas x saídas',true)}${chartCard('Visitantes','pie',visitorData,'Acompanhamento dos visitantes')}</div><div class="dashboardLower"><div class="panelPretty"><div class="panelTitle">Próximos eventos</div>${upcoming.length?`<table class="miniTable prettyTable"><tbody>${upcoming.map(e=>`<tr><td>${brDate(e.data)}</td><td>${esc(e.hora)}</td><td>${esc(e.titulo)}</td><td>${esc(e.local||'')}</td></tr>`).join('')}</tbody></table>`:'<p class="hint">Nenhum evento futuro cadastrado.</p>'}</div><div class="panelPretty"><div class="panelTitle">Atalhos rápidos</div><div class="shortcutGrid prettyShortcuts"><button data-go="membros">👥 Cadastrar membro</button><button data-go="visitantes">🤝 Registrar visitante</button><button data-go="agenda">📅 Agenda</button><button data-go="escalas">📋 Escalas</button><button data-go="financeiro">💰 Financeiro</button><button data-go="documentos">🖨️ Documentos</button></div></div></div></div>`
}

function renderReports(){ $('#content').innerHTML=`<div class="page"><h2>Relatórios PDF e Excel</h2><p class="hint">Gere relatórios por módulo ou um relatório geral. Tudo funciona sem servidor.</p><div class="reportsGrid">${Object.entries(MODULES).map(([k,m])=>`<div class="reportCard"><strong>${m.icon} ${esc(m.title)}</strong><small>${(db[k]||[]).length} registros</small><button class="winBtn" data-pdf="${k}">PDF</button><button class="winBtn" data-xls="${k}">Excel</button></div>`).join('')}</div><div class="groupBox"><div class="legend">Relatórios especiais</div><button class="winBtn primary" id="allPdfBtn2">Relatório geral PDF</button><button class="winBtn primary" id="allXlsBtn2">Relatório geral Excel</button><button class="winBtn" id="birthPdfBtn">Aniversariantes do mês PDF</button><button class="winBtn" id="finPdfBtn">Resumo financeiro PDF</button></div></div>` }
function renderDocuments(){ $('#content').innerHTML=`<div class="page"><h2>Cartas, Carteirinhas e Certificados</h2><div class="docGrid"><div class="docCard"><h3>Carteirinhas de membros</h3><p>Gera carteirinhas em lote para todos os membros ativos.</p><label class="formField"><span>Modelo da carteirinha</span><select id="docCardModel">${optionList(CARD_TEMPLATES, db.settings.modeloCarteirinha || 'classic-blue')}</select></label><small>Modelo atual: ${esc(templateName(CARD_TEMPLATES, db.settings.modeloCarteirinha || 'classic-blue'))}</small><div><button class="winBtn" id="saveDocModelsBtn">Salvar modelos</button><button class="winBtn primary" id="cardsBtn">Gerar carteirinhas PDF</button></div></div><div class="docCard"><h3>Certificado de batismo</h3><p>Gera certificado em PDF para um membro cadastrado.</p><label class="formField"><span>Modelo do certificado</span><select id="docCertModel">${optionList(CERT_TEMPLATES, db.settings.modeloCertificado || 'cert-classic')}</select></label><small>Modelo atual: ${esc(templateName(CERT_TEMPLATES, db.settings.modeloCertificado || 'cert-classic'))}</small><div><button class="winBtn" id="saveDocModelsBtn2">Salvar modelos</button><button class="winBtn primary" id="baptismBtn">Gerar certificado</button></div></div><div class="docCard"><h3>Cartas oficiais</h3><p>Gera carta de recomendação ou transferência.</p><button class="winBtn" data-letter="Carta de Recomendação">Carta de recomendação</button><button class="winBtn" data-letter="Carta de Transferência">Carta de transferência</button></div><div class="docCard"><h3>Atas</h3><p>Gera PDF de uma ata cadastrada no módulo Atas.</p><button class="winBtn" id="ataPdfBtn2">Gerar ata PDF</button></div></div><div class="groupBox"><div class="legend">Biblioteca de modelos</div><p class="hint">O sistema já vem com 6 modelos de carteirinhas e 6 modelos de certificados de batismo.</p><div class="reportsGrid"><div class="reportCard"><strong>Carteirinhas disponíveis</strong><small>${CARD_TEMPLATES.map(t=>esc(t.name)).join('<br>')}</small></div><div class="reportCard"><strong>Certificados disponíveis</strong><small>${CERT_TEMPLATES.map(t=>esc(t.name)).join('<br>')}</small></div></div></div></div>` }
function renderCommunication(){ const phones=(db.membros||[]).filter(m=>m.telefone&&m.situacao==='Ativo').map(m=>`${m.nome}: ${m.telefone}`).join('\n'), emails=(db.membros||[]).filter(m=>m.email&&m.situacao==='Ativo').map(m=>m.email).join('; '), text=encodeURIComponent(`Olá, paz! Temos um comunicado da ${db.settings.igreja}.`); $('#content').innerHTML=`<div class="page"><h2>Comunicação</h2><p class="hint">Prepara listas para WhatsApp/e-mail. Envio automático em massa exige integração externa autorizada.</p><div class="homeGrid"><div class="groupBox"><div class="legend">Telefones dos membros ativos</div><textarea class="bigText" id="phones" readonly>${esc(phones)}</textarea><button class="winBtn" data-copy="phones">Copiar telefones</button></div><div class="groupBox"><div class="legend">E-mails dos membros ativos</div><textarea class="bigText" id="emails" readonly>${esc(emails)}</textarea><button class="winBtn" data-copy="emails">Copiar e-mails</button></div><div class="groupBox"><div class="legend">Mensagem rápida</div><a class="winBtn primary" href="https://wa.me/?text=${text}" target="_blank">Abrir WhatsApp com mensagem</a></div></div></div>` }
function renderConfig(){ const s=db.settings; $('#content').innerHTML=`<div class="page"><h2>Configurações e Backup</h2><div class="groupBox"><div class="legend">Dados da igreja</div><div class="formGrid configGrid"><label class="formField"><span>Nome do sistema (topbar)</span><input data-setting="appTitle" value="${esc(s.appTitle || 'Secretaria de Igreja')}"></label><label class="formField"><span>Pastor</span><input data-setting="pastor" value="${esc(s.pastor)}"></label><label class="formField"><span>Igreja</span><input data-setting="igreja" value="${esc(s.igreja)}"></label><label class="formField"><span>Secretaria</span><input data-setting="secretaria" value="${esc(s.secretaria)}"></label><label class="formField"><span>CNPJ</span><input data-setting="cnpj" value="${esc(s.cnpj)}"></label><label class="formField"><span>Cidade</span><input data-setting="cidade" value="${esc(s.cidade)}"></label><label class="formField wide"><span>Endereço</span><input data-setting="endereco" value="${esc(s.endereco)}"></label><label class="formField"><span>Telefone</span><input data-setting="telefone" value="${esc(s.telefone)}"></label><label class="formField"><span>E-mail</span><input data-setting="email" value="${esc(s.email)}"></label><label class="formField"><span>Validade da carteirinha</span><input data-setting="validadeCarteirinha" value="${esc(s.validadeCarteirinha)}"></label><label class="formField wide"><span>Rodapé</span><input data-setting="rodape" value="${esc(s.rodape)}"></label></div><div class="groupBox innerGroup"><div class="legend">Logo do sistema</div><div class="logoConfigRow"><div class="logoPreviewBox">${s.logo?`<img id="logoPreview" src="${s.logo}" alt="Logo do sistema">`:'<div class="logoPlaceholder">Sem logo</div>'}</div><div><label class="winBtn fileBtn">Escolher logo<input type="file" id="logoInput" accept="image/*"></label><button class="winBtn" id="removeLogoBtn">Remover logo</button><p class="hint">A logo aparece inteira na barra superior e também nas carteirinhas com o nome da igreja.</p></div></div></div><div class="groupBox innerGroup"><div class="legend">Modelos padrão de impressão</div><div class="formGrid configGrid"><label class="formField"><span>Modelo padrão da carteirinha</span><select data-setting="modeloCarteirinha">${optionList(CARD_TEMPLATES, s.modeloCarteirinha || 'classic-blue')}</select></label><label class="formField"><span>Modelo padrão do certificado</span><select data-setting="modeloCertificado">${optionList(CERT_TEMPLATES, s.modeloCertificado || 'cert-classic')}</select></label></div><p class="hint">Disponíveis: 6 modelos de carteirinhas e 6 modelos de certificados.</p></div><button class="winBtn primary" id="saveSettingsBtn">Salvar configurações</button></div><div class="groupBox"><div class="legend">Segurança local</div><label class="checkLine"><input type="checkbox" id="pinCheck" ${s.exigirPin?'checked':''}> Exigir PIN ao abrir</label><label class="formField small"><span>PIN local</span><input id="pinInput" type="password" value="${esc(s.pin)}"></label><p class="hint">A segurança por PIN é local. Para multiusuário real, é preciso backend com banco de dados e autenticação.</p></div><div class="groupBox"><div class="legend">Backup</div><button class="winBtn" id="backupBtn2">Exportar backup JSON</button><label class="winBtn fileBtn">Importar backup JSON<input type="file" id="restoreInput" accept="application/json"></label><button class="winBtn danger" id="resetBtn">Apagar tudo e reiniciar</button></div></div>` }
function newRecord(){ form=emptyRecord(active); selectedId=form.id; setStatus(`Novo ${MODULES[active].singular}`); render() }
function saveRecord(){ const mod=MODULES[active]; if(!form) return; const miss=mod.fields.find(f=>f.required&&!String(form[f.key]||'').trim()); if(miss){alert(`Preencha: ${miss.label}`);return} const arr=db[active]||[], exists=arr.some(r=>r.id===form.id); form.atualizadoEm=today(); db[active]=exists?arr.map(r=>r.id===form.id?form:r):[form,...arr]; save(); setStatus('Registro salvo'); render() }
function delRecord(){ if(!selectedId||!confirm('Deseja excluir este registro?')) return; db[active]=(db[active]||[]).filter(r=>r.id!==selectedId); form=null; selectedId=null; save(); setStatus('Registro excluído'); render() }
function dupRecord(){ if(!form)return; const c={...form,id:uid(),codigo:form.codigo?`${form.codigo}-CÓPIA`:form.codigo,criadoEm:today(),atualizadoEm:today()}; db[active]=[c,...(db[active]||[])]; form=c; selectedId=c.id; save(); render() }

// PDF simples, sem dependências externas
class SimplePDF{
  constructor(landscape=false){ this.w=landscape?842:595; this.h=landscape?595:842; this.pages=[]; this.page=null; this.images=[]; this.imageMap=new Map(); this.addPage() }
  mm(v){ return v*2.83465 } y(mm){ return this.h-this.mm(mm) }
  cmd(str){ this.page.push(str) }
  addPage(){ if(this.page && this.page.length) this.pages.push(this.page); this.page=[] }
  color(r,g,b){ this.cmd(`${(r/255).toFixed(3)} ${(g/255).toFixed(3)} ${(b/255).toFixed(3)} rg ${(r/255).toFixed(3)} ${(g/255).toFixed(3)} ${(b/255).toFixed(3)} RG`) }
  cp1252(text){
    const extra={ '€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159 }
    const bytes=[]
    for(const ch of String(text||'')){
      const code=ch.charCodeAt(0)
      if(extra[ch]!=null) bytes.push(extra[ch])
      else if(code<=255) bytes.push(code)
      else bytes.push(63)
    }
    return bytes
  }
  pdfString(text){
    const bytes=this.cp1252(String(text||'').slice(0,220))
    return bytes.map((b)=>{
      if(b===40||b===41||b===92) return '\\'+String.fromCharCode(b)
      if(b<32||b>126) return '\\'+b.toString(8).padStart(3,'0')
      return String.fromCharCode(b)
    }).join('')
  }
  text(t,x,y,size=10,bold=false){ const safe=this.pdfString(t); this.cmd(`BT /F${bold?2:1} ${size} Tf ${this.mm(x).toFixed(2)} ${this.y(y).toFixed(2)} Td (${safe}) Tj ET`) }
  textFit(t,x,y,maxWidth,size=8,minSize=4,bold=false){
    const txt=String(t||'').trim()
    if(!txt) return
    const fs=Math.max(minSize, Math.min(size, (Number(maxWidth)||40)*5.3/Math.max(txt.length,1)))
    this.text(txt,x,y,Number(fs.toFixed(2)),bold)
  }
  line(x1,y1,x2,y2){ this.cmd(`${this.mm(x1).toFixed(2)} ${this.y(y1).toFixed(2)} m ${this.mm(x2).toFixed(2)} ${this.y(y2).toFixed(2)} l S`) }
  rect(x,y,w,h,fill=false){ this.cmd(`${this.mm(x).toFixed(2)} ${this.y(y+h).toFixed(2)} ${this.mm(w).toFixed(2)} ${this.mm(h).toFixed(2)} re ${fill?'f':'S'}`) }
  split(text,max=90){ const words=String(text||'').split(/\s+/), out=[]; let line=''; words.forEach(w=>{ if((line+' '+w).trim().length>max){out.push(line); line=w}else line=(line+' '+w).trim() }); if(line)out.push(line); return out }
  b64ToBytes(b64){ const bin=atob(b64); const out=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) out[i]=bin.charCodeAt(i)&255; return out }
  image(dataUrl,x,y,w,h,sourceW=0,sourceH=0){
    const m=/^data:image\/jpe?g;base64,(.+)$/i.exec(String(dataUrl||''))
    if(!m) return
    let img=this.imageMap.get(dataUrl)
    if(!img){
      img={ name:`Im${this.images.length+1}`, bytes:this.b64ToBytes(m[1]), width:Math.max(1,Math.round(Number(sourceW)||300)), height:Math.max(1,Math.round(Number(sourceH)||300)) }
      this.images.push(img)
      this.imageMap.set(dataUrl,img)
    }
    this.cmd(`q ${this.mm(w).toFixed(2)} 0 0 ${this.mm(h).toFixed(2)} ${this.mm(x).toFixed(2)} ${this.y(y+h).toFixed(2)} cm /${img.name} Do Q`)
  }
  imageContain(dataUrl,x,y,w,h,sourceW=0,sourceH=0){
    const sw=Number(sourceW)||w, sh=Number(sourceH)||h
    const ratio=Math.min(w/sw,h/sh)
    const nw=sw*ratio, nh=sh*ratio
    this.image(dataUrl,x+(w-nw)/2,y+(h-nh)/2,nw,nh,sw,sh)
  }
  table(headers, rows, y=45){ let x=14, widths=headers.map(()=>180/headers.length), lineH=7; this.color(15,59,101); this.rect(14,y-5,180,7,true); this.color(255,255,255); headers.forEach((h,i)=>this.textFit(h,x+1,y,widths[i]-2,8,6,true)); this.color(0,0,0); y+=6; rows.forEach(row=>{ if(y>282){ this.addPage(); y=20 } x=14; const cells=headers.map((h,i)=>this.split(String(row[i]??''), Math.max(14, Math.floor((widths[i]-2)*1.8))).slice(0,4)); const maxLines=Math.max(...cells.map(c=>c.length),1); cells.forEach((lines,i)=>{ lines.forEach((line,j)=>this.text(line,x+1,y+j*4,6.2,false)); x+=widths[i] }); this.color(210,220,235); this.line(14,y+maxLines*4+1,194,y+maxLines*4+1); this.color(0,0,0); y+=Math.max(lineH,maxLines*4+3) }) }
  save(name){
    if(this.page && this.page.length) this.pages.push(this.page)
    const enc=new TextEncoder()
    const entries=[
      {s:'<< /Type /Catalog /Pages 2 0 R >>'},
      {s:''},
      {s:'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'},
      {s:'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'}
    ]
    const xObjects=[]
    this.images.forEach(img=>{
      const objNo=entries.length+1
      xObjects.push(`/${img.name} ${objNo} 0 R`)
      entries.push({dict:`<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>`, bytes:img.bytes})
    })
    const kids=[]
    this.pages.forEach(p=>{
      const stream=p.join('\n')
      const streamBytes=enc.encode(stream)
      const contentNo=entries.length+1
      entries.push({dict:`<< /Length ${streamBytes.length} >>`, bytes:streamBytes})
      const pageNo=entries.length+1
      const xres=xObjects.length?`/XObject << ${xObjects.join(' ')} >> `:''
      entries.push({s:`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.w} ${this.h}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> ${xres}>> /Contents ${contentNo} 0 R >>`})
      kids.push(`${pageNo} 0 R`)
    })
    entries[1]={s:`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`}
    const parts=[]; let offset=0; const xref=[0]
    const addStr=(str)=>{ const b=enc.encode(str); parts.push(b); offset+=b.length }
    const addBytes=(b)=>{ parts.push(b); offset+=b.length }
    addStr('%PDF-1.4\n')
    entries.forEach((entry,i)=>{
      xref.push(offset)
      addStr(`${i+1} 0 obj\n`)
      if(entry.bytes){ addStr(`${entry.dict}\nstream\n`); addBytes(entry.bytes); addStr('\nendstream') }
      else addStr(entry.s)
      addStr('\nendobj\n')
    })
    const start=offset
    addStr(`xref\n0 ${entries.length+1}\n0000000000 65535 f \n`)
    xref.slice(1).forEach(n=>addStr(`${String(n).padStart(10,'0')} 00000 n \n`))
    addStr(`trailer << /Size ${entries.length+1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`)
    const total=parts.reduce((sum,b)=>sum+b.length,0)
    const out=new Uint8Array(total)
    let pos=0; parts.forEach(b=>{ out.set(b,pos); pos+=b.length })
    downloadBlob(new Blob([out],{type:'application/pdf'}),name)
  }
}
function pdfHeader(doc,title){ const s=db.settings; doc.color(15,59,101); doc.text(s.igreja||'Igreja',14,14,14,true); doc.color(0,0,0); doc.text(`${s.endereco||''} ${s.cidade||''}`,14,20,8); doc.text(`${s.telefone||''} ${s.email||''}`,14,25,8); doc.color(15,59,101); doc.line(14,29,196,29); doc.text(title,14,37,13,true); doc.color(0,0,0); doc.text(`Gerado em ${new Date().toLocaleString('pt-BR')}`,150,37,7) }
function exportPDF(key, items=db[key]||[], title=MODULES[key].title){ const doc=new SimplePDF(); pdfHeader(doc,title); const rows=rowsFor(key,items).map(o=>Object.values(o).map(v=>String(v).slice(0,40))), heads=rowsFor(key,items)[0]?Object.keys(rowsFor(key,items)[0]):MODULES[key].fields.filter(f=>f.type!=='file').slice(0,6).map(f=>f.label); doc.table(heads.slice(0,6), rows.map(r=>r.slice(0,6)), 46); doc.save(`${title}.pdf`); setStatus(`PDF gerado: ${title}`) }
function exportAllPDF(){ const doc=new SimplePDF(); Object.keys(MODULES).forEach((k,idx)=>{ if(idx) doc.addPage(); pdfHeader(doc,MODULES[k].title); const rows=rowsFor(k).map(o=>Object.values(o).map(v=>String(v).slice(0,40))), heads=rowsFor(k)[0]?Object.keys(rowsFor(k)[0]):MODULES[k].fields.filter(f=>f.type!=='file').slice(0,6).map(f=>f.label); doc.table(heads.slice(0,6),rows.map(r=>r.slice(0,6)),46) }); doc.save('Relatorio_geral_secretaria_igreja.pdf') }
function exportBirthdays(){ const m=monthNow(); exportPDF('membros',(db.membros||[]).filter(p=>p.nascimento&&Number(p.nascimento.slice(5,7))===m),`Aniversariantes_${String(m).padStart(2,'0')}`) }
function exportFinanceSummary(){ const arr=db.financeiro||[], ent=arr.filter(x=>x.tipo==='Entrada').reduce((s,x)=>s+Number(x.valor||0),0), sai=arr.filter(x=>x.tipo==='Saída').reduce((s,x)=>s+Number(x.valor||0),0); const doc=new SimplePDF(); pdfHeader(doc,'Resumo Financeiro'); doc.text(`Entradas: ${money(ent)}`,18,55,11,true); doc.text(`Saídas: ${money(sai)}`,18,63,11,true); doc.text(`Saldo: ${money(ent-sai)}`,18,71,11,true); doc.table(['Data','Tipo','Categoria','Descrição','Valor'],arr.map(x=>[brDate(x.data),x.tipo,x.categoria,x.descricao,money(x.valor)]),88); doc.save('Resumo_financeiro.pdf') }
function drawCardFrame(doc,x,y,w,h,style){
  const styles = {
    'classic-blue': {main:[15,59,101], accent:[214,228,247]},
    'navy-gold': {main:[18,39,70], accent:[214,183,78]},
    'green-ministry': {main:[29,94,57], accent:[201,230,209]},
    'wine-elegant': {main:[111,35,58], accent:[236,210,217]},
    'silver-clean': {main:[88,99,117], accent:[225,230,238]},
    'royal-modern': {main:[35,87,168], accent:[200,219,255]}
  }
  const c = styles[style] || styles['classic-blue']
  const igreja = db.settings.igreja || 'Igreja'
  const secretaria = db.settings.secretaria || 'Secretaria da Igreja'
  doc.color(...c.main); doc.rect(x,y,w,h); doc.rect(x,y,w,13,true)
  if(db.settings.logo){
    doc.color(255,255,255); doc.rect(x+2,y+1.7,11,9.6,true)
    doc.imageContain(db.settings.logo,x+2.7,y+2.2,9.6,8.6,db.settings.logoW,db.settings.logoH)
    doc.color(255,255,255); doc.textFit(igreja,x+15,y+5.2,w-18,7,4.2,true); doc.textFit(secretaria,x+15,y+10,w-18,4.8,3.3,false)
  }else{
    doc.color(255,255,255); doc.textFit(igreja,x+3,y+5.2,w-6,7,4.2,true); doc.textFit(secretaria,x+3,y+10,w-6,4.8,3.3,false)
  }
  doc.color(...c.main); doc.rect(x+4,y+18,20,25)
  doc.color(255,255,255); doc.text('FOTO',x+10,y+32,6)
  if(style==='navy-gold'){ doc.color(...c.accent); doc.rect(x+28,y+15,54,2,true) }
  if(style==='green-ministry'){ doc.color(...c.accent); doc.rect(x+27,y+45,55,5,true) }
  if(style==='wine-elegant'){ doc.color(...c.accent); doc.rect(x+3,y+h-6,w-6,3,true) }
  if(style==='silver-clean'){ doc.color(160,170,180); doc.line(x+27,y+23,x+80,y+23) }
  if(style==='royal-modern'){ doc.color(...c.accent); doc.rect(x+58,y+15,24,6,true) }
  doc.color(0,0,0)
  doc.text('CARTEIRA DE MEMBRO',x+28,y+20,7.5,true)
}
function drawCardContent(doc,m,x,y,w,h,style){
  drawCardFrame(doc,x,y,w,h,style)
  const infoX=x+28
  doc.textFit(`Nome: ${m.nome||''}`,infoX,y+28,w-31,6.8,4.2,false)
  doc.textFit(`Código: ${m.codigo||''}`,infoX,y+34,w-31,6.6,4.2,false)
  doc.textFit(`Cargo: ${m.cargo||'Membro'}`,infoX,y+40,w-31,6.6,4.0,false)
  doc.textFit(`Batismo: ${brDate(m.dataBatismo)}`,infoX,y+46,w-31,6.2,4.0,false)
  doc.textFit(`Validade: ${db.settings.validadeCarteirinha||''}`,infoX,y+52,w-31,6.2,4.0,false)
}
function generateCards(){
  const members=(db.membros||[]).filter(m=>m.situacao==='Ativo')
  if(!members.length)return alert('Cadastre membros ativos primeiro.')
  const style=db.settings.modeloCarteirinha||'classic-blue'
  const doc=new SimplePDF(true)
  let x=12,y=14
  members.forEach((m,i)=>{ if(i&&i%6===0){doc.addPage();x=12;y=14} drawCardContent(doc,m,x,y,86,54,style); x+=96; if(x+86>290){x=12;y+=62} })
  doc.save(`Carteirinhas_${style}.pdf`)
}
function drawCertBorder(doc,style){
  const styles={
    'cert-classic': {main:[15,59,101], accent:[230,237,248]},
    'cert-blue': {main:[24,90,173], accent:[212,229,255]},
    'cert-green': {main:[37,110,68], accent:[217,241,223]},
    'cert-gold': {main:[140,105,25], accent:[244,235,199]},
    'cert-burgundy': {main:[120,44,60], accent:[242,223,228]},
    'cert-minimal': {main:[88,99,117], accent:[236,240,245]}
  }
  const c=styles[style]||styles['cert-classic']
  doc.color(...c.main); doc.rect(12,12,273,186); doc.rect(18,18,261,174)
  if(style==='cert-classic' || style==='cert-blue' || style==='cert-green'){
    doc.color(...c.main); doc.rect(24,24,249,12,true); doc.color(255,255,255); doc.text(db.settings.igreja||'Igreja',90,32,19,true)
  } else if(style==='cert-gold'){
    doc.color(...c.accent); doc.rect(24,24,249,18,true); doc.color(...c.main); doc.text(db.settings.igreja||'Igreja',90,36,18,true)
  } else if(style==='cert-burgundy'){
    doc.color(...c.main); doc.line(24,30,273,30); doc.line(24,40,273,40); doc.text(db.settings.igreja||'Igreja',96,35,18,true)
  } else {
    doc.color(...c.main); doc.text(db.settings.igreja||'Igreja',96,34,18,true); doc.line(80,40,220,40)
  }
  return c
}
function generateBaptismCertificate(){
  const chosen=prompt('Digite o código ou nome do membro:')
  if(!chosen)return
  const m=(db.membros||[]).find(p=>norm(p.codigo)===norm(chosen)||norm(p.nome).includes(norm(chosen)))
  if(!m)return alert('Membro não encontrado.')
  const date=prompt('Data do batismo:',brDate(m.dataBatismo)||brDate(today()))||brDate(m.dataBatismo)||brDate(today())
  const local=prompt('Local do batismo:',db.settings.cidade||'')||''
  const pastor=prompt('Pastor/celebrante:',db.settings.pastor||'')||''
  const style=db.settings.modeloCertificado||'cert-classic'
  const doc=new SimplePDF(true)
  const c=drawCertBorder(doc,style)
  doc.color(...c.main); doc.text('CERTIFICADO DE BATISMO',78,62,26,true)
  doc.color(0,0,0)
  if(style==='cert-gold' || style==='cert-burgundy'){ doc.text('Concedemos este certificado a',104,86,13); doc.text(m.nome||'',82,104,24,true) }
  else if(style==='cert-minimal'){ doc.text('Certificamos que',122,87,14); doc.text(m.nome||'',95,104,24,true) }
  else { doc.text('Certificamos que',122,88,15); doc.text(m.nome||'',100,106,24,true) }
  doc.split(`foi batizado(a) nas águas, em nome do Pai, do Filho e do Espírito Santo, no dia ${date}, em ${local}.`,95).forEach((l,i)=>doc.text(l,36,124+i*7,14))
  doc.line(58,166,126,166); doc.line(170,166,238,166)
  doc.text('Secretaria',82,173,11); doc.text(pastor||'Pastor',192,173,11)
  if(db.settings.rodape) doc.text((db.settings.rodape||'').slice(0,70),88,183,9)
  doc.save(`Certificado_batismo_${style}_${m.nome||'membro'}.pdf`)
}
function generateLetter(type){ const chosen=prompt(`Digite o código ou nome do membro para gerar ${type}:`); if(!chosen)return; const m=(db.membros||[]).find(p=>norm(p.codigo)===norm(chosen)||norm(p.nome).includes(norm(chosen))); if(!m)return alert('Membro não encontrado.'); const dest=prompt('Igreja/destinatário:','')||''; const doc=new SimplePDF(); pdfHeader(doc,type); const body=type==='Carta de Transferência'?`Declaramos que ${m.nome}, código ${m.codigo||''}, membro desta igreja, encontra-se em processo de transferência para ${dest||'a igreja de destino'}, conforme solicitação e registros da secretaria.`:`Recomendamos ${m.nome}, código ${m.codigo||''}, membro em comunhão nesta igreja, para que seja recebido(a) com amor cristão por ${dest||'esta igreja/organização'}.`; doc.split(body,90).forEach((l,i)=>doc.text(l,18,55+i*7,11)); doc.text(`${db.settings.cidade||''}, ${new Date().toLocaleDateString('pt-BR')}.`,18,95,11); doc.line(60,135,150,135); doc.text(db.settings.pastor||'Pastor',92,142,11); doc.save(`${type}_${m.nome||'membro'}.pdf`) }
function generateAtaPdf(){ const ata=form&&active==='atas'?form:(db.atas||[])[0]; if(!ata)return alert('Cadastre uma ata primeiro.'); const doc=new SimplePDF(); pdfHeader(doc,ata.titulo||'Ata'); doc.text(`Data: ${brDate(ata.data)}`,14,48,11); doc.text(`Presidente: ${ata.presidente||''}`,14,55,11); doc.text(`Secretário(a): ${ata.secretario||''}`,14,62,11); doc.text('Pauta',14,75,11,true); doc.split(ata.pauta||'',100).forEach((l,i)=>doc.text(l,14,82+i*6,10)); doc.text('Deliberações',14,125,11,true); doc.split(ata.deliberacoes||'',100).forEach((l,i)=>doc.text(l,14,132+i*6,10)); doc.text('Assinaturas',14,190,11,true); doc.split(ata.assinaturas||'',100).forEach((l,i)=>doc.text(l,14,197+i*6,10)); doc.save(`Ata_${ata.titulo||'reuniao'}.pdf`) }

// XLSX simples, sem dependências externas
function crc32(str){ let c=~0; for(let i=0;i<str.length;i++){ c^=str.charCodeAt(i); for(let k=0;k<8;k++) c=(c>>>1)^(0xEDB88320&-(c&1)) } return ~c>>>0 }
function u16(n){return String.fromCharCode(n&255,(n>>8)&255)} function u32(n){return String.fromCharCode(n&255,(n>>8)&255,(n>>16)&255,(n>>24)&255)}
function zip(files){ let out='',central='',offset=0; files.forEach(f=>{ const data=f.data, crc=crc32(data), name=f.name; const local='PK\x03\x04'+u16(20)+u16(0)+u16(0)+u16(0)+u16(0)+u32(crc)+u32(data.length)+u32(data.length)+u16(name.length)+u16(0)+name+data; out+=local; central+='PK\x01\x02'+u16(20)+u16(20)+u16(0)+u16(0)+u16(0)+u16(0)+u32(crc)+u32(data.length)+u32(data.length)+u16(name.length)+u16(0)+u16(0)+u16(0)+u16(0)+u32(0)+u32(offset)+name; offset+=local.length }); return out+central+'PK\x05\x06'+u16(0)+u16(0)+u16(files.length)+u16(files.length)+u32(central.length)+u32(out.length)+u16(0) }
function xml(s){return String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))} function col(n){let s=''; while(n>=0){s=String.fromCharCode(n%26+65)+s;n=Math.floor(n/26)-1}return s}
function sheetXml(rows){ const all=[Object.keys(rows[0]||{}),...rows.map(r=>Object.values(r))]; return `<?xml version="1.0" encoding="ISO-8859-1" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${all.map((r,i)=>`<row r="${i+1}">${r.map((v,j)=>`<c r="${col(j)}${i+1}" t="inlineStr"><is><t>${xml(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>` }
function exportXlsx(sheets, name){ const files=[{name:'[Content_Types].xml',data:`<?xml version="1.0" encoding="ISO-8859-1"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`},{name:'_rels/.rels',data:`<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},{name:'xl/workbook.xml',data:`<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xml(s.name.slice(0,31))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`},{name:'xl/_rels/workbook.xml.rels',data:`<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}</Relationships>`},...sheets.map((s,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,data:sheetXml(s.rows.length?s.rows:[{}])}))]; const z=zip(files); const arr=new Uint8Array(z.length); for(let i=0;i<z.length;i++) arr[i]=z.charCodeAt(i)&255; downloadBlob(new Blob([arr],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name) }
function exportExcel(key){ exportXlsx([{name:MODULES[key].title,rows:rowsFor(key,db[key]||[],true)}],`${MODULES[key].title}.xlsx`); setStatus('Excel gerado') }
function exportAllExcel(){ exportXlsx(Object.keys(MODULES).map(k=>({name:MODULES[k].title,rows:rowsFor(k,db[k]||[],true)})),'Relatorio_geral_secretaria_igreja.xlsx') }
function downloadBlob(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000) }
function backup(){ downloadBlob(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),`backup-secretaria-igreja-${today()}.json`); setStatus('Backup exportado') }
async function restore(file){ if(!file)return; try{ db=JSON.parse(await file.text()); save(); render(); alert('Backup importado com sucesso.') }catch{ alert('Arquivo inválido.') } }

function showPin(){ if(!db.settings.exigirPin)return; const box=document.createElement('div'); box.className='modalOverlay'; box.innerHTML=`<div class="modal"><h2>${esc(db.settings.appTitle || 'Secretaria de Igreja')}</h2><p>Digite o PIN local para acessar.</p><input id="pinTyped" type="password"><button class="winBtn primary" id="pinEnter">Entrar</button></div>`; document.body.appendChild(box); const enter=()=>{ if($('#pinTyped').value===db.settings.pin) box.remove(); else alert('PIN incorreto.') }; $('#pinEnter').onclick=enter; $('#pinTyped').onkeydown=e=>{if(e.key==='Enter')enter()}; $('#pinTyped').focus() }

document.addEventListener('click', (e)=>{ const t=e.target.closest('button,a,label'); if(!t)return; const goKey=t.dataset.go; if(goKey){go(goKey);return} if(t.id==='helpBtn')alert('Sistema PWA local. Use Configurações > Backup com frequência.'); if(t.id==='newBtn')newRecord(); if(t.id==='saveBtn')saveRecord(); if(t.id==='delBtn')delRecord(); if(t.id==='dupBtn')dupRecord(); if(t.id==='pdfBtn')exportPDF(active); if(t.id==='xlsBtn')exportExcel(active); if(t.id==='ataPdfBtn'||t.id==='ataPdfBtn2')generateAtaPdf(); if(t.id==='backupBtn'||t.id==='backupBtn2')backup(); if(t.id==='allPdfBtn'||t.id==='allPdfBtn2')exportAllPDF(); if(t.id==='allXlsBtn'||t.id==='allXlsBtn2')exportAllExcel(); if(t.id==='birthPdfBtn')exportBirthdays(); if(t.id==='finPdfBtn')exportFinanceSummary(); if(t.id==='cardsBtn')generateCards(); if(t.id==='baptismBtn')generateBaptismCertificate(); if(t.dataset.letter)generateLetter(t.dataset.letter); if(t.dataset.pdf)exportPDF(t.dataset.pdf); if(t.dataset.xls)exportExcel(t.dataset.xls); if(t.dataset.copy){navigator.clipboard.writeText($('#'+t.dataset.copy).value);setStatus('Copiado')}; if(t.id==='saveDocModelsBtn'||t.id==='saveDocModelsBtn2'){ if($('#docCardModel')) db.settings.modeloCarteirinha=$('#docCardModel').value; if($('#docCertModel')) db.settings.modeloCertificado=$('#docCertModel').value; save(); setStatus('Modelos salvos'); render() } if(t.id==='removeLogoBtn'){ db.settings.logo=''; db.settings.logoW=0; db.settings.logoH=0; save(); setStatus('Logo removida'); render() } if(t.id==='saveSettingsBtn'){ document.querySelectorAll('[data-setting]').forEach(i=>db.settings[i.dataset.setting]=i.value); db.settings.exigirPin=$('#pinCheck').checked; db.settings.pin=$('#pinInput').value||'1234'; save(); setStatus('Configurações salvas'); render() } if(t.id==='resetBtn'&&confirm('Apagar tudo e reiniciar?')){db=seed();save();go('inicio')} })
document.addEventListener('input', async (e)=>{ if(e.target.id==='searchBox'){search=e.target.value; renderModule(); return} const key=e.target.dataset.field; if(key&&form){ if(e.target.type==='file'){ const file=e.target.files?.[0]; if(file){ const reader=new FileReader(); reader.onload=()=>{form[key]=reader.result; renderModule()}; reader.readAsDataURL(file) } } else form[key]=e.target.value } })
document.addEventListener('change', (e)=>{ if(e.target.id==='restoreInput') restore(e.target.files[0]); if(e.target.id==='logoInput'){ const file=e.target.files?.[0]; if(file){ prepareLogoFile(file, (logo)=>{ db.settings.logo=logo.data; db.settings.logoW=logo.width; db.settings.logoH=logo.height; save(); setStatus('Logo carregada sem recorte'); render() }) } } })
document.addEventListener('click',(e)=>{ const tr=e.target.closest('tr[data-id]'); if(tr&&MODULES[active]){ selectedId=tr.dataset.id; form={...(db[active]||[]).find(r=>r.id===selectedId)}; render() }})
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)))
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js'))
render(); showPin();
