import { FormEvent, useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Check, Circle, ClipboardList, LogOut, Pencil, Plus, RefreshCw, Trash2, UserRound, X } from 'lucide-react'
import { supabase, supabaseConfigured } from './lib/supabase'

type Task = {
  id: number
  user_id: string
  title: string
  description: string
  is_completed: boolean
  created_at: string
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState('')

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session || !supabase) {
      setTasks([])
      setAvatarUrl('')
      return
    }
    loadTasks()
    const channel = supabase
      .channel(`tasks-${session.user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${session.user.id}` }, () => {
        loadTasks()
      })
      .subscribe()
    return () => { void supabase?.removeChannel(channel) }
  }, [session])

  async function loadTasks() {
    if (!supabase || !session) return
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
    if (error) setMessage(error.message)
    else setTasks((data ?? []) as Task[])
  }

  async function handleAuth(event: FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setMessage('')
    const result = authMode === 'register'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    if (result.error) setMessage(result.error.message)
    else if (authMode === 'register' && !result.data.session) setMessage('Registro creado. Revisa tu correo para confirmar la cuenta.')
    setBusy(false)
  }

  async function saveTask(event: FormEvent) {
    event.preventDefault()
    if (!supabase || !session || !title.trim()) return
    setBusy(true)
    setMessage('')
    const values = { title: title.trim(), description: description.trim(), updated_at: new Date().toISOString() }
    const result = editingId
      ? await supabase.from('tasks').update(values).eq('id', editingId).eq('user_id', session.user.id)
      : await supabase.from('tasks').insert({ ...values, user_id: session.user.id })
    if (result.error) setMessage(result.error.message)
    else {
      setTitle('')
      setDescription('')
      setEditingId(null)
      await loadTasks()
    }
    setBusy(false)
  }

  function editTask(task: Task) {
    setEditingId(task.id)
    setTitle(task.title)
    setDescription(task.description)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function toggleTask(task: Task) {
    if (!supabase || !session) return
    const { error } = await supabase.from('tasks')
      .update({ is_completed: !task.is_completed, updated_at: new Date().toISOString() })
      .eq('id', task.id).eq('user_id', session.user.id)
    if (error) setMessage(error.message)
    else await loadTasks()
  }

  async function deleteTask(id: number) {
    if (!supabase || !session) return
    const { error } = await supabase.from('tasks').delete().eq('id', id).eq('user_id', session.user.id)
    if (error) setMessage(error.message)
    else await loadTasks()
  }

  async function uploadAvatar(file?: File) {
    if (!supabase || !session || !file) return
    if (!file.type.startsWith('image/')) {
      setMessage('Selecciona un archivo de imagen.')
      return
    }
    const path = `${session.user.id}/avatar-${Date.now()}.${file.name.split('.').pop() || 'png'}`
    const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (error) setMessage(error.message)
    else {
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      setAvatarUrl(data.publicUrl)
      setMessage('Foto de perfil actualizada.')
    }
  }

  const visibleTasks = useMemo(() => tasks.filter(task => {
    if (filter === 'pending') return !task.is_completed
    if (filter === 'done') return task.is_completed
    return true
  }), [tasks, filter])

  const completed = tasks.filter(task => task.is_completed).length

  if (loading) return <main className="center-screen"><div className="loader" />Cargando...</main>

  if (!supabaseConfigured) return (
    <main className="center-screen">
      <section className="setup-card">
        <div className="brand-icon"><ClipboardList size={26} /></div>
        <p className="eyebrow">CHALLENGE 10 · SUPABASE</p>
        <h1>Configura tu proyecto</h1>
        <p>Para conectar la aplicación, crea un archivo <code>.env</code> en la raíz del proyecto con la URL y la clave pública de tu proyecto Supabase.</p>
        <pre>VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co{ '\n' }VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA</pre>
        <p className="muted">Consulta el README para completar la configuración y ejecutar el SQL de la base de datos.</p>
      </section>
    </main>
  )

  if (!session) return (
    <main className="auth-layout">
      <section className="auth-hero">
        <div className="brand"><div className="brand-icon"><ClipboardList /></div><span>TaskFlow</span></div>
        <div>
          <p className="eyebrow">ORGANIZA TU DÍA</p>
          <h1>Todo lo que tienes que hacer, en un solo lugar.</h1>
          <p className="hero-copy">Una forma sencilla de organizar tus tareas y mantener el control de tus pendientes.</p>
        </div>
        <p className="hero-foot">CHALLENGE 10 · REACT + SUPABASE</p>
      </section>
      <section className="auth-panel">
        <form className="auth-card" onSubmit={handleAuth}>
          <div className="mobile-brand"><ClipboardList size={24} /> TaskFlow</div>
          <p className="eyebrow">{authMode === 'login' ? 'BIENVENIDO DE NUEVO' : 'EMPIEZA AHORA'}</p>
          <h2>{authMode === 'login' ? 'Iniciar sesión' : 'Crear una cuenta'}</h2>
          <p className="muted">Ingresa tus datos para continuar.</p>
          <label>Correo electrónico<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nombre@correo.com" required /></label>
          <label>Contraseña<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" minLength={6} required /></label>
          {message && <p className="message">{message}</p>}
          <button className="primary-button full" disabled={busy}>{busy ? 'Procesando...' : authMode === 'login' ? 'Ingresar' : 'Registrarme'}</button>
          <p className="switch-auth">{authMode === 'login' ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'} <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setMessage('') }}>{authMode === 'login' ? 'Regístrate' : 'Inicia sesión'}</button></p>
        </form>
      </section>
    </main>
  )

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand dark"><div className="brand-icon"><ClipboardList /></div><span>TaskFlow</span></div>
        <div className="user-area">
          <label className="avatar-upload" title="Cambiar foto de perfil">
            {avatarUrl ? <img src={avatarUrl} alt="Avatar" /> : <UserRound size={19} />}
            <input type="file" accept="image/*" onChange={e => uploadAvatar(e.target.files?.[0])} />
          </label>
          <span>{session.user.email}</span>
          <button className="icon-button" onClick={() => supabase?.auth.signOut()} title="Cerrar sesión"><LogOut size={18} /></button>
        </div>
      </header>
      <section className="dashboard">
        <div className="welcome-row">
          <div><p className="eyebrow">TU ESPACIO DE TRABAJO</p><h1>Mis tareas</h1><p className="muted">Organiza tus pendientes y avanza a tu ritmo.</p></div>
          <div className="progress-card"><span>Progreso</span><strong>{tasks.length ? Math.round(completed / tasks.length * 100) : 0}%</strong><div className="progress-track"><div style={{ width: `${tasks.length ? completed / tasks.length * 100 : 0}%` }} /></div><small>{completed} de {tasks.length} completadas</small></div>
        </div>

        <form className="task-form" onSubmit={saveTask}>
          <div className="form-heading"><div className="form-icon"><Plus size={19} /></div><div><h2>{editingId ? 'Editar tarea' : 'Nueva tarea'}</h2><p>Agrega algo que quieras completar.</p></div></div>
          <div className="form-fields">
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="¿Qué necesitas hacer?" required />
            <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Descripción (opcional)" />
            <div className="form-actions">
              {editingId && <button type="button" className="secondary-button" onClick={() => { setEditingId(null); setTitle(''); setDescription('') }}><X size={16} /> Cancelar</button>}
              <button className="primary-button" disabled={busy || !title.trim()}><Plus size={17} /> {editingId ? 'Guardar cambios' : 'Agregar tarea'}</button>
            </div>
          </div>
        </form>

        {message && <p className="message app-message">{message}</p>}
        <div className="list-heading"><div><h2>Tu lista</h2><span>{visibleTasks.length} tareas</span></div><div className="filters">
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Todas</button>
          <button className={filter === 'pending' ? 'active' : ''} onClick={() => setFilter('pending')}>Pendientes</button>
          <button className={filter === 'done' ? 'active' : ''} onClick={() => setFilter('done')}>Completadas</button>
        </div></div>

        <section className="task-list">
          {visibleTasks.length === 0 ? <div className="empty-state"><div><ClipboardList size={25} /></div><h3>No hay tareas por aquí</h3><p>Agrega una nueva tarea para empezar.</p></div> :
            visibleTasks.map(task => <article className={`task-item ${task.is_completed ? 'is-done' : ''}`} key={task.id}>
              <button className="check-button" onClick={() => toggleTask(task)} title="Cambiar estado">{task.is_completed ? <Check size={17} /> : <Circle size={19} />}</button>
              <div className="task-content"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<small>{new Date(task.created_at).toLocaleDateString('es-CO')}</small></div>
              <div className="task-actions"><button className="icon-button" onClick={() => editTask(task)} title="Editar"><Pencil size={17} /></button><button className="icon-button danger" onClick={() => deleteTask(task.id)} title="Eliminar"><Trash2 size={17} /></button></div>
            </article>)}
        </section>
        <button className="refresh-button" onClick={loadTasks}><RefreshCw size={15} /> Actualizar lista</button>
      </section>
      <footer>TaskFlow · Challenge 10 · Datos guardados con Supabase</footer>
    </main>
  )
}
