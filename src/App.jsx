import React, { useMemo, useRef, useState } from 'react'

const PRESET_TAGS = [
  'سياسة', 'اقتصاد', 'تقنية', 'ثقافة', 'رياضة', 'فن', 'تعليم', 'صحة', 'علوم'
]

const POPULAR_LANGS = ['JavaScript', 'TypeScript', 'Python', 'C++', 'Java', 'Go', 'PHP']

function Toolbar({ format, state }) {
  const { blockType, onBlockType, onBold, onItalic, onUnderline, onLink, onCode, onQuote, onTable, onBullets, onNumbers, onDivider } = format
  return (
    <div className="toolbar">
      <button className={`btn ${state.bold ? 'active' : ''}`} title="Bold" onClick={onBold}><b>B</b></button>
      <button className={`btn ${state.italic ? 'active' : ''}`} title="Italic" onClick={onItalic}><i>I</i></button>
      <button className={`btn ${state.underline ? 'active' : ''}`} title="Underline" onClick={onUnderline}><u>U</u></button>
      <select className="dropdown" value={blockType} onChange={e => onBlockType(e.target.value)} title="نوع الخط">
        <option value="p">Paragraph</option>
        <option value="h1">Heading 1</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
      </select>
      <button className="btn" title="رابط" onClick={onLink}>🔗</button>
      <button className="btn" title="كود" onClick={onCode}>{'</>'}</button>
      <button className="btn" title="اقتباس" onClick={onQuote}>“”</button>
      <button className="btn" title="جدول" onClick={onTable}>Table</button>
      <button className="btn" title="قائمة نقطية" onClick={onBullets}>•</button>
      <button className="btn" title="قائمة مرقمة" onClick={onNumbers}>1.</button>
      <button className="btn" title="فاصل" onClick={() => onDivider('solid')}>—</button>
      <button className="btn" title="فاصل منقط" onClick={() => onDivider('dotted')}>···</button>
      <div className="toolbar-spacer" />
      <span className="kbd">Ctrl+B/I/U</span>
    </div>
  )
}

function CodeBlock({ language, code, onCopy }) {
  return (
    <div className="code-block" contentEditable={false} data-type="code">
      <div className="code-meta"><span>{language}</span></div>
      <button className="copy-btn" onClick={onCopy}>Copy</button>
      <pre><code>{code}</code></pre>
    </div>
  )
}

function Quote({ text, author }) {
  return (
    <div className="quote" contentEditable={false} data-type="quote">
      <div className="text">{text}</div>
      <div className="author">{author}</div>
    </div>
  )
}

function Table({ rows, cols }) {
  const body = []
  for (let r = 0; r < rows; r++) {
    const cells = []
    for (let c = 0; c < cols; c++) {
      cells.push(<td key={c} contentEditable suppressContentEditableWarning>{''}</td>)
    }
    body.push(<tr key={r}>{cells}</tr>)
  }
  return (
    <table className="table" data-type="table">
      <thead>
        <tr>
          {new Array(cols).fill(0).map((_, i) => <th key={i} contentEditable suppressContentEditableWarning>عنوان</th>)}
        </tr>
      </thead>
      <tbody>
        {body}
      </tbody>
    </table>
  )
}

function Editor({ value, onChange }) {
  const ref = useRef(null)
  const [blockType, setBlockType] = useState('p')
  const [marks, setMarks] = useState({ bold: false, italic: false, underline: false })

  const applyCommand = (cmd, arg) => {
    document.execCommand(cmd, false, arg)
    ref.current?.focus()
  }

  const insertDivider = (style) => {
    const hr = document.createElement('hr')
    hr.className = `divider ${style === 'dotted' ? 'dotted' : ''}`
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return
    const range = sel.getRangeAt(0)
    range.collapse(false)
    range.insertNode(hr)
    range.setStartAfter(hr)
    range.collapse(true)
  }

  const insertQuote = () => {
    const text = prompt('نص الاقتباس؟  : ""') || ''
    if (!text) return
    const author = prompt('القائل؟  :  ') || ''
    const wrapper = document.createElement('div')
    wrapper.innerHTML = `<div class="quote" data-type="quote" contenteditable="false"><div class="text">${text}</div><div class="author"><em>${author}</em></div></div>`
    insertNode(wrapper.firstChild)
  }

  const insertCode = () => {
    const language = prompt('اختر اللغة: ' + POPULAR_LANGS.join(', '), 'JavaScript') || 'JavaScript'
    const code = prompt('اكتب الكود هنا:') || ''
    const wrapper = document.createElement('div')
    const escaped = code.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    wrapper.innerHTML = `<div class="code-block" data-type="code" contenteditable="false"><div class="code-meta"><span>${language}</span></div><button class="copy-btn">Copy</button><pre><code>${escaped}</code></pre></div>`
    const node = wrapper.firstChild
    node.querySelector('.copy-btn').addEventListener('click', () => {
      navigator.clipboard.writeText(code)
    })
    insertNode(node)
  }

  const insertTable = () => {
    const rows = Math.max(1, parseInt(prompt('عدد الصفوف؟', '2') || '2'))
    const cols = Math.max(1, parseInt(prompt('عدد الأعمدة؟', '3') || '3'))
    const table = document.createElement('table')
    table.className = 'table'
    table.setAttribute('data-type', 'table')
    const thead = document.createElement('thead')
    const trh = document.createElement('tr')
    for (let c=0;c<cols;c++) {
      const th = document.createElement('th')
      th.contentEditable = 'true'
      th.textContent = 'عنوان'
      trh.appendChild(th)
    }
    thead.appendChild(trh)
    table.appendChild(thead)
    const tbody = document.createElement('tbody')
    for (let r=0;r<rows;r++) {
      const tr = document.createElement('tr')
      for (let c=0;c<cols;c++) {
        const td = document.createElement('td')
        td.contentEditable = 'true'
        tr.appendChild(td)
      }
      tbody.appendChild(tr)
    }
    table.appendChild(tbody)
    insertNode(table)
  }

  const insertList = (ordered=false) => {
    applyCommand(ordered ? 'insertOrderedList' : 'insertUnorderedList')
  }

  const insertLink = () => {
    const url = prompt('أدخل الرابط: https://')
    if (!url) return
    applyCommand('createLink', url)
  }

  const insertNode = (node) => {
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return
    const range = sel.getRangeAt(0)
    range.collapse(false)
    range.insertNode(node)
    range.setStartAfter(node)
    range.collapse(true)
  }

  const onInput = (e) => {
    onChange(e.currentTarget.innerHTML)
  }

  const onKeyDown = (e) => {
    if (e.ctrlKey) {
      if (e.key.toLowerCase() === 'b') { e.preventDefault(); applyCommand('bold') }
      if (e.key.toLowerCase() === 'i') { e.preventDefault(); applyCommand('italic') }
      if (e.key.toLowerCase() === 'u') { e.preventDefault(); applyCommand('underline') }
    }
  }

  const onBlockType = (type) => {
    setBlockType(type)
    const map = { p: 'P', h1: 'H1', h2: 'H2', h3: 'H3' }
    applyCommand('formatBlock', map[type] || 'P')
  }

  return (
    <div className="editor">
      <Toolbar
        format={{
          blockType,
          onBlockType,
          onBold: () => applyCommand('bold'),
          onItalic: () => applyCommand('italic'),
          onUnderline: () => applyCommand('underline'),
          onLink: insertLink,
          onCode: insertCode,
          onQuote: insertQuote,
          onTable: insertTable,
          onBullets: () => insertList(false),
          onNumbers: () => insertList(true),
          onDivider: insertDivider,
        }}
        state={marks}
      />
      <div
        className="doc"
        contentEditable
        suppressContentEditableWarning
        onInput={onInput}
        onKeyDown={onKeyDown}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    </div>
  )
}

function Tags({ selected, onToggle, canAddExtra, onAddExtra }) {
  const [extra, setExtra] = useState('')
  const canAdd = canAddExtra && !selected.some(t => !PRESET_TAGS.includes(t))
  return (
    <div>
      <div className="tags">
        {PRESET_TAGS.map(tag => (
          <button key={tag} className={`tag ${selected.includes(tag) ? 'selected' : ''}`} onClick={() => onToggle(tag)}>{`#${tag}`}</button>
        ))}
      </div>
      {canAdd && (
        <div className="field" style={{marginTop:8}}>
          <label>إضافة وسم إضافي (مرة واحدة)</label>
          <div style={{display:'flex', gap:8}}>
            <input className="input" value={extra} onChange={e=>setExtra(e.target.value)} placeholder="اكتب الوسم" maxLength={20} />
            <button className="btn" onClick={() => { if (extra.trim()) { onAddExtra(extra.trim()); setExtra('') } }}>إضافة</button>
          </div>
        </div>
      )}
    </div>
  )
}

function PostView({
  titleAr, titleEn, mediaType, thumb, intro, doc, refs, tags, inspiration, onBack, linkUrl
}) {
  return (
    <div className="post">
      <div className="post-header">
        {titleAr && <h1 className="post-title">{titleAr}</h1>}
        {titleEn && <div className="post-subtitle">{titleEn}</div>}
        {tags?.length ? (
          <div className="tags" style={{marginTop:8}}>
            {tags.map(t => <span key={t} className="tag selected">#{t}</span>)}
          </div>
        ) : null}
      </div>

      {thumb ? (
        <figure className="post-media">
          {mediaType === 'link' && linkUrl ? (
            <a href={linkUrl} target="_blank" rel="noopener noreferrer"><img src={thumb} alt="media" /></a>
          ) : (
            <img src={thumb} alt="media" />
          )}
          {intro ? <figcaption className="post-intro">{intro}</figcaption> : null}
        </figure>
      ) : (
        intro ? <p className="post-intro" style={{marginTop:0}}>{intro}</p> : null
      )}

      <article className="post-body" dangerouslySetInnerHTML={{ __html: doc }} />

      {refs?.length ? (
        <section className="post-refs">
          <h3 className="post-section-title">المصادر</h3>
          <ul>
            {refs.filter(r=>r.text||r.source||r.date).map((r,i)=>(
              <li key={i}>{r.text || '—'} — {r.source || '—'} — {r.date || '—'}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {inspiration ? (
        <aside className="post-inspiration">
          <h4>إلهام الكاتب</h4>
          <p>{inspiration}</p>
        </aside>
      ) : null}

      <div style={{display:'flex', justifyContent:'flex-start', marginTop:24}}>
        <button className="btn" onClick={onBack}>↩︎ رجوع للتعديل</button>
      </div>
    </div>
  )
}

function App() {
  // Article state
  const [titleAr, setTitleAr] = useState('')
  const [titleEn, setTitleEn] = useState('')
  const [mediaType, setMediaType] = useState('image')
  const [imageFile, setImageFile] = useState(null)
  const [ytUrl, setYtUrl] = useState('') // يستخدم الآن كأي رابط خارجي
  const [linkThumbFile, setLinkThumbFile] = useState(null)
  const [intro, setIntro] = useState('')
  const [doc, setDoc] = useState('<p class="paragraph" > </p>')
  const [inspiration, setInspiration] = useState('')
  const [refs, setRefs] = useState([{ text: '', source: '', date: '' }])
  const [tags, setTags] = useState([])
  const [mode, setMode] = useState('edit') // 'edit' | 'preview'

  const thumb = useMemo(() => {
    if (mediaType === 'image' && imageFile) {
      return URL.createObjectURL(imageFile)
    }
    if (mediaType === 'link') {
      if (linkThumbFile) return URL.createObjectURL(linkThumbFile)
      if (ytUrl) {
        // إن كان الرابط يوتيوب، استخدم صورة مصغّرة تلقائيًا
        const m = ytUrl.match(/(?:v=|be\/)\s*([A-Za-z0-9_-]{6,})/)
        if (m) return `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg`
      }
    }
    return ''
  }, [mediaType, imageFile, ytUrl, linkThumbFile])

  const toggleTag = (tag) => {
    setTags(prev => prev.includes(tag) ? prev.filter(t=>t!==tag) : [...prev, tag])
  }
  const addExtraTag = (t) => {
    if (!tags.some(x => !PRESET_TAGS.includes(x))) {
      setTags(prev => [...prev, t])
    }
  }

  const setRefField = (i, key, val) => {
    setRefs(prev => prev.map((r,idx)=> idx===i ? {...r,[key]:val} : r))
  }
  const addRef = () => setRefs(prev => [...prev, { text:'', source:'', date:'' }])
  const removeRef = (i) => setRefs(prev => prev.filter((_,idx)=> idx!==i))

  if (mode === 'preview') {
    return (
      <div className="app" style={{gridTemplateColumns:'1fr'}}>
        <main className="main" style={{padding:16}}>
          <PostView
            titleAr={titleAr}
            titleEn={titleEn}
            mediaType={mediaType}
            thumb={thumb}
            intro={intro}
            doc={doc}
            refs={refs}
            tags={tags}
            inspiration={inspiration}
            linkUrl={ytUrl}
            onBack={() => setMode('edit')}
          />
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h3>📰 بيانات المقال</h3>

        <div className="section">
          <div className="section-title">1 العنوان الرئيسي</div>
          <div className="field">
            <label>العنوان (عربي)</label>
            <input className="input" value={titleAr} onChange={e=>setTitleAr(e.target.value)} placeholder="مثال: مستقبل الذكاء الاصطناعي" />
          </div>
          <div className="field">
            <label>Title (English)</label>
            <input className="input" value={titleEn} onChange={e=>setTitleEn(e.target.value)} placeholder="e.g., The Future of AI" />
          </div>
          <div className="field title-media">
            <label>صورة أولى أو رابط خارجي</label>
            <div style={{display:'flex', gap:8}}>
              <select className="dropdown" value={mediaType} onChange={e=>setMediaType(e.target.value)}>
                <option value="image">صورة</option>
                <option value="link">رابط</option>
              </select>
              {mediaType === 'image' ? (
                <input className="input" type="file" accept="image/*" onChange={e=> { setImageFile(e.target.files?.[0] || null); }} />
              ) : (
                <div style={{display:'flex', flexDirection:'column', gap:8, flex:1}}>
                  <input className="input" value={ytUrl} onChange={e=>setYtUrl(e.target.value)} placeholder="https://example.com/article-or-video" />
                  <input className="input" type="file" accept="image/*" onChange={e=> setLinkThumbFile(e.target.files?.[0] || null)} />
                </div>
              )}
            </div>
            <div className="media-preview">
              {thumb ? (
                mediaType === 'image' ? <img alt="preview" src={thumb} /> : <div className="thumb" style={{backgroundImage:`url(${thumb})`}} />
              ) : <div style={{color:'#9ca3af'}}>ستظهر المعاينة هنا</div>}
            </div>
          </div>
        </div>

        <div className="section">
          <div className="section-title">2 المقدمة الافتتاحية</div>
          <div className="field">
            <label>فقرة قصيرة (3–5 أسطر)</label>
            <textarea className="textarea" value={intro} onChange={e=>setIntro(e.target.value)} placeholder="اكتب المقدمة هنا" maxLength={1000} />
          </div>
        </div>

        <div className="section">
          <div className="section-title">4 إلهام الكاتب</div>
          <div className="field">
            <textarea className="textarea" value={inspiration} onChange={e=>setInspiration(e.target.value)} placeholder="خلفية أو دافع المقال" />
          </div>
        </div>

        <div className="section">
          <div className="section-title">5 مصادر الكاتب</div>
          <div className="ref-list">
            {refs.map((r, i) => (
              <div className="ref-item" key={i}>
                <input className="input" placeholder="النص/الشاهد" value={r.text} onChange={e=>setRefField(i,'text',e.target.value)} />
                <input className="input" placeholder="المصدر" value={r.source} onChange={e=>setRefField(i,'source',e.target.value)} />
                <input className="input" placeholder="التاريخ" value={r.date} onChange={e=>setRefField(i,'date',e.target.value)} />
                <button className="btn remove" onClick={()=>removeRef(i)}>حذف</button>
              </div>
            ))}
            <button className="btn" onClick={addRef}>+ إضافة مصدر</button>
          </div>
        </div>

        <div className="section">
          <div className="section-title">6 الوسوم #Tags</div>
          <Tags selected={tags} onToggle={toggleTag} canAddExtra onAddExtra={addExtraTag} />
        </div>

        <div className="section" style={{marginTop:16}}>
          <button className="btn primary" style={{width:'100%'}} onClick={() => setMode('preview')}>إضافة</button>
        </div>
      </aside>

      <main className="main">
        {/* Main editor area */
        }
        <Editor value={doc} onChange={setDoc} />
      </main>
    </div>
  )
}

export default App
