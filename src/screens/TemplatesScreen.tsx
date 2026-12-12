import { useState } from 'react'
import type { Nav } from '../App'
import { TEMPLATES } from '../data/templates'
import { WeekStrip } from '../week'

const FILTERS = [0, 2, 3, 4, 5, 6]

export default function TemplatesScreen({ nav }: { nav: Nav }) {
  const [days, setDays] = useState(0)
  const list = TEMPLATES.filter(t => !days || t.daysPerWeek === days)
  return (
    <div className="screen">
      <header className="bar">
        <button className="back" onClick={() => nav({ name: 'routines' })}>‹</button>
        <h1>Programas</h1>
      </header>
      <p className="muted">Programas reconocidos, tal como los publican sus autores. Elegí según cuántos días podés ir al gimnasio.</p>
      <div className="chips">
        {FILTERS.map(d => (
          <button key={d} className={days === d ? 'chip on' : 'chip'} onClick={() => setDays(d)}>{d ? `${d} días` : 'Todos'}</button>
        ))}
      </div>
      {list.map(t => (
        <button key={t.id} className="card tpl" onClick={() => nav({ name: 'template', id: t.id })}>
          <div className="row between">
            <div className="grow">
              <h2>{t.name}</h2>
              <small className="muted">{t.author}</small>
            </div>
            <div className="big-days"><strong>{t.daysPerWeek}</strong><small>días/sem</small></div>
          </div>
          <div className="tags">
            <span className={'tag lvl-' + t.level}>{t.level}</span>
            <span className="tag">{t.goal}</span>
            <span className="tag">{t.frequency}</span>
          </div>
          <WeekStrip labels={t.week.map(k => (k ? t.days.find(d => d.key === k)!.short : null))} showToday={false} />
        </button>
      ))}
    </div>
  )
}
