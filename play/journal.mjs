import { voyageTitle, voyageStatus } from './voyage.mjs?v=7.0'
import { coast, calendar, seasons, people } from './story.mjs?v=7.0'
import { floors, objective, towns, rumours } from './world.mjs?v=7.0'
import { task } from './errands.mjs?v=7.0'

const observations = [
  'I bought this book from a woman on the quay. She threw in a pencil when she saw the sword. “For the things you’ll want to remember,” she said. Funny thing to say to someone going underground.',
  'I know now why they call this place the Narrows. I had to take my pack off and push it ahead of me. Halfway through, something pushed it back.',
  'There’s a patch of sun on the cloister floor. I sat in it to eat. It took me half a loaf to remember how much rock there is above my head.',
  'I found a little shoe in the webbing. I’ve put it by the stairs where its owner might see it. I don’t know why that felt important.',
  'My drinking water froze on the way down. I’ve taken to keeping the bottle under my shirt, which has improved matters considerably for the bottle.',
  'I dropped a copper off the road and waited to hear it land. I was halfway across when I heard it hit the boards behind me.',
  'Two shrines here, alike down to the chip in the left-hand step. I left a penny on one. It was gone from my pocket twice.',
  'I leant over the well and heard someone drawing breath. Held mine. Whoever’s down there kept breathing.',
  'The ash gets into everything. I shook a whole street out of my cloak tonight, little roofs and all. One window was still lit.',
  'I can feel a pulse through the soles of my boots. I took them off to be sure. I wish I’d left them on.',
  'The king’s face is worn away on every coin I’ve found down here. The backs are perfect. Somebody took the trouble to do that by hand.',
  'I expected a great iron gate. There’s a little kitchen door with a latch you can lift with one finger. I stood outside it for a very long time.',
]
const memory = {
  twin: 'I cut the rope. I’ve held my own hand before, of course. Never felt it squeeze back.',
  tooth:
    'I caught the tooth. There’s a map inside it. I keep running my tongue over my own teeth.',
  crowd:
    'I got the children away from the gallows. One called me by a name I’ve only ever heard in dreams.',
  tracks:
    'I followed the footprints. My name turns up in that book every forty years. The first few times I had beautiful handwriting.',
  wharf:
    'We got six families off the wharf. I’ve two keys in my pocket and no idea which doors they open.',
  model:
    'I made it rain in Greyhaven with a cup of water. I’m afraid to tip out the rest.',
  mara: 'I pulled Mara clear. She’s cross about the apron. I’m glad she’s here to be cross.',
  names:
    'I copied every name I could. The blisters make it hard to hold this pencil.',
  furnace:
    'I broke the furnace open. Twelve grandmothers came out. One insisted I put a coat on.',
  seal: 'I steamed the letter open. I’ve drawn that broken bell a dozen times since.',
  bride:
    'I gave the bride the letter. I hope she found somewhere quiet to read it a second time.',
  witness:
    'I saw the scar on my double. I’ve been looking for the other half of it on me.',
  prince:
    'I spoke to the prince. His little silver bell rings even when I hold it still.',
  pact: 'I trusted my other self with the knife. There are two heartbeats now. I can sleep to that sound.',
  authority:
    'I took the seal. I had to tell the choir they could stand. I’ve been weighing every word since.',
  canal:
    'I turned the wheel inland. There’s a canal where the roses used to be.',
  chain:
    'I shot the chain. For one bright second I saw another coast above ours.',
  vote: 'I gave the drowned a vote. Her name is Liv. I promised I’d write it down.',
  exchange:
    'I asked for the prisoners back. I recognised the last child in line by the scar on my knee.',
  glass:
    'I broke the bailiff’s glass. The bills came apart like wet leaves in my hands.',
  debt: 'I signed the debt over to the crown. The ink still won’t wash off.',
  remember:
    'I read their names until my voice gave out. The last few hundred had to be whispered.',
  mutiny:
    'I boarded the flagship. I’m leaving out the business with the bath in case anyone reads this.',
  hold: 'I held the clock together. I can count the teeth of the gear in the palm of my hand.',
  break: 'I broke the clock. I still hear it ticking when I close my eyes.',
}
const lastLines = [
  'Forty years to keep the watch. This morning I went out and bought forty pencils.',
  'I put the light out. Tonight the first boat followed my little hand lamp all the way in.',
  'I left my boots on the quay. Liv turned eight today. I got icing on this page.',
  'We cut our years in half. I’ve promised to come for both birthdays.',
  'I told the sea to be still. It’s been three days. I miss the noise.',
  'We sailed through the palace at breakfast. I’m standing for election as soon as my coat dries.',
  'I’ve taken to sleeping outside. Every now and then I see the fleet sail past the stars.',
  'I burnt the contract. I keep looking at the door, expecting somebody to come and tell me what to do.',
  'I said every name. At breakfast I sat between my mother and my other self. We finished the loaf.',
]
export function leaf(s, i) {
  const c = coast(s),
    current = i === s.depth
  const location = s.custom
    ? 'Custom trial'
    : current && s.branch
      ? ['The Shipwreck', 'Silent Abbey', 'Dragon Ruins'][Math.floor(i / 4)]
      : floors[i]
  const branchNotes = [
    'I’ve climbed into the hull of the wrecked brig. Barnacles line the cabin doors like teeth and every puddle tilts slightly uphill.',
    'I’ve left the road for the Silent Abbey. The snow stops dead at the cloister arch, as if the weather itself remembers an old vow.',
    'I’ve stepped off the causeway into the Dragon Ruins. Even the broken flagstones feel warm through my boots while ash hangs in the air like hearth dust.',
  ]
  const prose = [
    s.custom
      ? 'I’ve drawn my own way through the dark this time. I wonder what I missed.'
      : current && s.branch
        ? branchNotes[Math.floor(i / 4)]
        : observations[i],
  ]
  const recollection = memory[c.choices[i]]
  if (recollection && !s.custom) prose.push(recollection)
  const place = current ? s : s.visited?.[i]
  const dead = place?.corpses || []
  const traces = {
    r: 'I killed a grave rat here. It had a little brass collar. I didn’t look for a name.',
    s: 'The bone guard fell apart at my feet. Its fingers went on drumming against the shield.',
    a: 'I scraped the last of the spider silk off my boots with the back of this pencil.',
    n: 'The ash priest went down still praying. I knew the words.',
    w: 'The wraith left a patch of frost in the shape of a sleeping man.',
    v: 'When the Salt Widow died, every thread in the chamber went slack. I could hear the sea again.',
    h: 'I silenced the Hollow Abbot. His choir kept singing until I shut the door.',
    k: 'I brought down the Drowned King. His crown rolled in a little circle, like a coin.',
  }
  const familyTraces = [
    'A pack of wolves cornered me by the archway. Even dead, their coats smelt of wet pine and iron.',
    'A goblin archer kept retreating round the pillars until I ran out of patience and cornered it.',
    'The troll kept knitting itself back together until I put fire to the wound. I won’t forget that smell in a hurry.',
    'The slime split clean in half under my blade. One mess became two before I could draw breath.',
    'The chest bit back. I’m tapping every lid with the flat of my blade from now on.',
    'The necromancer raised one of its own dead before I could reach it. I made sure nothing else in that room got up twice.',
    'The dragon’s embers stayed warm in the soot long after its wings went still. I warmed my fingers over them before moving on.',
    'The reaver fought hardest once it started bleeding. I’m glad it didn’t have a second wind.',
    'My blade rang off the golem’s ribs like a hammer on an anvil. My wrists are still buzzing.',
    'The harpy snatched a handful of coin right out of my belt before I brought it down. I spent five minutes chasing pennies into the corners.',
    'A bat tracked my lantern through three rooms before swooping out of the dark. Nasty little shadow.',
    'Every bolt from the elemental left my mouth tasting of copper and drained my wards dry.',
  ]
  const mark =
    dead.find((x) => ['v', 'h', 'k'].includes(x.type)) ||
    dead.find((x) => traces[x.type])
  if (mark) prose.push(traces[mark.type])
  else {
    const beast = dead.find((x) => /^beast(\d+)t/.test(x.type))
    if (beast) {
      const fam = Number(beast.type.match(/^beast(\d+)t/)[1])
      if (familyTraces[fam]) prose.push(familyTraces[fam])
    }
  }
  if (i % 4 === 1 && s.rescues.includes(Math.floor(i / 4)))
    prose.push(
      [
        'I found Edda’s echo by the blue lantern. She tied a knot in my sleeve so I’d know it had really happened.',
        'I led Tor’s echo back along the road. Every time I looked behind us there was one more set of footprints.',
        'Runa’s echo let go of the wheel at last. I had to unfold her fingers one by one.',
      ][Math.floor(i / 4)],
    )
  if (current) {
    if (!s.hp)
      prose.push(
        'The pencil keeps slipping. If you find this book, take it back to the quay.',
      )
    else if (c.ending >= 0) prose.push(lastLines[c.ending])
    else if (s.end && !s.custom)
      prose.push(
        'The king is dead. My hand is on the lens. I wish somebody else could make this choice.',
      )
    else if (c.partner >= 0 && c.ally === c.partner)
      prose.push(
        people[c.partner].name +
          ' insisted on coming down beside me. Half the corners of this book are already turned down with things we want to laugh about once we’re back in the sun.',
      )
    else if (c.ally >= 0)
      prose.push(
        people[c.ally].name +
          ' has agreed to watch my back. I’ve packed enough for two.',
      )
    else if (!s.started && !s.custom)
      prose.push(
        'From the quay I can see the door to the Salt Vault. I’ll go down as soon as I’ve checked my gear.',
      )
    else if (c.partner >= 0)
      prose.push(
        'I keep turning down corners where I’ve seen something I want to show ' +
          people[c.partner].name +
          '. Half the book will be dog-eared by the time I get back.',
      )
    else if (s.kills > 1 && !dead.length)
      prose.push(
        'I’ve put ' +
          s.kills +
          ' marks on the inside of the cover. One for every creature I’ve killed. I thought I’d stop counting by now.',
      )
  }
  return { location, prose }
}
// Supply tiers repeat on a voyage, so a page must never use the coastal depth
// as its identity. Keep the campaign and its chapels, or the latest 70 at sea.
export function recordPassage(s) {
  if (!s.voyage) return
  const pages = (s.shipLog ??= [])
  const title = voyageTitle(s)
  if (pages.at(-1)?.title !== title) {
    pages.push({ title, day: coast(s).day, text: voyageStatus(s), note: '' })
    if (pages.length > 70) pages.shift()
  }
  pages.at(-1).text = voyageStatus(s)
}
export function journal(get, save) {
  const dlg = document.getElementById('book'),
    pages = document.getElementById('pages')
  let index
  function draw() {
    const s = get(),
      c = coast(s),
      last = s.voyage ? s.shipLog.length - 1 : s.custom ? s.depth : c.furthest
    const entry = s.voyage && s.shipLog[index]
    const { location, prose } = entry
      ? { location: entry.title, prose: [entry.text] }
      : leaf(s, index)
    const left = document.createElement('article'),
      right = document.createElement('article')
    pages.replaceChildren(left, right)
    function write(parent, tag, text) {
      const el = document.createElement(tag)
      el.textContent = text
      parent.append(el)
      return el
    }
    const d = calendar(s)
    const day = c.arrivals?.[index]
    write(
      left,
      'small',
      entry
        ? 'Ship’s log · Day ' + (entry.day + 1)
        : s.custom
          ? 'A trial'
          : towns[Math.floor(index / 4)] +
            ' · Floor ' +
            (index + 1) +
            (day == null ? '' : ' · Day ' + (day + 1)),
    )
    write(left, 'h2', location)
    for (const line of prose) write(left, 'p', line)
    write(left, 'em', '— ' + s.name)
    const sketch = write(left, 'div', '')
    sketch.className = 'sketch'
    sketch.setAttribute('aria-hidden', 'true')
    sketch.innerHTML =
      '<svg viewBox="0 0 240 70" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 55l31 -3 15 -4 13 1 20 -8 21 1 8 -6 8 2 15 10 14 2 9 4 71 2 M21 58l59 -2m10 1 98 2m-169 4 26 -1m19 0 49 1m23 -1 55 1m9 -13 32 1M82 42l4 -22 -2 -2 1 -3 13 -1 1 4 -3 2 4 21M86 20l10 0m-9 -5 0 -6 8 -1 1 6m-12 -4 7 -7 7 6 -14 1m7 -7v-2m-2 12 2 -1m-1 12v3m-1 14v-6l3 -1 1 7m-9 -17 3 -2m-4 6 4 -3m-4 7 4 -3m-5 7 4 -3m-4 6 4 -3M63 50l18 -5 20 1 10 -4 18 7m-85 4 37 -4 19 1 8 -3 21 5M11 46l61 -3m66 1 39 -2 8 -3 30 2m-61 -14q5 -3 10 2 3 -6 10 -5m4 -7q4 -2 7 1 2 -4 6 -4M122 15q4 -2 8 2 1 -4 6 -4"/></svg>'
    write(
      right,
      'small',
      seasons[d.season] + ' ' + d.day + ', year ' + d.year + ' · ' + d.time,
    )
    write(right, 'h3', s.end ? 'Last words' : 'I must remember')
    write(
      right,
      'p',
      objective(s) +
        (s.custom || s.end || entry ? '' : ' · ' + leaf(s, s.depth).location),
    )
    if (entry) {
      write(right, 'p', 'On watch · ' + (s.discipline?.name || s.role))
      for (const line of (s.frontier?.news || []).slice(0, 2))
        write(right, 'p', line)
    } else if (!s.custom) {
      if (!s.end && !s.branch) write(right, 'p', rumours[s.depth])
      if (c.tracking != null && !s.end)
        write(
          right,
          'p',
          people[c.tracking].name +
            ' asked for my help. ' +
            task(s, c.tracking).goal,
        )
      write(right, 'h3', 'Echoes of the missing')
      for (const [j, name] of ['Edda', 'Tor', 'Runa'].entries())
        write(
          right,
          'div',
          s.rescues.includes(j)
            ? '✓ I brought ' + name + '’s echo home.'
            : name + ' · ' + floors[4 * j + 1] + (s.end ? ' · Lost' : ''),
        )
    }
    const note = write(right, 'textarea', '')
    note.maxLength = 200
    note.rows = 3
    note.placeholder = 'Leave a note on this page…'
    note.setAttribute('aria-label', 'My notes for ' + location)
    try {
      note.value = decodeURIComponent(
        entry ? entry.note : c.notes?.[index] || '',
      )
    } catch {}
    note.oninput = () => {
      const value = encodeURIComponent(note.value.toWellFormed())
      if (entry) entry.note = value
      else {
        c.notes ??= {}
        c.notes[index] = value
      }
      save()
    }
    const nav = document.getElementById('leaves')
    nav.replaceChildren()
    nav.hidden = !last || s.custom
    for (const [label, at] of [
      ['← Earlier', index - 1],
      ['Current floor', s.voyage ? last : s.depth],
      ['Later →', index + 1],
    ]) {
      const b = write(nav, 'button', label)
      b.disabled = s.custom || at < 0 || at > last || at === index
      b.onclick = () => {
        index = at
        draw()
      }
    }
    const caption = write(
      right,
      'small',
      'Notes save with this expedition · 200 characters',
    )
    note.addEventListener('input', () => {
      caption.textContent =
        document.getElementById('save').textContent +
        ' · ' +
        note.value.length +
        '/200'
    })
    dlg.scrollTop = 0
  }
  return () => {
    const s = get()
    recordPassage(s)
    index = s.voyage ? s.shipLog.length - 1 : s.depth
    draw()
    dlg.showModal()
  }
}
