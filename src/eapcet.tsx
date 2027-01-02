import { useEffect, useState, useMemo, useRef, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, CodeXml, ExternalLink, Menu, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Search, ChevronLeft, ChevronRight, Sun, Moon } from 'lucide-react'
import '@fontsource-variable/geist'
import { ArchiveText } from './ArchiveText'
import bank from './eapcet-questions.json'
import paperList from './eapcet-papers.json'
import './eapcet.css'
type Q={id:string; paper:string; number:number; sourceId:string; page:number; subject:string; chapter:string; topic:string; stem:string; options:string[]; answer?:number; principle?:string; steps?:string[]; disputed?:boolean}
type Paper={id:string; label:string; year:number; total:number; source?:string; reader:string; sourceMarked?:boolean; sourceDirectory?:boolean; keySource?:string}
const questions=bank as Q[], papers=paperList as Paper[]
const solved=(q:Q)=>Number.isInteger(q.answer)&&!!q.principle&&!!q.steps?.length
const scorable=(q:Q)=>solved(q)&&!q.disputed
const years=[...new Set(questions.map(q=>papers.find(p=>p.id===q.paper)?.year).filter((y):y is number=>typeof y==='number'))].sort((a,b)=>b-a)
const workedCount=questions.filter(solved).length
const topics=['Mathematics','Physics','Chemistry']
const questionByHash=()=>questions.find(q=>q.id===location.hash.replace(/^#\//,''))
const linkedAtLoad=questionByHash()
const questionYear=(q:Q)=>String(papers.find(p=>p.id===q.paper)?.year??q.paper.slice(0,4))
const topicOrder=(a:Q,b:Q)=>topics.indexOf(a.subject)-topics.indexOf(b.subject)||a.chapter.localeCompare(b.chapter)||a.topic.localeCompare(b.topic)||b.paper.localeCompare(a.paper)||a.number-b.number
const base=import.meta.env.BASE_URL
const readLS=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem('eapcet-'+k)||'null')??d}catch{return d}}
const useLocal=<T,>(k:string,d:T,initial?:(saved:T)=>T)=>{const [v,set]=useState<T>(()=>{const saved=readLS(k,d);return initial?initial(saved):saved});useEffect(()=>{try{localStorage.setItem('eapcet-'+k,JSON.stringify(v))}catch{}},[k,v]);return [v,set] as const}
function App(){
 const [mode,setMode]=useLocal<'topic'|'paper'>('mode','topic')
 const [read,setRead]=useLocal<string[]>('read',[])
 const [answers,setAnswers]=useLocal<Record<string,number>>('answers',{})
 const [light,setLight]=useLocal('light',false)
 const [hidden,setHidden]=useLocal('sidebar',false)
 const [exHidden,setExHidden]=useLocal('explanation',false)
 const [width,setWidth]=useLocal('width',310)
 const [mobile,setMobile]=useState(false)
 const [paperId,setPaperId]=useLocal('paper',papers[0].id,saved=>mode==='paper'&&linkedAtLoad?linkedAtLoad.paper:saved)
 const [query,setQuery]=useState('')
 const [year,setYear]=useLocal('year','all',saved=>mode==='topic'&&saved!=='all'&&linkedAtLoad?questionYear(linkedAtLoad):saved)
 const [showScore,setShowScore]=useState(false)
 const [id,setId]=useState(linkedAtLoad?.id||questions[0]?.id)
 const [closed,setClosed]=useState<string[]>([])
 const mainRef=useRef<HTMLElement>(null)
 const p=papers.find(p=>p.id===paperId)||papers[0]
 const filtered=useMemo(()=>questions.filter(q=>(mode==='topic'?(year==='all'||papers.find(p=>p.id===q.paper)?.year===Number(year)):q.paper===p.id)&&[q.subject,q.chapter,q.topic,q.stem,q.number.toString(),papers.find(p=>p.id===q.paper)?.label].join(' ').toLowerCase().includes(query.toLowerCase())),[mode,p.id,query,year])
 const ordered=useMemo(()=>mode==='paper'?[...filtered].sort((a,b)=>a.number-b.number):[...filtered].sort(topicOrder),[filtered,mode])
 const item=ordered.find(q=>q.id===id)||ordered[0]
 const pos=item?ordered.indexOf(item):-1
 const paper=papers.find(p=>p.id===item?.paper)
 const paperQuestions=questions.filter(q=>q.paper===p.id)
 const paperCount=paperQuestions.length
 const nAttempt=paperQuestions.filter(q=>answers[q.id]!==undefined).length
 const nRight=paperQuestions.filter(q=>scorable(q)&&answers[q.id]===q.answer).length
 const totalScorable=paperQuestions.filter(scorable).length
 const pendingAttempts=paperQuestions.filter(q=>!scorable(q)&&answers[q.id]!==undefined).length
 const allRead=questions.filter(q=>read.includes(q.id)).length
 function go(q:Q,replace=false){
  setId(q.id)
  const hash='#/'+q.id
  if(location.hash!==hash){if(replace)history.replaceState(null,'',hash);else history.pushState(null,'',hash)}
  setMobile(false);mainRef.current?.scrollTo({top:0})
 }
 // External deep links and browser back/forward resolve against the full bank
 // before reconciling any saved filter. Internal clicks intentionally keep search.
 useEffect(()=>{
  const f=()=>{
   const q=questionByHash()
   if(!q)return
   setId(q.id);setQuery('');setShowScore(false);setMobile(false)
   if(mode==='paper')setPaperId(q.paper)
   else if(year!=='all'&&year!==questionYear(q))setYear(questionYear(q))
   mainRef.current?.scrollTo({top:0})
  }
  window.addEventListener('hashchange',f)
  return()=>window.removeEventListener('hashchange',f)
 },[mode,year])
 function changeYear(next:string){
  setYear(next);setQuery('')
  const q=item&&(next==='all'||questionYear(item)===next)?item:questions.filter(q=>next==='all'||questionYear(q)===next).sort(topicOrder)[0]
  if(q)go(q,true)
 }
 function changePaper(next:string){
  setPaperId(next);setShowScore(false);setQuery('')
  const q=item?.paper===next?item:questions.filter(q=>q.paper===next).sort((a,b)=>a.number-b.number)[0]
  if(q)go(q,true)
 }
 function toggle(key:string){setClosed(v=>v.includes(key)?v.filter(x=>x!==key):[...v,key])}
 function switchMode(v:'topic'|'paper'){
  setMode(v);setQuery('');setShowScore(false)
  if(item){
   if(v==='paper')setPaperId(item.paper)
   else if(year!=='all')setYear(questionYear(item))
   go(item,true)
  }
 }
 function box(q:Q,n:number){return <button key={q.id} title={`${papers.find(p=>p.id===q.paper)?.label} · Q${q.number}`} aria-label={`Question ${n}`} aria-current={item?.id===q.id?'true':undefined} className={'ep-box '+((mode==='topic'?read.includes(q.id):answers[q.id]!==undefined)?'done':'')} onClick={()=>go(q)}>{n}</button>}
 function tree(title:string,qs:Q[],level=0,key=title){return <section className={'ep-tree ep-level'+level} key={key}><button className="ep-branch" aria-expanded={!closed.includes(key)} onClick={()=>toggle(key)}><span className="ep-arrow">{closed.includes(key)?'›':'⌄'}</span><strong>{title}</strong><small>{mode==='topic'&&qs.some(q=>read.includes(q.id))?`${qs.filter(q=>read.includes(q.id)).length}/`:''}{qs.length}</small></button>{!closed.includes(key)&&<div className="ep-children">{level<2?Array.from(new Set(qs.map(q=>level===0?q.chapter:q.topic))).sort().map(t=>tree(t,qs.filter(q=>(level===0?q.chapter:q.topic)===t),level+1,key+'/'+t)):<div className="ep-grid">{qs.map((q,i)=>box(q,i+1))}</div>}</div>}</section>}
 const paperUrl=paper?.source?paper.source+'#page='+item?.page:paper?.reader
 return <div className={'ep-app'+(light?' light':'')} style={{'--ep-side':width+'px'} as CSSProperties}>
 <header><button className="ep-mobile" aria-label="Open navigation" onClick={()=>setMobile(!mobile)}><Menu/></button><a className="ep-brand" href={base}><CodeXml/> CodeCopy</a><button className="ep-desktop" title={hidden?'Show question sidebar':'Hide question sidebar'} onClick={()=>setHidden(!hidden)}>{hidden?<PanelLeftOpen/>:<PanelLeftClose/>}</button><div className="ep-appname">TG EAPCET <span>Engineering</span></div><button aria-label="Toggle theme" title="Toggle theme" onClick={()=>setLight(!light)}>{light?<Moon/>:<Sun/>}</button></header>
 <div className={'ep-layout'+(hidden?' ep-hide':'')}>
 {mobile&&<button className="ep-overlay" aria-label="Close navigation" onClick={()=>setMobile(false)}/>}
 <aside className={'ep-sidebar'+(mobile?' ep-open':'')}>
 <div className="ep-tabs"><button className={mode==='topic'?'active':''} onClick={()=>switchMode('topic')}>By topic</button><button className={mode==='paper'?'active':''} onClick={()=>switchMode('paper')}>By paper</button></div>
 <label className="ep-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search topics or questions" aria-label="Search topics or questions"/></label>
 {mode==='topic'?<><select aria-label="Filter by year" value={year} onChange={e=>changeYear(e.target.value)}><option value="all">All years ({questions.length})</option>{years.map(y=><option key={y} value={y}>{y} ({questions.filter(q=>q.paper.startsWith(y+'-')).length})</option>)}</select><p className="ep-muted">{allRead} of {questions.length} read</p><progress max={questions.length||1} value={allRead}/></>:<><select value={p.id} aria-label="Select exam paper" onChange={e=>changePaper(e.target.value)}>{papers.map(p=><option key={p.id} value={p.id}>{p.label} ({questions.filter(q=>q.paper===p.id).length}/{p.total})</option>)}</select><p className="ep-muted">{nAttempt} of {paperCount} available attempted · {p.total} in original</p><progress max={paperCount||1} value={nAttempt}/><button className="ep-score" onClick={()=>setShowScore(v=>!v)}>{showScore?'Hide score':'Check score'}</button>{showScore&&<p className="ep-muted" role="status">{totalScorable? nRight+' correct / '+totalScorable+' scorable questions.':'Answer keys pending for this paper.'} {pendingAttempts>0?pendingAttempts+' selections saved but not scored. ':''}Unverified/disputed excluded.</p>}<a className="ep-source" href={p.reader} target="_blank" rel="noreferrer">{p.sourceDirectory?'Original paper archive ↗':p.sourceMarked===false?'Original question paper ↗':'Original paper (may contain key) ↗'}</a></>}
 <div className="ep-nav">{mode==='topic'?topics.filter(s=>ordered.some(q=>q.subject===s)).map(s=>tree(s,ordered.filter(q=>q.subject===s))):topics.map(s=>{const arr=ordered.filter(q=>q.subject===s);return arr.length?<section key={s}><h3>{s} <small>{arr.length}</small></h3><div className="ep-grid">{arr.map(q=>box(q,q.number))}</div></section>:null})}</div>
 <details className="ep-archive"><summary>Previous paper archive</summary>{papers.map(p=><a key={p.id} href={p.reader} target="_blank" rel="noreferrer">{p.label} ({questions.filter(q=>q.paper===p.id).length}/{p.total} indexed) ↗</a>)}<p className="ep-muted">PDF directories (not yet fully indexed)</p>{[2025,2024,2023,2022,2021,2020,2019,2018,2017,2016].map(y=><a key={y} href={`https://prepp.in/ts-eamcet-exam/question-paper-${y}`} target="_blank" rel="noreferrer">{y} PDF papers ↗</a>)}<a href="https://admission.aglasem.com/tg-eamcet-previous-year-question-paper/" target="_blank" rel="noreferrer">More paper PDFs ↗</a></details>
 <a className="ep-source" href="https://eapcet.tgche.ac.in/" target="_blank" rel="noreferrer">Official TG EAPCET portal ↗</a>
 <div className="ep-resizer" title="Drag to resize; double click to reset" onDoubleClick={()=>setWidth(310)} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);const el=e.currentTarget;const f=(ev:PointerEvent)=>setWidth(Math.max(220,Math.min(540,ev.clientX)));const done=()=>{el.removeEventListener('pointermove',f);el.removeEventListener('pointerup',done);el.removeEventListener('pointercancel',done)};el.addEventListener('pointermove',f);el.addEventListener('pointerup',done);el.addEventListener('pointercancel',done)}}/>
 </aside>
 <main ref={mainRef} className="ep-main">
 <div className="ep-top"><span>{mode==='topic'?'Topic study':'Paper practice'} · {questions.length} PYQs · {workedCount} worked explanations</span><span>2026 pattern: 160 Q · 180 min · +1 / 0</span></div>
 {!item?<section className="ep-card"><h1>{query?'No matching questions':'Paper not yet indexed'}</h1><p>{query?'Try another search.':'Use the original PDF while the question-by-question bank is being prepared. Some original papers contain answer markers.'}</p><a href={p.reader} target="_blank" rel="noreferrer">Open original paper ↗</a></section>:<>
 <div className="ep-crumb">{item.subject} / {item.chapter} / {item.topic}<div>{mode==='topic'&&<button aria-label={exHidden?'Show explanation':'Hide explanation'} onClick={()=>setExHidden(!exHidden)}>{exHidden?<PanelRightOpen/>:<PanelRightClose/>} Explanation</button>}</div></div>
 <div className={'ep-panels'+(mode==='paper'||exHidden?' one':'')}>
 <article className="ep-card"><h1>Question {item.number}</h1><p className="ep-muted">{paper?.label} · MCQ · 1 mark{!solved(item)&&' · Answer pending'}</p><div className="ep-stem"><ArchiveText text={item.stem}/></div><div className="ep-options">{item.options.map((o,i)=>{const correct=mode==='topic'&&scorable(item)&&item.answer===i;const selected=mode==='paper'&&answers[item.id]===i;return <button key={i} className={'ep-option'+(correct?' correct':'')+(selected?' selected':'')} disabled={mode==='topic'} onClick={()=>setAnswers(a=>({...a,[item.id]:i}))}><span className="ep-letter">{'ABCD'[i]}</span><span><ArchiveText text={o}/></span>{correct&&<small>Correct</small>}</button>})}</div>
 <div className="ep-actions">{mode==='topic'?<button className={read.includes(item.id)?'ep-read on':'ep-read'} onClick={()=>setRead(a=>a.includes(item.id)?a.filter(x=>x!==item.id):[...a,item.id])}>{read.includes(item.id)?'Marked as read':'Mark as read'}</button>:<button onClick={()=>setAnswers(a=>{const b={...a};delete b[item.id];return b})}>Clear answer</button>}<button disabled={pos<=0} onClick={()=>go(ordered[pos-1])}><ChevronLeft size={16}/> Previous</button><button disabled={pos>=ordered.length-1} onClick={()=>go(ordered[pos+1])}>Next <ChevronRight size={16}/></button></div>
 <p className="ep-origin">Question wording independently restated from source paper. <span>ID {item.sourceId}{paper?.sourceDirectory?' · PDF page '+item.page:''}</span>{mode==='topic'&&paperUrl&&<a href={paperUrl} target="_blank" rel="noreferrer">View source <ExternalLink size={13}/></a>}</p>
 </article>
 {mode==='topic'&&!exHidden&&<aside className="ep-card ep-solution"><h2><BookOpen size={20}/> Explanation</h2>{solved(item)?<><div className="ep-key"><span>{item.disputed?'Disputed master-paper answer':'Master-paper key · independently checked'}</span><strong>{item.disputed?'See caveat below':`${'ABCD'[item.answer!]}. `} {!item.disputed&&<ArchiveText text={item.options[item.answer!]}/>}</strong></div><h3>Formula / concept</h3><div className="ep-formula"><ArchiveText text={item.principle??''}/></div><h3>Worked solution</h3><ol>{(item.steps??[]).map((s,i)=><li key={i}><ArchiveText text={s}/></li>)}</ol></>:<><div className="ep-key"><span>Answer and worked explanation pending</span><strong>Question available for practice</strong></div><p className="ep-muted">This question and its four choices have been indexed. The answer key and step-by-step solution will appear after verification.</p></>}{paperUrl&&<a className="ep-source" href={paperUrl} target="_blank" rel="noreferrer">{paper?.sourceDirectory?'Open source paper archive ↗':'View original PDF ↗'}</a>}{paper?.keySource&&<a className="ep-source" href={paper.keySource} target="_blank" rel="noreferrer">View separate source answer key ↗</a>}</aside>}
 </div></>}
 <footer>Independent learning resource · Engineering (MPC) · Coverage grows by verified batches. Not affiliated with TGCHE. Questions and formulas are organized by 2026 syllabus topics; 2027 changes await official publication.</footer>
 </main></div></div>
}
createRoot(document.getElementById('root')!).render(<App/>)
