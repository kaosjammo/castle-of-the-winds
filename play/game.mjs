export const cells = [
  '#############',
  '#.e..#.....b#',
  '#..#...#.#..#',
  '##.###.#.##.#',
  '#....#...#..#',
  '#.##...#...##',
  '#..#.###.#.e#',
  '#..#.....#..#',
  '#############'
].join('')
export const moves = [-13,1,13,-1]
export const fresh = () => ({
  pos:92, hp:20, turn:0, flasks:2, gusts:2, axe:false,
  foes:[30,59,74,98].map(pos=>({pos,hp:6,frozen:0})),
  embers:[], log:'You arrive at the southern stair. The nearest ember lies north.'
})

export function path(start, goal, blocked = []) {
  const queue = [[start]]
  const seen = new Set(blocked)
  seen.add(start)
  for (const route of queue) {
    const p = route.at(-1)
    if (p === goal) return route.slice(1)
    for (const next of moves.map(d=>p+d)) {
      if (cells[next] && cells[next] !== '#' && !seen.has(next)) {
        seen.add(next)
        queue.push([...route,next])
      }
    }
  }
  return []
}

export function act(s, action) {
  if (s.end) return
  if (action === 'weapon') {
    s.axe = !s.axe
    s.log = s.axe ? 'Axe equipped. Deal 6 damage, but take 2 recoil per strike.' : 'Sword equipped. Deal 3 damage without recoil.'
    return
  }
  if (action === 'heal') {
    if (!s.flasks || s.hp === 20) return
    s.flasks--
    s.hp = Math.min(20,s.hp+8)
    s.log = 'You drink a healing flask.'
  } else if (action === 'gust') {
    const nearby = s.foes.filter(f=>path(f.pos,s.pos).length <= 4)
    if (!s.gusts || !nearby.length) {
      s.log = 'Gust needs a foe within four steps.'
      return
    }
    s.gusts--
    for (const f of nearby) f.frozen = 3
    s.log = 'Ice binds the nearby wraiths for your next two turns.'
  } else if (action === 'wait') {
    s.log = 'You hold your ground.'
  } else {
    if (!moves.includes(action) || cells[s.pos+action] === '#') return
    const next = s.pos+action
    const foe = s.foes.find(f=>f.pos===next)
    if (foe) {
      foe.hp -= s.axe ? 6 : 3
      if (s.axe) s.hp -= 2
      s.foes = s.foes.filter(f=>f.hp>0)
      s.log = foe.hp ? 'Wraith wounded. Strike again.' : 'The wraith dissolves.'
    } else {
      s.pos = next
      s.log = 'You cross the salt-crusted stones.'
      if (cells[next]==='e' && !s.embers.includes(next)) {
        s.embers.push(next)
        s.log = s.embers.length===2 ? 'Both embers secured. Reach the tower!' : 'One ember secured. Find the other.'
      }
      if (cells[next]==='b') {
        if (s.embers.length===2) s.end = 'The beacon burns. The fleet is safe!'
        else s.log = 'The beacon needs two embers.'
      }
    }
  }
  s.turn++
  if (s.end) return
  for (const f of s.foes) {
    if (f.frozen) { f.frozen--; continue }
    const route = path(f.pos,s.pos,s.foes.map(other=>other.pos))
    if (route.length===1) {
      s.hp -= 3
      s.log += ' Wraith hits for 3.'
    } else if (route.length && route.length<=4) f.pos = route[0]
  }
  if (s.hp<=0) {
    s.hp = 0
    s.end = 'The vault falls silent. Restart to try again.'
  }
}
