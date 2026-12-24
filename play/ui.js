import {fresh, cells, act, path} from './game.mjs'
const byId = id => document.getElementById(id)
const key = 'last-beacon-v1'
let s = fresh()
try { s = JSON.parse(localStorage.getItem(key)) || s } catch {}
const shapes = {
  hero: '<path fill="#f6ac4d" d="M5 5h6l3 9H2z"/><path fill="#ffdb97" d="M4 6V4h1V3h1V2h4v1h1v1h1v4H4z"/><path fill="#14222b" d="M5 5h6v3H5zM5 10h6v4H5z"/><path stroke="white" d="M6 6.5h1m2 0h1M13 5v6"/><path stroke="#ad622d" d="M11 10.5h4"/>',
  wraith: '<path fill="#9777cf" d="M2 14l2-8 2-3h4l2 3 2 8-4-2-2 2-2-2z"/><path fill="#d5b7ff" d="M4 9V5l2-2h4l2 2v4l-4-2z"/><path fill="#281c38" d="M5 6h6v4H5z"/><path stroke="#ff91cb" d="M5 7.5h2m2 0h2"/>',
  ember: '<circle cx="8" cy="8" r="7" fill="#ff9a2433"/><path fill="#ff9e25" d="M8 1l5 8-5 5-5-5z"/><path fill="#fff4ab" d="M8 3l2 6-2 3-2-3z"/>',
  tower: '<path fill="#acdae0" d="M3 14l2-8h6l2 8zM3 4l5-3 5 3z"/><path fill="#132731" d="M7 14v-4h2v4z"/><path stroke="#ffe29b" stroke-width="2" d="M5 5h6"/>',
  wall: '<path fill="#2a414d" d="M0 2h16v10H0z"/><path fill="#415966" d="M0 1h16v6H0z"/><path stroke="#1b303c" d="M0 7.5h16M5 0v7m6 1v5"/>'
}
function tile(c,i) {
  const foe = s.foes.find(f=>f.pos===i)
  const kind = i===s.pos?'hero':foe?'wraith':c==='#'?'wall':c==='b'?'tower':c==='e'&&!s.embers.includes(i)?'ember':'floor'
  const colour = c==='#'?'#11202b':(i%2?'#203740':'#243d45')
  return `<svg data-i="${i}" viewBox="0 0 16 16" shape-rendering="crispEdges"><title>${kind}${foe?' · '+foe.hp+' HP':''}</title>
    <rect width="16" height="16" fill="${colour}"/>
    <path stroke="#ffffff10" d="M2 2.5h3m6 10h2"/>
    ${shapes[kind]||''}
    ${foe?`<path stroke="${foe.frozen?'cyan':'#ff8295'}" d="M2 15h${foe.hp*2}"/>`:''}</svg>`
}
function render() {
  byId('map').innerHTML = [...cells].map(tile).join('')
  byId('log').textContent = s.end || s.log
  byId('turn').textContent = 'Turn '+s.turn
  byId('embers').textContent = s.embers.length+' / 2'
  byId('hp').textContent = s.hp+' / 20'
  byId('bar').value = s.hp
  byId('weapon').textContent = s.axe?'Axe · Switch to sword':'Sword · Switch to axe'
  byId('heal').textContent = 'Flask +8 × '+s.flasks
  byId('gust').textContent = 'Gust × '+s.gusts
  byId('heal').disabled = !s.flasks || s.hp===20
  byId('gust').disabled = !s.gusts
  try {
    localStorage.setItem(key,JSON.stringify(s))
    byId('save').textContent = 'Saved on this device'
  } catch { byId('save').textContent = 'Saving unavailable' }
}
let timer
function play(action) {
  clearTimeout(timer)
  act(s,action)
  render()
}
function walk(goal) {
  clearTimeout(timer)
  if (s.end) return
  const [next] = path(s.pos,goal)
  if (next===undefined) return
  const danger = () => s.foes.some(f=>path(f.pos,s.pos).length<=4)
  const slow = danger()
  play(next-s.pos)
  if (!slow && !danger() && s.pos!==goal && cells[s.pos]==='.') timer=setTimeout(()=>walk(goal),145)
}
byId('map').onclick = event => {
  const tile = event.target.closest('svg')
  if (tile) walk(Number(tile.dataset.i))
}
for (const action of ['weapon','gust','heal','wait']) byId(action).onclick = ()=>play(action)
byId('reset').onclick = ()=>{
  clearTimeout(timer)
  if (s.end || !s.turn || confirm('Restart and discard this expedition?')) {s=fresh(); render()}
}
const keys = {w:-13,a:-1,s:13,d:1,arrowup:-13,arrowleft:-1,arrowdown:13,arrowright:1,' ':'wait'}
document.addEventListener('keydown',event=>{
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const action = keys[event.key.toLowerCase()]
  if (action!==undefined) {event.preventDefault();play(action)}
})
render()
