import {systems} from './systems';
import {renderChart,initChartTooltips} from './charts';
const grid=document.querySelector<HTMLDivElement>('#systems')!;
const search=document.querySelector<HTMLInputElement>('#search')!;
const count=document.querySelector('#count')!;
const empty=document.querySelector<HTMLElement>('#empty')!;
function render(){const q=search.value.trim().toLowerCase();const matches=systems.filter(s=>`${s.name} ${s.description}`.toLowerCase().includes(q));grid.replaceChildren();for(const s of matches){const card=document.createElement('article');card.className='tile';s.colors.forEach((c,i)=>card.style.setProperty(`--c${i}`,c));(['a','b'] as const).forEach((k,i)=>{card.style.setProperty(`--c${k}-d`,s.chart.colors.dark[i]??s.chart.colors.dark[0]);card.style.setProperty(`--c${k}-l`,s.chart.colors.light[i]??s.chart.colors.light[0]);});card.innerHTML=`<div class="aurora" aria-hidden="true"><svg viewBox="0 0 400 200" preserveAspectRatio="none"><path d="M0 70 C100 -40 170 190 270 80 S370 0 400 30 V200 H0Z" fill="var(--c1)" opacity=".65"/><path d="M0 150 C110 20 180 200 290 100 S370 50 400 60 V200 H0Z" fill="var(--c2)" opacity=".48"/></svg></div><div class="tile-head-bg" aria-hidden="true"></div><div class="tile-body-bg" aria-hidden="true"></div><div class="tile-top"><div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${s.icon}"/></svg></div><div class="tile-copy"><h3><a class="card-link" href="${s.url}" target="_blank" rel="noopener noreferrer"></a><span class="go" aria-hidden="true">↗</span></h3><p></p></div><a class="info" href="${s.info}" target="_blank" rel="noopener noreferrer" aria-label="About ${s.name} (official DGFP page)" title="About this system"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 11v6"/><circle cx="12" cy="7" r=".6" fill="currentColor"/></svg></a></div>${renderChart(s.chart,s.name)}`;const link=card.querySelector<HTMLAnchorElement>('.card-link')!;link.textContent=s.name;link.setAttribute('aria-label',`Open ${s.name} in a new tab`);card.querySelector('.chart')!.addEventListener('click',()=>link.click());card.querySelector('.tile-copy p')!.textContent=s.description;grid.append(card);}count.textContent=`${matches.length} of ${systems.length} applications`;empty.hidden=matches.length!==0;}
search.addEventListener('input',render);render();initChartTooltips();

// Expandable search: an icon button that slides the field open to the left.
const searchBox=document.querySelector<HTMLDivElement>('#search-box')!;
const searchToggle=searchBox.querySelector<HTMLButtonElement>('.search-toggle')!;
function setSearchOpen(open:boolean){searchBox.classList.toggle('is-open',open);searchToggle.setAttribute('aria-expanded',String(open));searchToggle.setAttribute('aria-label',open?'Close search':'Open search');search.tabIndex=open?0:-1;if(open)search.focus();}
function closeSearch(){if(search.value){search.value='';render();}setSearchOpen(false);}
searchToggle.addEventListener('click',()=>{if(searchBox.classList.contains('is-open')){closeSearch();searchToggle.focus();}else setSearchOpen(true);});
search.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeSearch();searchToggle.focus();}});
// Collapse when focus leaves an empty field; keep it open while a filter is applied.
searchBox.addEventListener('focusout',e=>{if(!searchBox.contains(e.relatedTarget as Node|null)&&!search.value)setSearchOpen(false);});
// "/" opens search from anywhere, as on many dashboards.
document.addEventListener('keydown',e=>{const t=e.target as HTMLElement;if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!t.closest('input,textarea,[contenteditable]')){e.preventDefault();setSearchOpen(true);}});
const full=document.querySelector<HTMLButtonElement>('#fullscreen')!;const notice=document.querySelector('#notice')!;
if(!document.fullscreenEnabled)full.hidden=true;
full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();notice.textContent='';}catch{notice.textContent='Fullscreen is unavailable in this browser.';}});
document.addEventListener('fullscreenchange',()=>{const active=!!document.fullscreenElement;full.classList.toggle('is-active',active);full.setAttribute('aria-label',active?'Exit fullscreen':'Enter fullscreen');full.querySelector('span')!.textContent=active?'Exit fullscreen':'Fullscreen';});

// Theme toggle: the initial theme is set by an inline script in index.html before first paint.
type Theme='light'|'dark';
const themeBtn=document.querySelector<HTMLButtonElement>('#theme-toggle')!;
const themeMeta=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;
function applyTheme(t:Theme){document.documentElement.dataset.theme=t;themeMeta.content=t==='light'?'#c4cbdb':'#050812';const label=`Switch to ${t==='light'?'dark':'light'} theme`;themeBtn.setAttribute('aria-label',label);themeBtn.title=label;}
applyTheme(document.documentElement.dataset.theme==='light'?'light':'dark');
themeBtn.addEventListener('click',()=>{const next:Theme=document.documentElement.dataset.theme==='light'?'dark':'light';applyTheme(next);try{localStorage.setItem('dgfp-theme',next);}catch{/* storage unavailable: theme still applies for this session */}});
