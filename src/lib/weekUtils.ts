export function getWeekNumber(date: Date = new Date()): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

export function getWeekRange(weekNum: number, year: number): { inicio: Date; fin: Date } {
  const simple = new Date(year, 0, 1 + (weekNum - 1) * 7)
  const dow = simple.getDay()
  const inicio = new Date(simple)
  if (dow <= 4) inicio.setDate(simple.getDate() - simple.getDay() + 1)
  else inicio.setDate(simple.getDate() + 8 - simple.getDay())
  const fin = new Date(inicio)
  fin.setDate(inicio.getDate() + 6)
  return { inicio, fin }
}

export function formatWeekLabel(weekNum: number, year: number): string {
  const { inicio, fin } = getWeekRange(weekNum, year)
  const fmt = (d: Date) =>
    d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })
  return `Semana ${weekNum} (${fmt(inicio)} - ${fmt(fin)})`
}

export function getCurrentWeek(): { semana: number; anio: number } {
  const now = new Date()
  return {
    semana: getWeekNumber(now),
    anio: now.getFullYear(),
  }
}
