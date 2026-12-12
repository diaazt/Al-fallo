import { useEffect, useState } from 'react'
import { useStore } from './store'
import HomeScreen from './screens/HomeScreen'
import RoutinesScreen from './screens/RoutinesScreen'
import RoutineEditor from './screens/RoutineEditor'
import TemplatesScreen from './screens/TemplatesScreen'
import WorkoutScreen from './screens/WorkoutScreen'
import HistoryScreen from './screens/HistoryScreen'
import WorkoutDetail from './screens/WorkoutDetail'
import TemplateDetail from './screens/TemplateDetail'
import ProgressScreen from './screens/ProgressScreen'
import ExerciseProgress from './screens/ExerciseProgress'
import WorkoutSummary from './screens/WorkoutSummary'
import BodyScreen from './screens/BodyScreen'
import { DialogHost } from './dialog'

export type Route =
  | { name: 'home' }
  | { name: 'routines' }
  | { name: 'history' }
  | { name: 'progress' }
  | { name: 'template'; id: string }
  | { name: 'exercise'; id: string }
  | { name: 'templates' }
  | { name: 'routine'; id: string }
  | { name: 'workout' }
  | { name: 'workoutDetail'; id: string }
  | { name: 'summary'; id: string }
  | { name: 'body' }

export type Nav = (r: Route) => void

const TABS: { name: 'home' | 'routines' | 'progress' | 'history'; label: string; icon: string }[] = [
  { name: 'home', label: 'Entrenar', icon: 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12' },
  { name: 'routines', label: 'Rutinas', icon: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01' },
  { name: 'progress', label: 'Progreso', icon: 'M3 17l6-6 4 4 8-8M15 7h6v6' },
  { name: 'history', label: 'Historial', icon: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0' },
]

export default function App() {
  const { active, theme } = useStore()
  useEffect(() => {
    document.documentElement.dataset.theme = theme ?? 'light'
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#121110' : '#f3efe6')
  }, [theme])
  const [route, setRoute] = useState<Route>(active ? { name: 'workout' } : { name: 'home' })
  const nav: Nav = r => { setRoute(r); window.scrollTo(0, 0) }

  let screen
  switch (route.name) {
    case 'home': screen = <HomeScreen nav={nav} />; break
    case 'routines': screen = <RoutinesScreen nav={nav} />; break
    case 'history': screen = <HistoryScreen nav={nav} />; break
    case 'templates': screen = <TemplatesScreen nav={nav} />; break
    case 'routine': screen = <RoutineEditor id={route.id} nav={nav} />; break
    case 'workout': screen = <WorkoutScreen nav={nav} />; break
    case 'workoutDetail': screen = <WorkoutDetail id={route.id} nav={nav} />; break
    case 'template': screen = <TemplateDetail id={route.id} nav={nav} />; break
    case 'progress': screen = <ProgressScreen nav={nav} />; break
    case 'body': screen = <BodyScreen nav={nav} />; break
    case 'summary': screen = <WorkoutSummary id={route.id} nav={nav} />; break
    case 'exercise': screen = <ExerciseProgress id={route.id} nav={nav} />; break
  }
  const showTabs = ['home', 'routines', 'progress', 'history'].includes(route.name)

  return (
    <div className="app">
      <main className={showTabs ? 'with-tabs' : ''} key={route.name + ('id' in route ? route.id : '')}>{screen}</main>
      {showTabs && (
        <nav className="tabs">
          {TABS.map(t => (
            <button key={t.name} className={route.name === t.name ? 'on' : ''} onClick={() => nav({ name: t.name })}>
              <svg className="ti" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      )}
      <DialogHost />
    </div>
  )
}
