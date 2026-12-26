import { ask } from './prompts.mjs?v=7.0'
import { task, follow } from './errands.mjs?v=7.0'
import { letters, answer, farewell } from './memories.mjs?v=7.0'
import { atmosphere } from './cinema.js?v=7.0'
import { stats } from './game.mjs?v=7.0'
import {
  outings,
  outing,
  recipes,
  cook,
  family,
  keepsake,
  echo,
  favour,
  festivals,
  celebrations,
  confidences,
  paired,
  epilogue,
  ringBell,
  coast,
  acts,
  scenes,
  endings,
  unlocked,
  allowed,
  choose,
  people,
  places,
  routes,
  bond,
  social,
  tick,
  calendar,
  seasons,
  location,
} from './story.mjs?v=7.0'
import { towns, floors } from './world.mjs?v=7.0'
const $ = (id) => document.getElementById(id)
const button = (a, t, disabled = false) =>
  `<button data-life="${a}" ${disabled ? 'disabled' : ''}>${t}</button>`
const portrait = (id) => {
  const sheet = ['people', 'north', 'south'][Math.floor(id / 16)],
    i = id % 16
  return `<i aria-hidden="true" class="person" style="background-image:url(${sheet}.png);background-position:${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%"></i>`
}
const painting = (act, id) =>
  `<div class="scene act${act}"><canvas aria-hidden="true" data-weather="${act}"></canvas>${id == null ? '' : portrait(id)}</div>`
const coastArt = (i) =>
  `<div aria-hidden="true" class="postcard view${i}"></div>`
const time = (s) => {
  const d = calendar(s)
  return (
    seasons[d.season] +
    ' ' +
    d.day +
    ', year ' +
    d.year +
    ' · ' +
    d.time +
    ' · ' +
    d.weather +
    (d.festival ? ' · ' + d.festival : '')
  )
}
export function living(get, render, pause, current, music) {
  const dlg = $('life')
  let page = 'Story',
    who = 0,
    place = 4,
    town = 0,
    message = '',
    result = false
  let entry = 0,
    postcard = -1
  function ledger(c) {
    if (!c.choices.length)
      return '<p>The first decision in Story opens the ledger.</p>'
    const row = letters[entry],
      reply = c.ink?.[entry]
    return (
      '<article class="ledger"><small>The other Warden · Leaf ' +
      (entry + 1) +
      '</small><h2>' +
      row[0] +
      '</h2><p>' +
      row[1] +
      '</p>' +
      (reply != null
        ? '<h3>' + row[reply + 2][0] + '</h3><p>' + row[reply + 2][1] + '</p>'
        : c.ending >= 0
          ? '<p>The ink has dried.</p>'
          : row
              .slice(2)
              .map(([title], i) => button('ink:' + i, title))
              .join('')) +
      '</article>' +
      button('Story', 'Return to story') +
      button('leave', 'Back to the game') +
      '<hr>' +
      letters
        .slice(0, c.choices.length)
        .map(([title], i) =>
          button(
            'leaf:' + i,
            (c.ink?.[i] != null ? '✓ ' : '') + title,
            i === entry,
          ),
        )
        .join('')
    )
  }
  const tabs = [
    'Story',
    'Ledger',
    'Village',
    'People',
    'Quests',
    'Home',
    'Calendar',
    'Timeline',
  ]
  function chapter(s, c) {
    if (result)
      return (
        '<h3>' +
        c.history.at(-1).title +
        '</h3><p>' +
        c.history.at(-1).text +
        '</p>' +
        (c.ending < 0
          ? button(
              'leaf:' + (c.choices.length - 1),
              'Read the ledger · ' + letters[c.choices.length - 1][0],
            )
          : '') +
        button(
          'continue',
          c.ending >= 0
            ? 'Read the epilogue'
            : unlocked(s)
              ? 'Continue the story'
              : s.town
                ? 'Return to town'
                : 'Return to the dungeon',
        )
      )
    if (c.ending >= 0)
      return (
        painting(4) +
        '<h2>' +
        endings[c.ending][1] +
        '</h2><p>' +
        endings[c.ending][2] +
        '</p><p>' +
        farewell(c) +
        '</p><p>' +
        (c.afterword ?? epilogue(s)) +
        '</p>' +
        button('Village', 'Life after the beacon')
      )
    if (s.custom)
      return '<p>Village life and the main story are available in a campaign.</p>'
    if (!s.hp)
      return '<p>Your expedition has ended. Your timeline remains here.</p>'
    const sc = scenes[c.choices.length]
    if (!unlocked(s)) {
      const unanswered = c.choices.length - Object.keys(c.ink || {}).length
      return (
        '<h3>' +
        acts[sc[0]] +
        '</h3><p>' +
        (sc[1] === 12
          ? 'Defeat the Drowned King and reach the final torch.'
          : 'Reach floor ' +
            (sc[1] + 1) +
            ' (' +
            floors[sc[1]] +
            ') to continue the investigation.') +
        '</p><p>' +
        (!c.secret
          ? 'Visit the pier at night. The drowned leave their belongings there.'
          : unanswered > 0
            ? 'Someone is still waiting for a reply in your ledger.'
            : 'Spend time on the coast while you prepare for the next descent.') +
        '</p>'
      )
    }
    const final = sc.length === 4
    const options = final ? endings : sc.slice(4)
    const actions = options
      .map(([title], i) =>
        button('choice:' + i, title, final && !allowed(s, i)),
      )
      .join('')
    const reminder =
      final && Object.keys(c.ink || {}).length < letters.length
        ? '<p>Choosing an ending closes the ledger.</p>' +
          button('Ledger', 'Review unfinished letters')
        : ''
    return (
      '<div class="decision">' +
      painting(
        sc[0],
        [46, 0, 2, 24, 4, 12, 46, 8, 12, 46, 35, 47, null][c.choices.length],
      ) +
      '<section class="passage"><small>Act ' +
      (sc[0] + 1) +
      ' · ' +
      acts[sc[0]] +
      '</small><h2>' +
      sc[2] +
      '</h2><p>' +
      [echo(s), sc[3]].filter(Boolean).join('\n\n') +
      '</p>' +
      reminder +
      '<h3 id="decisionPrompt">' +
      (final ? 'Choose your ending' : 'What do you do?') +
      '</h3>' +
      '<div class="answers" role="group" aria-labelledby="decisionPrompt">' +
      actions +
      '</div>' +
      (final
        ? '<small>To open both shores, remember the names, give the coast a vote and achieve at least one of these: earn an eight-heart confidant, trust your double or rescue two echoes.</small>'
        : '') +
      '</section></div>'
    )
  }
  function residents(s, c) {
    return people
      .map((p, i) => ({ p, i }))
      .filter(({ p, i }) => p.town === town && (i !== 12 || c.secret))
  }
  function village(s, c) {
    const ids = residents(s, c)
    return (
      '<div class="streets" style="background-position:center ' +
      town * 50 +
      '%">' +
      places
        .map((p, i) =>
          button(
            'walk:' + i,
            (place === i ? '◆ ' : '') +
              p +
              ' · ' +
              ids.filter((x) => location(s, x.i) === i).length,
          ),
        )
        .join('') +
      '</div><h3>' +
      places[place] +
      '</h3>' +
      ids
        .filter(
          ({ i }) =>
            c.bonds[i]?.quest === 0 &&
            task(s, i).ready &&
            task(s, i).place === place,
        )
        .map(({ i, p }) =>
          button('inspect:' + i, task(s, i).label + ' · ' + p.name),
        )
        .join('') +
      ids
        .filter(({ i }) => location(s, i) === place)
        .map(({ p, i }) => button('meet:' + i, p.name + ' · ' + p.job))
        .join('') +
      (place === 8 && town === 0 && !c.secret
        ? button('bell', 'Inspect the bell under the pier')
        : '') +
      (place === 6 ? button('pick', 'Gather wildflowers') : '') +
      button('wait', 'Wait until next period') +
      button('sleep', 'Sleep until morning')
    )
  }
  function questCard(s, i) {
    const t = task(s, i),
      b = bond(s, i)
    if (!t) return '<p>Favours complete · ' + people[i].name + '</p>'
    if (!t.ready)
      return '<small>Next favour at ' + (2 + 3 * b.quest) + ' hearts.</small>'
    const directions = b.clue ? 'You found ' + t.object + '.' : t.goal
    return (
      '<h3>' +
      people[i].name +
      ' · Favour ' +
      (1 + b.quest) +
      ' of 3</h3><p>' +
      directions +
      '</p>' +
      (b.quest === 0
        ? button('visitSite:' + i, 'Go to ' + places[t.place])
        : b.quest === 1
          ? b.clue
            ? button('deliver:' + i, 'Hand over the find')
            : s.end || t.paused
              ? ''
              : button(
                  'track:' + i,
                  coast(s).tracking === i
                    ? 'Tracking in the dungeon'
                    : 'Mark on dungeon map',
                  coast(s).tracking === i,
                )
          : t.options
              .map((title, j) =>
                button(
                  'resolve:' + i + ':' + j,
                  title + ' · ' + (j ? '2 trust' : '1 reputation'),
                ),
              )
              .join(''))
    )
  }
  function person(s, c) {
    const p = people[who],
      b = bond(s, who),
      dating = c.partner === who,
      rom = who < 13 && !paired(c, who),
      quest = b.quest < 3 ? favour(who, b.quest) : null
    return (
      button('People', '← Residents') +
      (postcard >= 0 ? coastArt(postcard) : '') +
      '<div class="speaker">' +
      portrait(who) +
      '<div><h2>' +
      p.name +
      '</h2>' +
      p.job +
      ' · ' +
      b.status +
      '<br><span class="hearts">' +
      '♥'.repeat(b.friend) +
      '♡'.repeat(14 - b.friend) +
      '</span><small>Likes ' +
      p.gift +
      ' · ' +
      places[location(s, who)] +
      '</small></div></div><p>' +
      (message ||
        (routes[who]
          ? c.partner === who && b.status === 'Married'
            ? routes[who][7]
            : c.partner === who
              ? routes[who][6]
              : b.friend >= 5
                ? routes[who][5]
                : b.friend >= 2
                  ? routes[who][4]
                  : routes[who][3]
          : favour(who, Math.min(2, b.quest)).line)) +
      '</p>' +
      '<small>Trust ' +
      b.trust +
      ' · Respect ' +
      b.respect +
      ' · Attraction ' +
      b.attraction +
      ' · Resentment ' +
      b.resent +
      '</small>' +
      (who < 13 && b.friend >= 8 && !b.confidence
        ? '<p>' +
          confidences[who][0] +
          '</p>' +
          button('listen', confidences[who][1]) +
          button('advise', confidences[who][3]) +
          '<hr>'
        : '') +
      (keepsake(s, who) ? '<p>Kept close · ' + keepsake(s, who) + '</p>' : '') +
      button('talk', 'Talk', b.talk === c.day) +
      button('gift', 'Give ' + p.gift, b.gift === c.day) +
      questCard(s, who) +
      (quest && b.quest < 2 && !b.clue
        ? button(
            'help',
            'Send supplies instead · ' + quest.cost,
            b.friend < 2 + 3 * b.quest,
          )
        : '') +
      (b.friend >= 5
        ? button('ally', c.ally === who ? 'Part ways' : 'Invite on expedition')
        : '') +
      (!dating && b.status !== 'Close friend' && b.friend >= 4
        ? button('friends', 'Stay close friends')
        : '') +
      (rom &&
      !dating &&
      c.partner >= 0 &&
      b.friend >= 3 &&
      b.status !== 'Close friend'
        ? button(
            'flirt',
            'Flirt · risk hurting ' + people[c.partner].name,
            b.flirt === c.day,
          )
        : '') +
      (rom && c.partner < 0 && b.status !== 'Close friend' && b.friend >= 3
        ? button('flirt', 'Flirt', b.flirt === c.day) +
          button(
            'date',
            'Start dating · 6 hearts and 2 attraction',
            b.friend < 6 || b.attraction < 2,
          )
        : '') +
      (dating
        ? (b.firstDate
            ? '<h3>Plan a date</h3>' +
              outings
                .map(([title], i) =>
                  button(
                    'trip:' + i,
                    title,
                    b.date === c.day || (i === 1 && !s.house),
                  ),
                )
                .join('') +
              '<hr>'
            : button('outing', 'Go on a date', b.date === c.day)) +
          button('kiss', 'Ask for a kiss', b.attraction < 3) +
          button('stay', 'Spend the night', b.attraction < 4) +
          (b.status === 'Dating'
            ? button(
                'move',
                'Move in · cottage and 10 hearts',
                !s.house || b.friend < 10,
              )
            : b.status === 'Living together'
              ? button(
                  'propose',
                  'Propose · 12 hearts',
                  b.friend < 12 || b.resent > 0,
                )
              : b.status === 'Engaged'
                ? button('wed', 'Hold the wedding')
                : button('adopt', 'Adopt a child', c.child)) +
          (b.resent
            ? button('sorry', 'Apologise')
            : button('argue', 'Admit you broke a promise')) +
          button('split', b.status === 'Married' ? 'Divorce' : 'Break up')
        : '') +
      '<p>' +
      button('sleep', 'Next morning') +
      '</p>'
    )
  }
  function home(s, c) {
    return (
      coastArt(s.house && c.slot >= 2 ? 1 : 0) +
      '<h2>' +
      (s.house ? 'Harbour cottage' : 'The communal garden') +
      '</h2><p>' +
      s.gold +
      ' gold · ' +
      s.herbs +
      ' herbs · ' +
      c.flowers +
      ' flowers · ' +
      c.produce +
      ' produce · ' +
      c.meals +
      ' meals</p>' +
      '<div class="garden">' +
      Array.from({ length: 6 }, (_, i) =>
        button(
          'plant:' + i,
          !c.plots[i]
            ? 'Plant ' + (i % 2 ? 'herbs' : 'turnips')
            : c.plots[i] <= c.day
              ? 'Harvest'
              : 'Ready in ' + (c.plots[i] - c.day) + ' days',
        ),
      ).join('') +
      '</div>' +
      '<p>' +
      s.fish +
      ' fish · ' +
      s.hp +
      '/' +
      stats(s).HP +
      ' HP · ' +
      s.mp +
      '/' +
      stats(s).MP +
      ' mana</p>' +
      recipes
        .map(([name, produce, herbs, fish, effect], i) =>
          button(
            'recipe:' + i,
            name +
              ' · ' +
              produce +
              ' produce' +
              (herbs ? ' + ' + herbs + ' herbs' : '') +
              (fish ? ' + fish' : '') +
              ' · ' +
              effect,
            c.produce < produce || s.herbs < herbs || s.fish < fish,
          ),
        )
        .join('') +
      button('eat', 'Eat stew · +15 HP', !c.meals) +
      button('sleep', 'Next morning') +
      (!s.house
        ? button('buy', 'Buy cottage · 65 gold', s.gold < 65)
        : '<h3>Household</h3><p>' +
          [
            ...(c.partner >= 0 && bond(s, c.partner).status !== 'Dating'
              ? [people[c.partner].name]
              : []),
            ...c.stock,
            ...c.pets,
            ...s.furniture,
            ...c.decor,
            c.child ? 'Kit' : '',
          ]
            .filter(Boolean)
            .join(' · ') +
          '</p>' +
          (c.child
            ? button('family', 'Spend time with Kit', c.familyDay === c.day)
            : '') +
          (c.partner >= 0
            ? button('meet:' + c.partner, 'Visit ' + people[c.partner].name)
            : '') +
          [
            'Cat',
            'Dog',
            'Goat',
            'Hen',
            'Bookshelf',
            'Trophy case',
            'Guest bed',
            'Cradle',
          ]
            .map((x) =>
              button(
                'own:' + x,
                x + ' · 10g',
                s.gold < 10 || [...c.stock, ...c.pets, ...c.decor].includes(x),
              ),
            )
            .join('') +
          button('cellar', 'Open the cellar') +
          '<small>Pets bring flowers. Livestock produce food each morning. Additional upgrades are in Adventure → Workshop.</small>')
    )
  }
  function show() {
    const s = get(),
      c = coast(s),
      d = calendar(s)
    const active = (s.town || (s.end && s.hp)) && !s.custom
    let content = ''
    if (page === 'Ledger') content = ledger(c)
    else if (page === 'Story') content = chapter(s, c)
    else if (page === 'Timeline')
      content =
        c.history
          .slice()
          .reverse()
          .map(
            (h) =>
              '<p><small>Day ' +
              (h.day + 1) +
              ' · ' +
              h.title +
              '</small>' +
              h.text +
              '</p>',
          )
          .join('') || 'Your decisions will appear here.'
    else if (page === 'Quests') {
      const available = people
        .map((p, i) => i)
        .filter(
          (i) =>
            c.bonds[i]?.friend >= 2 &&
            c.bonds[i].quest < 3 &&
            task(s, i).ready &&
            (i !== 12 || c.secret),
        )
      content =
        '<p>Favours completed · ' +
        Object.values(c.bonds).reduce((sum, b) => sum + b.quest, 0) +
        ' / 138</p>' +
        (available.length
          ? available
              .map((i) =>
                active
                  ? questCard(s, i)
                  : '<p>' +
                    people[i].name +
                    ' · ' +
                    (c.bonds[i].clue
                      ? 'Return to town with your find.'
                      : task(s, i).goal) +
                    '</p>',
              )
              .join('')
          : '<p>Meet someone in town. Favours open at two, five and eight hearts.</p>')
    } else if (!active)
      content = '<p>Return to town to spend time with residents.</p>'
    else if (page === 'Village' || page === 'People') {
      content =
        towns
          .map((x, i) =>
            button(
              'town:' + i,
              (i === town ? '✓ ' : '') + x,
              i === town || i > Math.floor(c.furthest / 4),
            ),
          )
          .join('') +
        (page === 'Village'
          ? village(s, c)
          : '<div class="directory">' +
            residents(s, c)
              .map(({ p, i }) =>
                button(
                  'meet:' + i,
                  portrait(i) +
                    '<span>' +
                    p.name +
                    '<small>' +
                    places[location(s, i)] +
                    ' · ♥ ' +
                    (c.bonds[i]?.friend || 0) +
                    '</small></span>',
                ),
              )
              .join('') +
            '</div>')
    } else if (page === 'Visit') content = person(s, c)
    else if (page === 'Home') content = home(s, c)
    else
      content =
        (d.festival ? coastArt(3) : '') +
        '<h3>' +
        time(s) +
        '</h3><p>Festivals on days 7, 14 and 26. Residents gather on the Common.</p>' +
        button('wait', 'Wait') +
        button('sleep', 'Next morning') +
        button(
          'festival',
          'Join ' + (d.festival || 'festival'),
          !d.festival || c.events.includes(c.day),
        ) +
        button('match', 'Introduce two friends') +
        '<p>' +
        people
          .map((p, i) =>
            i !== 12 || c.secret
              ? (i * 17 + 4) % 112 === c.day % 112
                ? 'Happy birthday, ' + p.name + '! '
                : ''
              : '',
          )
          .join('') +
        (c.wedding != null && (c.day - c.wedding) % 112 === 0
          ? 'Wedding anniversary!'
          : '') +
        '</p><p>' +
        c.pairs.join(' · ') +
        '</p>'
    const focused = page === 'Story' && (result || unlocked(s))
    dlg.classList.toggle('reading', focused)
    dlg.querySelector('form button').textContent =
      focused && !result ? 'Decide later' : 'Close'
    const menu =
      '<nav>' + tabs.map((t) => button(t, t, t === page)).join('') + '</nav>'
    $('lifeBody').innerHTML =
      (focused
        ? '<details><summary>Coast menu</summary>' + menu + '</details>'
        : '<small>' + time(s) + '</small>' + menu) +
      (page !== 'Visit' && message
        ? '<p class="notice">' + message + '</p>'
        : '') +
      content
    if (result && focused)
      dlg.querySelector('[data-life="continue"]').focus({ preventScroll: true })
    const canvas = dlg.querySelector('canvas')
    if (canvas) atmosphere(canvas, Number(canvas.dataset.weather))
    music.scene(
      page === 'Ledger'
        ? 'promise'
        : page === 'Visit' && c.partner === who
          ? 'promise'
          : page !== 'Story'
            ? 'harbour'
            : c.choices.length >= 11
              ? 'lens'
              : c.choices.length >= 5
                ? 'abyss'
                : 'harbour',
    )
    dlg.scrollTop = 0
  }
  function open() {
    pause()
    page = 'Story'
    entry = Math.max(
      0,
      Math.min(letters.length, coast(get()).choices.length) - 1,
    )
    town = Math.floor(get().depth / 4)
    result = false
    message = ''
    show()
    dlg.showModal()
    if (dlg.classList.contains('reading')) dlg.focus({ preventScroll: true })
  }
  dlg.onclose = () => music.scene(null)
  $('coast').onclick = open
  dlg.onclick = async (e) => {
    const a = e.target.closest('[data-life]')?.dataset.life
    if (!a) return
    const [key, value] = a.split(':'),
      n = Number(value),
      s = get(),
      c = coast(s)
    message = ''
    postcard = -1
    if (
      key === 'choice' ||
      key === 'ink' ||
      key === 'resolve' ||
      [
        'listen',
        'advise',
        'friends',
        'date',
        'propose',
        'wed',
        'adopt',
        'split',
      ].includes(a)
    ) {
      if (a === 'split' && !(await ask('End this relationship?'))) return
      try {
        const k = 'last-beacon-library-v1',
          list = JSON.parse(localStorage.getItem(k) || '[]')
        const label =
          key === 'choice'
            ? scenes[c.choices.length][2]
            : key === 'resolve'
              ? people[n].name + ' · Final favour'
              : key === 'ink'
                ? letters[entry][0]
                : people[who].name + ' · ' + e.target.textContent
        list.unshift({
          name: 'Before ' + label,
          when: new Date().toISOString(),
          data: current(),
        })
        localStorage.setItem(k, JSON.stringify(list))
      } catch {
        if (!(await ask('No space for a decision save. Continue anyway?')))
          return
      }
    }
    if (key === 'visitSite') {
      place = task(s, n).place
      town = people[n].town
      page = 'Village'
    } else if (['inspect', 'deliver', 'resolve', 'track'].includes(key)) {
      message = follow(
        s,
        n,
        key,
        key === 'resolve' ? Number(a.split(':')[2]) : place,
      )
      if (key !== 'track') {
        who = n
        town = people[n].town
        page = 'Visit'
      }
    } else if (key === 'leaf') {
      entry = n
      page = 'Ledger'
      result = false
    } else if (key === 'ink') {
      answer(c, entry, n)
    } else if (a === 'leave') {
      dlg.close()
      return
    } else if (tabs.includes(a)) {
      page = a
      result = false
    } else if (key === 'choice') {
      entry = Math.min(letters.length - 1, c.choices.length)
      choose(s, n)
      result = true
    } else if (a === 'continue') {
      result = false
      if (!unlocked(s) && c.ending < 0) {
        dlg.close()
        return
      }
    } else if (key === 'town') town = n
    else if (key === 'walk') place = n
    else if (key === 'meet') {
      who = n
      page = 'Visit'
      if (who === 12) postcard = 2
    } else if (a === 'wait') tick(s)
    else if (a === 'sleep') tick(s, 4 - c.slot)
    else if (a === 'bell') {
      message = ringBell(s)
      if (c.secret) {
        who = 12
        postcard = 2
        page = 'Visit'
      }
    } else if (a === 'pick') {
      c.flowers++
      tick(s)
    } else if (key === 'plant') {
      if (!c.plots[n]) c.plots[n] = c.day + 2
      else if (c.plots[n] <= c.day) {
        c.plots[n] = 0
        if (n % 2) s.herbs += 2
        else c.produce += 3
      }
    } else if (key === 'recipe') {
      if (cook(s, n, stats(s))) message = recipes[n][0] + ' prepared.'
    } else if (a === 'family') {
      message = family(s)
    } else if (key === 'trip') {
      message = outing(s, n)
      postcard = n
    } else if (a === 'eat') {
      c.meals--
      s.hp = Math.min(stats(s).HP, s.hp + 15)
    } else if (a === 'buy') {
      s.gold -= 65
      s.house = 1
    } else if (key === 'own') {
      s.gold -= 10
      ;(['Dog', 'Cat'].includes(value)
        ? c.pets
        : ['Hen', 'Goat'].includes(value)
          ? c.stock
          : c.decor
      ).push(value)
    } else if (a === 'cellar') {
      message =
        'Behind a barrel you find a wet invitation. Greyhaven pier. Night. Come alone. Bring flowers.'
    } else if (a === 'festival') {
      c.events.push(c.day)
      for (const { i } of residents(s, c))
        bond(s, i).friend = Math.min(14, bond(s, i).friend + 1)
      s.gold += 10
      message = celebrations[festivals.indexOf(calendar(s).festival)]
      tick(s, 2)
    } else if (a === 'match') {
      const pair = residents(s, c)
        .filter(
          ({ i }) =>
            i !== c.partner &&
            i !== 12 &&
            bond(s, i).friend >= 3 &&
            !paired(c, i),
        )
        .slice(0, 2)
      if (pair.length === 2) {
        const names = pair.map((x) => x.p.name).join(' and ')
        c.pairs.push(names)
        message = names + ' leave the tavern holding hands.'
      } else message = 'Befriend two single residents to three hearts first.'
    } else {
      message = social(s, who, a)
      if (a === 'wed') postcard = 3
      if (a === 'stay' || a === 'move') postcard = 1
    }
    render()
    show()
  }
  return open
}
