import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { api, ApiError, type CategoryStat, type ImportBatch, type Lead, type LocationStat, type Overview, type Page } from './services/api'

type IconName = 'grid' | 'users' | 'upload' | 'chart' | 'settings' | 'search' | 'bell' | 'chevron' | 'download' | 'filter' | 'globe' | 'pin' | 'phone' | 'more' | 'arrow' | 'check' | 'close' | 'file' | 'spark' | 'logout' | 'refresh'

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }
  const paths: Record<IconName, React.ReactNode> = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.7"/></>,
    users: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7" r="3.5"/><path d="M17 11a3.5 3.5 0 0 0 0-7m4 16v-1.5a4 4 0 0 0-3-3.87"/></>,
    upload: <><path d="M12 16V4m-4 4 4-4 4 4"/><path d="M4 14v5a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-5"/></>,
    chart: <><path d="M4 19V5m0 14h17"/><path d="m7 15 4-4 3 2 5-6"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.3a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3H3.7a1.8 1.8 0 1 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>, bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/></>, chevron: <path d="m8 10 4 4 4-4"/>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 17v3h16v-3"/></>, filter: <><path d="M4 6h16M7 12h10m-7 6h4"/></>, globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/></>, pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>, phone: <path d="M21 16.5v3a1.5 1.5 0 0 1-1.6 1.5 18.7 18.7 0 0 1-8.2-2.9 18.4 18.4 0 0 1-5.7-5.7 18.7 18.7 0 0 1-2.9-8.2A1.5 1.5 0 0 1 4.1 2.6h3a1.5 1.5 0 0 1 1.5 1.3l.5 3a1.5 1.5 0 0 1-.4 1.3L7.4 9.5a15 15 0 0 0 5.7 5.7l1.3-1.3a1.5 1.5 0 0 1 1.3-.4l3 .5a1.5 1.5 0 0 1 1.3 1.5Z"/>, more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>, arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>, check: <path d="m5 12 4 4L19 6"/>, close: <path d="m6 6 12 12M18 6 6 18"/>, file: <><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Z"/><path d="M13 3v7h7M8 14h8m-8 4h8"/></>, spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z"/><path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z"/></>, logout: <><path d="M10 17l5-5-5-5m5 5H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>, refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3"/></>,
  }
  return <svg {...common}>{paths[name]}</svg>
}

const statusFilterValues: Record<string, string> = { 'Todos os status': '', 'Com site': 'has_website', 'Sem site': 'no_website', 'Não verificado': 'unverified' }
const statusLabels: Record<string, string> = { has_website: 'Com site', no_website: 'Sem site', unverified: 'Não verificado' }
const commercialLabels: Record<string, string> = { new: 'Novo', review: 'Em análise', contacted: 'Contato realizado', negotiating: 'Em negociação', converted: 'Convertido', dismissed: 'Descartado' }
const colors = ['peach', 'lavender', 'mint', 'yellow', 'pink', 'blue', 'orange', 'green']
const number = (value: number) => new Intl.NumberFormat('pt-BR').format(value || 0)

function errorText(error: unknown) {
  if (error instanceof ApiError && error.status === 0) return 'Não foi possível conectar à API. Confira se o backend está ativo.'
  return error instanceof Error ? error.message : 'Ocorreu um erro ao consultar a API.'
}

function App() {
  const [overview, setOverview] = useState<Overview | null>(null)
  const [categories, setCategories] = useState<CategoryStat[]>([])
  const [locations, setLocations] = useState<LocationStat[]>([])
  const [leadPage, setLeadPage] = useState<Page<Lead> | null>(null)
  const [importPage, setImportPage] = useState<Page<ImportBatch> | null>(null)
  const [importPageNumber, setImportPageNumber] = useState(1)
  const [loadingImports, setLoadingImports] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [commercialStatus, setCommercialStatus] = useState('new')
  const [leadNotes, setLeadNotes] = useState('')
  const [savingLead, setSavingLead] = useState(false)
  const [activityType, setActivityType] = useState('note')
  const [activityDescription, setActivityDescription] = useState('')
  const [savingActivity, setSavingActivity] = useState(false)
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [loadingData, setLoadingData] = useState(false)
  const [loadingLeads, setLoadingLeads] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [activeNav, setActiveNav] = useState('Visão geral')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let active = true
    setLoadingData(true); setError('')
    Promise.all([api.overview(), api.categories(), api.locations()]).then(([nextOverview, nextCategories, nextLocations]) => {
      if (!active) return
      setOverview(nextOverview); setCategories(nextCategories.categories); setLocations(nextLocations.locations)
    }).catch((cause: unknown) => { if (active) setError(errorText(cause)) }).finally(() => { if (active) setLoadingData(false) })
    return () => { active = false }
  }, [refreshKey])

  useEffect(() => {
    let active = true
    setLoadingImports(true)
    api.imports(importPageNumber).then((result) => { if (active) setImportPage(result) }).catch((cause: unknown) => { if (active) setError(errorText(cause)) }).finally(() => { if (active) setLoadingImports(false) })
    return () => { active = false }
  }, [importPageNumber, refreshKey])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ page: String(page) })
      if (search.trim()) params.set('search', search.trim())
      if (city) params.set('city', city)
      if (status) params.set('website_status', status)
      setLoadingLeads(true)
      api.leads(params).then((result) => { if (active) setLeadPage(result) }).catch((cause: unknown) => { if (active) setError(errorText(cause)) }).finally(() => { if (active) setLoadingLeads(false) })
    }, 220)
    return () => { active = false; window.clearTimeout(timer) }
  }, [search, city, status, page, refreshKey])

  function refresh() { setRefreshKey((value) => value + 1) }
  async function openLead(lead: Lead) {
    setSelectedLead(lead); setCommercialStatus(lead.commercial_status); setLeadNotes(lead.notes || ''); setDetailLoading(true)
    try {
      const detail = await api.lead(lead.id)
      setSelectedLead(detail); setCommercialStatus(detail.commercial_status); setLeadNotes(detail.notes || '')
    } catch (cause) { setNotice(errorText(cause)) } finally { setDetailLoading(false) }
  }
  async function saveLead() {
    if (!selectedLead) return
    setSavingLead(true)
    try {
      const updated = await api.updateLead(selectedLead.id, { commercial_status: commercialStatus, notes: leadNotes })
      setSelectedLead(updated)
      setLeadPage((current) => current ? { ...current, results: current.results.map((lead) => lead.id === updated.id ? updated : lead) } : current)
      setNotice('Status e notas do lead foram atualizados.')
    } catch (cause) { setNotice(errorText(cause)) } finally { setSavingLead(false) }
  }
  async function addActivity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedLead || !activityDescription.trim()) return
    setSavingActivity(true)
    try {
      const activity = await api.addActivity(selectedLead.id, { activity_type: activityType, description: activityDescription.trim() })
      setSelectedLead((current) => current ? { ...current, activities: [activity, ...(current.activities || [])] } : current)
      setActivityDescription(''); setNotice('Atividade registrada no histórico do lead.')
      setLeadPage((current) => current ? { ...current, results: current.results.map((lead) => lead.id === selectedLead.id ? { ...lead, activities: [activity, ...(lead.activities || [])] } : lead) } : current)
    } catch (cause) { setNotice(errorText(cause)) } finally { setSavingActivity(false) }
  }
  async function handleFile(file?: File) {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv')) { setNotice('Selecione um arquivo CSV para continuar.'); return }
    setUploading(true); setNotice('Importando arquivo e analisando os registros…')
    try {
      const result = await api.upload(file)
      setNotice(`Importação concluída: ${number(result.valid_records)} novos, ${number(result.duplicate_records)} duplicados e ${number(result.invalid_records)} inválidos.`)
      setPage(1); refresh()
    } catch (cause) { setNotice(errorText(cause)) } finally { setUploading(false); if (fileRef.current) fileRef.current.value = '' }
  }
  async function exportCSV() {
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (city) params.set('city', city)
    if (status) params.set('website_status', status)
    try {
      const blob = await api.exportLeads(params)
      const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'prospecta-leads-filtrados.csv'; anchor.click(); URL.revokeObjectURL(url)
      setNotice('Exportação de leads concluída.')
    } catch (cause) { setNotice(errorText(cause)) }
  }
  const total = overview?.total_establishments ?? 0
  const websitePct = total ? (overview?.with_website ?? 0) * 100 / total : 0
  const noWebsitePct = total ? (overview?.without_website ?? 0) * 100 / total : 0
  const unverifiedPct = total ? (overview?.unverified ?? 0) * 100 / total : 0
  const donutStyle = useMemo(() => ({ background: `conic-gradient(#8cba77 0 ${websitePct}%, #b69bd0 ${websitePct}% ${websitePct + noWebsitePct}%, #e9b67c ${websitePct + noWebsitePct}% 100%)` }), [websitePct, noWebsitePct])
  const topLocations = locations.slice(0, 4)
  const maxLocation = Math.max(1, ...topLocations.map((item) => item.total))
  const topCategories = [...categories].sort((a, b) => b.without_website - a.without_website).slice(0, 4)
  const dateLabel = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()).toLocaleUpperCase('pt-BR')

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#inicio" aria-label="Prospecta início"><span className="brand-mark"><Icon name="spark" size={22}/></span><span>prospecta<span className="brand-dot">.</span></span></a>
      <div className="workspace-switch"><div className="workspace-avatar">P</div><div className="workspace-copy"><strong>Prospecta local</strong><span>Dados neste computador</span></div><Icon name="chevron" size={16}/></div>
      <div className="nav-label">MENU PRINCIPAL</div>
      <nav className="nav-list" aria-label="Menu principal">{[['Visão geral', 'grid'], ['Leads', 'users'], ['Importar dados', 'upload'], ['Relatórios', 'chart']].map(([label, icon]) => <button key={label} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => { setActiveNav(label); document.getElementById(label === 'Importar dados' ? 'importar' : label === 'Leads' ? 'leads' : 'inicio')?.scrollIntoView({ behavior: 'smooth' }) }}><Icon name={icon as IconName} size={18}/>{label}</button>)}</nav>
      <div className="sidebar-bottom"><button className="nav-item" onClick={refresh}><Icon name="refresh" size={18}/>Atualizar dados</button><div className="sidebar-help"><div className="help-bubble"><Icon name="spark" size={17}/></div><strong>Precisa de ajuda?</strong><p>Estamos aqui para você.</p><a href="mailto:suporte@prospecta.app">Falar com suporte <Icon name="arrow" size={14}/></a></div><div className="profile-row"><div className="profile-avatar">P</div><div className="profile-copy"><strong>Workspace local</strong><span>Somente neste computador</span></div></div></div>
    </aside>

    <main className="main-content" id="inicio">
      <header className="topbar"><div className="breadcrumb"><span>Workspace local</span><span className="crumb-separator">/</span><strong>{activeNav}</strong></div><div className="top-actions"><div className="top-date"><span className={`live-dot ${error ? 'offline-dot' : ''}`}/>{error ? 'API indisponível' : 'API local conectada'}</div><button className="icon-button notification-button" aria-label="Atualizar dados" title="Atualizar dados" onClick={refresh}><Icon name="refresh" size={18}/></button><div className="top-avatar">P</div></div></header>
      <div className="page-content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> {dateLabel}</div><h1>Seu painel de prospecção <span className="wave">✳</span></h1><p className="page-subtitle">Resumo dos estabelecimentos e das oportunidades armazenados neste computador.</p></div><button className="button button-primary" onClick={() => document.getElementById('importar')?.scrollIntoView({ behavior: 'smooth' })}><Icon name="upload" size={17}/> Importar leads</button></section>
        {error && <div className="api-error-banner" role="alert"><span>{error}</span><button onClick={() => { setError(''); refresh() }}>Tentar novamente</button></div>}

        <section className="stats-grid" aria-label="Indicadores da base"><article className="stat-card total-card"><div className="stat-top"><span>Estabelecimentos válidos</span><span className="stat-icon dark-icon"><Icon name="users" size={17}/></span></div><div className="stat-number">{loadingData ? '—' : number(total)}</div><div className="stat-foot"><span>Importados no histórico</span><strong className="stat-percent">{number(overview?.total_imported ?? 0)}</strong></div></article>
          <article className="stat-card"><div className="stat-top"><span>Com website</span><span className="stat-icon site-icon"><Icon name="globe" size={17}/></span></div><div className="stat-number">{loadingData ? '—' : number(overview?.with_website ?? 0)}</div><div className="stat-foot"><span className="stat-percent">{websitePct.toFixed(1).replace('.', ',')}%</span><span>da base analisada</span></div><div className="progress-track"><span className="progress-green" style={{ width: `${websitePct}%` }}/></div></article>
          <article className="stat-card"><div className="stat-top"><span>Sem website</span><span className="stat-icon no-site-icon"><Icon name="globe" size={17}/></span></div><div className="stat-number">{loadingData ? '—' : number(overview?.without_website ?? 0)}</div><div className="stat-foot"><span className="stat-percent">{noWebsitePct.toFixed(1).replace('.', ',')}%</span><span>oportunidades identificadas</span></div><div className="progress-track"><span className="progress-purple" style={{ width: `${noWebsitePct}%` }}/></div></article>
          <article className="stat-card"><div className="stat-top"><span>Não verificados</span><span className="stat-icon unknown-icon"><Icon name="search" size={17}/></span></div><div className="stat-number">{loadingData ? '—' : number(overview?.unverified ?? 0)}</div><div className="stat-foot"><span className="stat-percent">{unverifiedPct.toFixed(1).replace('.', ',')}%</span><span>precisam de análise</span></div><div className="progress-track"><span className="progress-orange" style={{ width: `${unverifiedPct}%` }}/></div></article>
        </section>

        <section className="insights-grid"><article className="panel chart-panel"><div className="panel-heading"><div><h2>Panorama da sua base</h2><p>Distribuição dos estabelecimentos importados</p></div><button className="period-select" onClick={refresh} title="Atualizar indicadores"><Icon name="refresh" size={14}/> Atualizar</button></div><div className="chart-content"><div className="donut-wrap"><div className="donut-chart" style={donutStyle}><div className="donut-center"><strong>{number(total)}</strong><span>estabelecimentos</span></div></div></div><div className="chart-legend"><div className="legend-row"><span className="legend-dot green-dot"/><span>Com website</span><strong>{number(overview?.with_website ?? 0)} <small>{websitePct.toFixed(1).replace('.', ',')}%</small></strong></div><div className="legend-row"><span className="legend-dot purple-dot"/><span>Sem website</span><strong>{number(overview?.without_website ?? 0)} <small>{noWebsitePct.toFixed(1).replace('.', ',')}%</small></strong></div><div className="legend-row"><span className="legend-dot orange-dot"/><span>Não verificados</span><strong>{number(overview?.unverified ?? 0)} <small>{unverifiedPct.toFixed(1).replace('.', ',')}%</small></strong></div><div className="chart-insight"><span className="insight-spark"><Icon name="spark" size={15}/></span><span><strong>{number(overview?.without_website ?? 0)} oportunidades</strong> identificadas na sua base importada.</span></div></div></div></article>
          <article className="panel city-panel"><div className="panel-heading"><div><h2>Onde estão seus leads</h2><p>Oportunidades por cidade e estado</p></div><button className="icon-button subtle-more" aria-label="Atualizar cidades" onClick={refresh}><Icon name="refresh" size={16}/></button></div>{topLocations.length ? <div className="city-list">{topLocations.map((item, index) => <div className="city-item" key={`${item.city}-${item.state}`}><div className="city-name"><span className="city-rank">{String(index + 1).padStart(2, '0')}</span><div><strong>{item.city}</strong><span>{item.state || 'Estado não informado'} · {number(item.opportunities)} oportunidades</span></div></div><div className="city-bar-wrap"><div className="city-bar"><span style={{ width: `${item.total * 100 / maxLocation}%` }}/></div><strong>{number(item.total)}</strong></div></div>)}</div> : <div className="panel-empty">{loadingData ? 'Carregando cidades…' : 'Importe estabelecimentos com cidade para ver a distribuição.'}</div>}<button className="text-link" onClick={() => { setCity(''); setPage(1); document.getElementById('leads')?.scrollIntoView({ behavior: 'smooth' }) }}>Ver todos os leads <Icon name="arrow" size={15}/></button></article></section>

        <section className="panel leads-panel" id="leads"><div className="leads-heading"><div><div className="title-line"><h2>Seus leads</h2><span className="soft-count">{number(leadPage?.count ?? 0)}</span></div><p>Estabelecimentos e oportunidades da sua base local.</p></div><button className="button button-outline export-button" onClick={exportCSV}><Icon name="download" size={16}/> Exportar CSV</button></div><div className="filters-row"><label className="search-field"><Icon name="search" size={17}/><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Buscar por nome, cidade ou categoria…"/></label><label className="select-field"><Icon name="pin" size={16}/><select value={city} onChange={(event) => { setCity(event.target.value); setPage(1) }}><option value="">Todas as cidades</option>{[...new Set(locations.map((item) => item.city))].map((cityName) => <option key={cityName} value={cityName}>{cityName}</option>)}</select><Icon name="chevron" size={14}/></label><label className="select-field status-select"><Icon name="filter" size={16}/><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}><option value="">Todos os status</option>{Object.entries(statusFilterValues).filter(([label]) => label !== 'Todos os status').map(([label, value]) => <option key={value} value={value}>{label}</option>)}</select><Icon name="chevron" size={14}/></label><span className="filtered-count">{loadingLeads ? 'Carregando…' : `${number(leadPage?.count ?? 0)} resultados`}</span></div><div className="table-wrap"><table><thead><tr><th>ESTABELECIMENTO</th><th>LOCALIZAÇÃO</th><th>CONTATO</th><th>PRESENÇA DIGITAL</th><th>SCORE</th><th>STATUS COMERCIAL</th><th aria-label="Ações"/></tr></thead><tbody>{leadPage?.results.map((lead, index) => { const establishment = lead.establishment; return <tr key={lead.id}><td><div className="business-cell"><span className={`business-avatar ${colors[index % colors.length]}`}>{establishment.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><div><strong>{establishment.name}</strong><span>{establishment.category || 'Categoria não informada'}</span></div></div></td><td><div className="location-cell">{establishment.city || 'Cidade não informada'}<span>{establishment.state}</span></div></td><td><span className="phone-cell">{establishment.phone || establishment.email || '—'}</span></td><td>{establishment.website ? <a className="website-cell" href={establishment.website} target="_blank" rel="noreferrer"><span className="status-dot has-site"/>{establishment.website.replace(/^https?:\/\/(www\.)?/, '')}</a> : <span className={`status-pill ${establishment.website_status === 'no_website' ? 'no-website' : 'unknown'}`}><span className="status-dot"/>{statusLabels[establishment.website_status] ?? establishment.website_status_display}</span>}</td><td><span className="score-pill">{lead.score}</span></td><td><span className={`commercial-pill commercial-${lead.commercial_status}`}>{commercialLabels[lead.commercial_status] ?? lead.commercial_status_display}</span></td><td><button className="row-more" aria-label={`Editar lead ${establishment.name}`} title="Editar lead" onClick={() => void openLead(lead)}><Icon name="more" size={18}/></button></td></tr> })}</tbody></table>{!loadingLeads && !leadPage?.results.length && <div className="empty-state"><span className="empty-icon"><Icon name="search" size={20}/></span><strong>Nenhum lead encontrado</strong><span>Importe um CSV ou ajuste os filtros.</span><button onClick={() => { setSearch(''); setCity(''); setStatus(''); setPage(1) }}>Limpar filtros</button></div>}</div><div className="table-footer"><span>Mostrando <strong>{leadPage?.results.length ? ((page - 1) * 50 + 1) : 0}–{Math.min(page * 50, leadPage?.count ?? 0)}</strong> de <strong>{number(leadPage?.count ?? 0)}</strong> resultados</span><div className="pagination"><button disabled={!leadPage?.previous} onClick={() => setPage((value) => Math.max(1, value - 1))} aria-label="Página anterior">‹</button><span className="page-label">Página {page}</span><button disabled={!leadPage?.next} onClick={() => setPage((value) => value + 1)} aria-label="Próxima página">›</button></div></div></section>

        <section className="panel history-panel" id="historico"><div className="leads-heading"><div><div className="title-line"><h2>Histórico de importações</h2><span className="soft-count">{number(importPage?.count ?? 0)}</span></div><p>Arquivos processados e resultado de cada importação.</p></div><button className="icon-button" aria-label="Atualizar histórico" onClick={refresh}><Icon name="refresh" size={17}/></button></div>{loadingImports && !importPage ? <div className="history-empty">Carregando histórico…</div> : importPage?.results.length ? <><div className="history-list">{importPage.results.map((batch) => <article className="history-row" key={batch.id}><span className={`history-file ${batch.processing_status}`}><Icon name="file" size={17}/></span><div className="history-main"><strong title={batch.filename}>{batch.filename}</strong><span>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(batch.uploaded_at))} · {number(batch.total_records)} registros</span>{batch.warnings.length > 0 && <small>{batch.warnings.join(' ')}</small>}</div><div className="history-counts"><span><strong>{number(batch.valid_records)}</strong> válidos</span><span><strong>{number(batch.duplicate_records)}</strong> duplicados</span><span><strong>{number(batch.invalid_records)}</strong> inválidos</span></div><span className={`history-status batch-${batch.processing_status}`}>{batch.processing_status === 'completed' ? 'Concluída' : batch.processing_status === 'processing' ? 'Processando' : 'Falhou'}</span></article>)}</div><div className="table-footer history-footer"><span>Histórico · {number(importPage.count)} importações</span><div className="pagination"><button disabled={!importPage.previous} onClick={() => setImportPageNumber((value) => Math.max(1, value - 1))} aria-label="Página anterior do histórico">‹</button><span className="page-label">Página {importPageNumber}</span><button disabled={!importPage.next} onClick={() => setImportPageNumber((value) => value + 1)} aria-label="Próxima página do histórico">›</button></div></div></> : <div className="history-empty">Ainda não há importações registradas neste computador.</div>}</section>

        <section className="import-section" id="importar"><div className="import-copy"><span className="import-kicker"><Icon name="spark" size={15}/> IMPORTAÇÃO SEGURA</span><h2>Tem uma nova lista de leads?</h2><p>Envie seu CSV. A API valida, normaliza e remove duplicidades antes de atualizar o painel.</p><div className="import-points"><span><Icon name="check" size={14}/> Só a coluna <b>nome</b> é obrigatória</span><span><Icon name="check" size={14}/> Duplicidades são detectadas</span></div></div><div className={`dropzone ${dragging ? 'drag-active' : ''} ${uploading ? 'is-uploading' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); void handleFile(event.dataTransfer.files[0]) }}><input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={(event) => { void handleFile(event.target.files?.[0]) }}/><span className="drop-icon">{uploading ? <span className="loading-spinner"/> : <Icon name="file" size={22}/>}</span><strong>{uploading ? 'Processando CSV na API…' : 'Arraste seu CSV até aqui'}</strong><span>ou <button disabled={uploading} onClick={() => fileRef.current?.click()}>escolha um arquivo</button> no seu computador</span><small>CSV · Até 10 MB</small></div></section>
        <section className="data-quality-strip"><span><Icon name="phone" size={14}/> Com telefone <strong>{number(overview?.data_quality.with_phone ?? 0)}</strong></span><span><Icon name="file" size={14}/> Com email <strong>{number(overview?.data_quality.with_email ?? 0)}</strong></span><span><Icon name="pin" size={14}/> Endereço completo <strong>{number(overview?.data_quality.with_complete_address ?? 0)}</strong></span><span><Icon name="spark" size={14}/> Dados insuficientes <strong>{number(overview?.data_quality.insufficient_information ?? 0)}</strong></span></section>
        {topCategories.length > 0 && <section className="category-summary"><h2>Segmentos com mais oportunidades</h2><div>{topCategories.map((item) => <button key={item.category} onClick={() => { setSearch(item.category); setCity(''); setStatus('no_website'); setPage(1); document.getElementById('leads')?.scrollIntoView({ behavior: 'smooth' }) }}><span>{item.category}</span><strong>{number(item.without_website)}</strong><small>{item.opportunity_percentage.toFixed(1).replace('.', ',')}% sem site</small></button>)}</div></section>}
        <footer className="page-footer"><span>© 2026 Prospecta. Seus dados são carregados da API local.</span><span><a href="mailto:suporte@prospecta.app">Central de ajuda</a><i/>Acesso local</span></footer>
      </div>
    </main>
    {selectedLead && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedLead(null) }}><section className="lead-modal" role="dialog" aria-modal="true" aria-labelledby="lead-modal-title"><header className="lead-modal-header"><div><span className="modal-kicker">GESTÃO DE LEAD · SCORE {selectedLead.score}</span><h2 id="lead-modal-title">{selectedLead.establishment.name}</h2><p>{selectedLead.establishment.category || 'Categoria não informada'} · {selectedLead.establishment.city || 'Cidade não informada'}{selectedLead.establishment.state ? `, ${selectedLead.establishment.state}` : ''}</p></div><button className="icon-button modal-close" aria-label="Fechar detalhes" onClick={() => setSelectedLead(null)}><Icon name="close" size={18}/></button></header><div className="lead-modal-body"><section className="lead-edit-section"><h3>Informações comerciais</h3><label className="modal-label">Status comercial<select value={commercialStatus} onChange={(event) => setCommercialStatus(event.target.value)}><option value="new">Novo</option><option value="review">Em análise</option><option value="contacted">Contato realizado</option><option value="negotiating">Em negociação</option><option value="converted">Convertido</option><option value="dismissed">Descartado</option></select></label><label className="modal-label">Notas<textarea rows={4} value={leadNotes} onChange={(event) => setLeadNotes(event.target.value)} placeholder="Adicione contexto, próximos passos ou observações…"/></label><button className="button button-primary modal-save" disabled={savingLead || detailLoading} onClick={() => void saveLead()}>{savingLead ? 'Salvando…' : 'Salvar alterações'}</button><div className="score-breakdown"><h3>Detalhamento do score</h3>{Object.entries(selectedLead.score_breakdown || {}).map(([key, value]) => <div key={key}><span>{key.replaceAll('_', ' ')}</span><strong>+{value}</strong></div>)}</div></section><section className="activity-section"><div className="activity-heading"><div><h3>Histórico de atividades</h3><p>{selectedLead.activities?.length ?? 0} registros</p></div></div><form className="activity-form" onSubmit={(event) => void addActivity(event)}><label className="modal-label">Tipo<select value={activityType} onChange={(event) => setActivityType(event.target.value)}><option value="note">Nota</option><option value="call">Ligação</option><option value="email">Email</option><option value="meeting">Reunião</option><option value="contact">Contato</option><option value="other">Outro</option></select></label><label className="modal-label">Descrição<textarea rows={2} required value={activityDescription} onChange={(event) => setActivityDescription(event.target.value)} placeholder="O que aconteceu com este lead?"/></label><button className="button button-outline" disabled={savingActivity || detailLoading || !activityDescription.trim()}>{savingActivity ? 'Registrando…' : 'Registrar atividade'}</button></form>{detailLoading ? <div className="activity-empty">Carregando histórico…</div> : selectedLead.activities?.length ? <div className="activity-list">{selectedLead.activities.map((activity) => <article className="activity-item" key={activity.id}><span className="activity-marker"><Icon name="spark" size={13}/></span><div><div className="activity-meta"><strong>{activity.activity_type}</strong><time>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(activity.created_at))}</time></div><p>{activity.description}</p></div></article>)}</div> : <div className="activity-empty">Nenhuma atividade registrada ainda.</div>}</section></div></section></div>}
    {notice && <div className="toast" role="status"><span className="toast-icon"><Icon name={notice.toLowerCase().includes('concluída') || notice.toLowerCase().includes('atualizados') || notice.toLowerCase().includes('registrada') ? 'check' : 'spark'} size={16}/></span>{notice}<button aria-label="Fechar aviso" onClick={() => setNotice('')}><Icon name="close" size={15}/></button></div>}
  </div>
}

export default App
