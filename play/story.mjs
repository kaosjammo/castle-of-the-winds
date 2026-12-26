// Scene order follows the deepest floor reached, even after returning to town.
export const acts = [
  'The Empty Ships',
  'The Names Beneath',
  'The Winter Court',
  'The Drowned Kingdom',
  'The Last Beacon',
]
export const scenes = [
  [
    0,
    0,
    'The other Warden',
    'The first body off the ship is carrying a loaf of warm bread. The baker recognises her husband. She buried him seventeen winters ago.\n\nThe second body is you.\n\nBy the time you reach the square, the judge has the other you standing on a barrel with a rope round their neck. The lighthouse flashes five times. Four. Three.\n\nYour double spits out a brass tooth. “Catch.”',
    [
      'Cut the rope',
      'twin',
      'Your blade parts the hemp with a wet snap. Your double drops onto your shoulders, breathes a single name into your ear and grips your coat as the whole square falls six feet beneath you.',
    ],
    [
      'Catch the tooth',
      'tooth',
      'You thumb the tiny catch and a chart unrolls from inside on oiled silk. Your double plunges through the trapdoor and climbs straight out of the well across the square, laughing.',
    ],
    [
      'Pull the children clear',
      'crowd',
      'You haul the last child clear just as the gallows sink through the cobbles. Cold salt air rushes out of the pit as a hundred drowned sailors raise their wet hands to you in salute.',
    ],
  ],
  [
    0,
    1,
    'The tide runs uphill',
    '“My brother came home on that ship,” Edda says. “I watched him drown this morning. He’s downstairs eating soup. Who did I pull out of the water?”\n\nThe harbour empties in a single breath. On the exposed seabed a procession of wet footprints climbs the lighthouse steps. Someone inside begins ringing the fire bell.',
    [
      'Follow the tracks',
      'tracks',
      'The wet prints end at the lamp-room rail beside an open ledger. Your name is entered once every forty years, in a slightly different hand each time. The ink on the last line is still damp.',
    ],
    [
      'Evacuate the wharf',
      'wharf',
      'Edda herds six families onto the ridge before the harbour wall goes under. On the quay the dockworkers press two heavy iron keys into your palm. “If anyone’s going beneath the town, let it be someone who counts heads first.”',
    ],
  ],
  [
    0,
    2,
    'An inconvenient autopsy',
    'Mara has opened the dead harbourmaster on the kitchen table. His heart is a little wooden box. Inside it, a miniature of Greyhaven burns.\n\n“You might want to move,” she says. A tiny figure in the model has just kicked over a lamp. Behind you, glass breaks.',
    [
      'Douse the model',
      'model',
      'You snatch Mara’s water jug and tip it over the tiny roofs. Thunder cracks outside as rain hammers the real town. Through the rising steam, a miniature door swings open beneath the chapel.',
    ],
    [
      'Save the surgeon',
      'mara',
      'The window blows inwards in a sheet of salt glass. You tackle Mara through the pantry door as sparks hiss across the tiles. “That was my last decent apron,” she says, yet she keeps hold of your hand all the way to the street.',
    ],
  ],
  [
    1,
    3,
    'The book of small deaths',
    'Brother Tor feeds the abbey register into the furnace one page at a time. With every page, a face disappears from the fresco above his head.\n\n“You think the light keeps monsters out? It burns people’s memories of the dead. When nobody remembers you, the sea can put you to work.”\n\nA fist begins knocking from inside the furnace.',
    [
      'Copy the names',
      'names',
      'You write until your knuckles cramp and the skin blisters round the pencil. Inside the furnace the frantic knocking slows into a steady chorus, voices reciting street names and door numbers as fast as you can take them down.',
    ],
    [
      'Break the furnace',
      'furnace',
      'You wedge an iron bar into the latch and tear the door clean off. Twelve furious grandmothers tumble onto the hearthstones, brush the soot from their skirts and immediately take command of the abbey. One shoves two flasks of restorative cordial into your coat pocket as she marches past.',
    ],
  ],
  [
    1,
    4,
    'A very late letter',
    'Astrid drops a sealed letter into your lap. It is addressed to your successor and signed in your handwriting.\n\n“On the fourth night, kill the prince. Do it before he can tell you what we did.”\n\nOutside, snow is falling upwards. A wedding party walks past the window. The window is seven storeys above the road.',
    [
      'Hold the letter over steam',
      'seal',
      'You hold the folded sheet over the kettle spout until the wax softens. A second signature blooms across the margin in pale salt. A crown, a breaking wave and the outline of a bell without a clapper.',
    ],
    [
      'Give it to the wedding party',
      'bride',
      'You lean out and tuck the letter into the bride’s bouquet as the procession drifts past. She reads three lines, punches the groom square in the ribs and tosses his heavy purse through the window. “For the inconvenience.”',
    ],
  ],
  [
    2,
    5,
    'The trial of tomorrow',
    'The Winter Court is already trying you for a murder you have yet to commit. The witness is your double. The victim sits beside the judge, drying his hair with a handkerchief.\n\n“Perhaps,” he suggests, “we could postpone my death until after lunch?”\n\nThe judge orders the doors barred. The ceiling cracks. A ship’s anchor punches through the witness box.',
    [
      'Drag the witness out',
      'witness',
      'You haul your double out of the splintered box before the anchor chain whips taut. Breathless in the dust, they pull back their collar to show a pale jagged seam over their ribs where the beacon tore the two of you apart. “We were supposed to take turns living,” they say, almost gently.',
    ],
    [
      'Question the victim',
      'prince',
      'He wrings salt water from his cuffs without losing his poise. “I drowned with my entire city,” he says. “Someone has been charging us rent ever since.” Before the bailiffs reach the bench he slips a cold silver bell into your pocket.',
    ],
  ],
  [
    2,
    6,
    'The knife in the choir',
    'The abbot draws a knife across his palm. Every chorister bleeds. So do you.\n\nHe holds up the Warden’s seal. “Your predecessor sold us a kingdom for one more day with someone they loved.”\n\nYour double steps out of the choir, takes the knife and drives it into your chest. You feel the point emerge from the abbot’s back.',
    [
      'Trust your double',
      'pact',
      'You catch your double’s wrist instead of pulling back and twist the blade together. The blood oath snaps like a parted cable. In the sudden quiet you hear two heartbeats in the chancel, yours and another beating half a step behind.',
    ],
    [
      'Take the seal',
      'authority',
      'You snatch the Warden’s seal from the abbot’s hand. Every chorister drops to their knees on the flagstones. You tell them to get up, then break off in horror as thirty throats stay locked and thirty pairs of eyes wait for the exact wording that will let them move.',
    ],
  ],
  [
    2,
    7,
    'A city on a fuse',
    'The governor has chained powder barges across Stormgate harbour. A burning arrow hangs in the sky, motionless. Runa is holding time still with both hands on the wheel of a ship that no longer exists.\n\n“You have until I sneeze,” she says. “And I am allergic to whatever is in that incense.”',
    [
      'Turn the wheel inland',
      'canal',
      'You heave the phantom wheel hard to starboard. Time snaps back with a roar as the chained barges veer inland and blow a clean canal right through the palace gardens. The governor lands in a rose bush, sputtering, while the sea pours happily towards the hills.',
    ],
    [
      'Shoot the chain',
      'chain',
      'You loose a shot into the tensioned iron link. Time unfreezes in a white flash as the tide carries the powder beyond the breakwater. Shattered iron rains onto the quay at your feet. For one stunned breath the blast lights up a second coastline hanging upside down in the clouds.',
    ],
  ],
  [
    3,
    8,
    'The drowned parliament',
    'You wake at the bottom of the sea with a mouthful of air. The drowned have been voting on whether to return it. You won by one.\n\nA woman in a fishmonger’s apron stands to speak. “We have kept your coast afloat for three centuries. My daughter turns seven today. She has turned seven a hundred and nine thousand times.”',
    [
      'Offer the coast a vote',
      'vote',
      'You call for the ballot to be opened on dry land as well. For the first time in three centuries the bells answer from both shores. The fishmonger closes her damp fingers round your wrist and asks you to remember her daughter. Her name is Liv.',
    ],
    [
      'Demand a prisoner exchange',
      'exchange',
      'The chamber doors swing wide against the current. Every missing sailor in Greyhaven files out in dripping wool. At the very back of the line walks a thin child in an oversized coat with a familiar fresh scrape across one knee, staring up at the person they grew into.',
    ],
  ],
  [
    3,
    9,
    'The price of a name',
    'The fishmonger turns over her ballot. On the back is a receipt for your first life. Your double has been buying you back from the king every forty years. The payment is due tonight.\n\nA bailiff in a diving suit seizes your double by the throat. Through his glass faceplate you can see a tiny replica of the town. Someone is pouring oil down its streets.',
    [
      'Smash the glass',
      'glass',
      'You drive your elbow through the faceplate. Seawater floods the brass helmet, washing the oil clean out of the miniature streets. The bailiff collapses into a sodden heap of unpaid bills. The heaviest parchment at the top bears the royal seal.',
    ],
    [
      'Sign your name',
      'debt',
      'You sign with a pen carved from bone. Every debt-mark in the drowned register lifts off the vellum in black ink and streams upwards towards the palace. Far above the water a king begins to scream.',
    ],
  ],
  [
    3,
    10,
    'Mutiny at the end of the world',
    'The fleet turns its cannons towards the lighthouse. Your double has raised your flag on the lead ship. From the balcony the judge signals an order to fire on the town instead.\n\nYour double mouths two words across the water. “Look down.”\n\nThe coastline is the sleeping body of a giant. Its eye opens beneath your boots.',
    [
      'Read the ledger aloud',
      'remember',
      'You shout the first name into the gale and the nearest deckhands take up the next. Voice by voice the fleet remembers who it used to be. Gun-ports slam shut down the line as two thousand iron shot drop harmlessly into the sea. Beneath your boots the cliff shudders as the giant begins to weep.',
    ],
    [
      'Board the flagship',
      'mutiny',
      'You catch a signal halyard, swing across the swell and burst through the admiral’s stern windows in a shower of glass and soapy bathwater. He surrenders with remarkable dignity, clutching a sponge over his medals.',
    ],
  ],
  [
    4,
    11,
    'The last forty seconds',
    'The king takes off his crown. A brass escapement ticks inside his open skull.\n\n“Forty seconds,” he says. “Every second buys you a year. That was the deal.”\n\nThe hand begins to move. Far above, a baby is born, grows old and dies between two flashes of the beacon. Your double wedges a shoulder beneath the minute hand.',
    [
      'Hold the mechanism together',
      'hold',
      'You lock your hands into the brass escapement as the teeth bite into your palms. Sparks hiss in the salt spray while your double kicks the crown down the stairwell. “Go,” they shout, braced against the minute hand. “I can buy you the length of a fight.” A fierce golden warmth steadies your guard.',
    ],
    [
      'Break the clock',
      'break',
      'You drive your heel into the mainspring until the brass snaps. Time tears loose across the chamber. Every age of the king rushes at you at once, from boy and sailor to tyrant and trembling old man. Only the oldest one looks terrified.',
    ],
  ],
  [
    4,
    12,
    'Who gets the morning?',
    'The king falls. The lighthouse opens like an iris. In the lens you see the living on one shore, the dead on the other and yourself standing between them.\n\nThe baker is still holding the loaf her husband brought home. She breaks it in half and offers a piece across the water.\n\nYour double looks at you. “Whatever you choose, I want to see the sunrise.”',
  ],
]
export const endings = [
  [
    'Keep the watch',
    'Forty borrowed years',
    'You lift the brass crown onto your brow and feel the clockwork settle into your pulse. Greyhaven gets forty years of quiet tides, mended roofs and ordinary mornings. On the last dawn a tall ship glides through the fog carrying warm bread. You walk down to the quay already knowing who is standing at the rail.',
  ],
  [
    'Extinguish the light',
    'The long night',
    'You pull the shutters over the lens and let the last flame die in your palms. The sea exhales, releasing three centuries of conscripted souls into the dark. Without the beacon the coast goes blind, yet for the rest of your life you row past the shoals with a single hand lamp and bring every lost hull safely through the rocks by ear.',
  ],
  [
    'Sail with the drowned',
    'The second shore',
    'You unlace your boots on the wet timber of the quay and step aboard with the tide. The lighthouse shrinks to a bright needle behind you until a second coastline rises out of the mist, lit by kitchen windows and hearth fires. On the far shore Liv turns eight beneath strings of paper lanterns. She hands you the knife to cut the first slice of cake.',
    'vote',
  ],
  [
    'Give your double a life',
    'Two birthdays',
    'You lay both palms on the lens and split the forty years straight down the middle, twenty for you and twenty for the shadow who kept buying your mornings. Your double rents the corner bakehouse before the week is out. Every winter two identical strangers arrive at the same harbour table, order the best wine in the house and argue fiercely over who gets to pay the bill.',
    'pact',
  ],
  [
    'Crown yourself',
    'An obedient sea',
    'You set the Warden’s seal against the glass and speak the coast to heel. The waves fold flat at the breakwater and every neighbour on the beach drops silently to one knee. You spend a long, windless lifetime scouring old grammars and dead oaths for the single plain sentence that will give them back their own weight and let them stand.',
    'authority',
  ],
  [
    'Flood the palace',
    'The republic of boats',
    'You open the sluices in the lens and let the new canal carry the marble throne room straight out past the harbour bar. By noon Stormgate has elected a harbourmaster from the back of a fish cart and drafted a charter on sailcloth. The former governor appeals twice, loses both votes and takes a quiet post pruning the palace roses where nobody has to salute him.',
    'canal',
  ],
  [
    'Send the fleet beyond time',
    'The wandering coast',
    'You turn the beacon skyward until its beam catches the masts and lifts the whole armada clear of the reef. The flagship sets sail with every unburied soul aboard, leaving the sea-floor quiet for the first time in living memory. On clear winter nights you look up from the headland and watch their masthead lanterns tacking peacefully between the stars.',
    'mutiny',
  ],
  [
    'Burn the contract',
    'No more Wardens',
    'You feed the king’s parchment into the touch-holes of the shore battery and strike the match yourself. Ash drifts over Greyhaven like warm snow as the Warden’s order collapses before breakfast, leaving nobody to sign a forty-year bargain ever again. Up in the attic your double pulls the quilt over their ears and sleeps straight through the entire revolution.',
    'break',
  ],
  [
    'Open both shores',
    'A table for everyone',
    'You speak every name you kept into the open lens until your voice cracks and the lighthouse answers like a bell. Deep below the headland the sleeping giant rolls onto its side as the sea drains gently back into its old bed. At sunrise the baker sets a mile of trestle tables across the dry channel. The first figure walking over from the far shore is Liv, carrying a second loaf still steaming from the oven.',
    'peace',
  ],
]
export function coast(s) {
  return (s.coast ??= {
    day: 0,
    slot: 0,
    furthest: Math.max(s.depth, ...Object.keys(s.visited || {}).map(Number)),
    choices: [],
    history: [],
    bonds: {},
    plots: [],
    pets: [],
    stock: [],
    decor: [],
    meals: 0,
    produce: 0,
    flowers: 2,
    pairs: [],
    events: [],
    partner: -1,
    ally: -1,
    ending: -1,
  })
}
export function unlocked(s) {
  const c = coast(s)
  return (
    !s.custom && !s.voyage &&
    s.hp > 0 &&
    c.choices.length < scenes.length &&
    scenes[c.choices.length][1] <= (s.end ? 12 : c.furthest)
  )
}
export function allowed(s, id) {
  const c = coast(s),
    req = endings[id][3]
  if (req === 'peace')
    return (
      (c.choices.includes('names') || c.choices.includes('remember')) &&
      c.choices.includes('vote') &&
      (s.rescues.length >= 2 ||
        c.choices.includes('pact') ||
        Object.values(c.bonds).some((b) => b.friend >= 8))
    )
  return !req || c.choices.includes(req)
}
export function choose(s, i) {
  const c = coast(s),
    scene = scenes[c.choices.length]
  if (!unlocked(s)) return
  const final = scene === scenes.at(-1)
  const option = final ? endings[i] : scene[4 + i]
  if (!option || (final && !allowed(s, i))) return
  const [title, flag, result] = option
  c.choices.push(flag)
  c.history.push({ day: c.day, title, text: result })
  if (final) {
    c.ending = i
    c.afterword = epilogue(s)
    if (c.child)
      c.afterword +=
        ' Kit draws the ending in the back of the ledger. In her version everyone has a sword and nobody goes hungry.'
    s.end = flag + '. ' + result
    return
  }
  if (flag === 'wharf') s.keys += 2
  if (flag === 'bride') s.gold += 30
  if (flag === 'mara') bond(s, 2).trust += 2
  if (flag === 'furnace') s.flasks += 2
  if (flag === 'crowd') s.rep[0] += 2
  if (flag === 'chain') s.ore += 5
  if (flag === 'hold') s.ward = 10
}
export function bond(s, id) {
  return (coast(s).bonds[id] ??= {
    friend: 0,
    trust: 0,
    attraction: 0,
    respect: 0,
    resent: 0,
    status: 'Neighbour',
    talk: -1,
    gift: -1,
    date: -1,
    quest: 0,
  })
}
export const routes = [
  [
    'Edda',
    'Net maker',
    'fish',
    'Hold that end. If you let go we’re both going in.',
    'My brother tied this knot. He always got it backwards. Now every net in the harbour has one.',
    'I cut the wrong rope the night he went under. I need somebody else to know.',
    'Take the skiff out with me? I’ve mended the leak. Mostly.',
    'You wake to a net strung between two apple trees and a note daring you to climb in.',
  ],
  [
    'Soren',
    'Blacksmith',
    'ore',
    'Mind the hot end. That advice cost me an eyebrow.',
    'I used to make shackles. I can still tell you which prisoner wore which pair.',
    'I’m melting them down for school bells. Stay until the first one rings?',
    'I put two handles on the bellows so I’d have an excuse to stand beside you.',
    'Soren has forged two spoons from the last shackle. They ring when you stir your tea.',
  ],
  [
    'Mara',
    'Apothecary',
    'herbs',
    'You went into a crypt for these? I wanted to dye my hair.',
    'The red marks in my accounts are people who can’t pay. Please don’t tell them I keep a list.',
    'My mother died because a healer wanted coin first. I like to think I’m ruining the profession.',
    'There are easier ways to spend an evening than crawling through a crypt. I’ve been suggesting one for weeks.',
    'There’s a purple handprint on your pillow. Mara is trying very hard to look asleep.',
  ],
  [
    'Isak',
    'Fisherman',
    'flowers',
    'I caught a boot today. Any idea what bait the other one likes?',
    'There’s a letter in the lining addressed to me. Nobody calls me by that name any more.',
    'I left a whole family behind when I ran from the levy. Would you come with me to their door?',
    'I’ve cancelled three perfectly good lies to be here tonight.',
    'He gets up before dawn to warm your side of the boat with a stone from the hearth.',
  ],
  [
    'Astrid',
    'Rune scholar',
    'ore',
    'Sorry. I thought you were the ladder. I should probably sleep.',
    'The oldest rune on this wall is a spelling mistake. It changes the meaning of the entire oath.',
    'I was the one who translated it for the court. They sentenced a man on my word.',
    'I’ve prepared a list of conversational topics. Number seven is whether I may kiss you.',
    'Astrid has annotated your shopping list with a ten-line love poem and two corrections.',
  ],
  [
    'Leif',
    'Former knight',
    'fish',
    'The sword stays outside. I made a promise to the cat.',
    'Someone keeps leaving medals on my doorstep. They belonged to my company.',
    'I ordered the retreat. I still count the steps between the bridge and the gate.',
    'There’s a dance I remember from before the war. Could we try it without the music?',
    'The cat sleeps on his shield. Your slippers are lined up precisely beside his.',
  ],
  [
    'Yrsa',
    'Hunting guide',
    'herbs',
    'First one up the ridge gets the last pear. Go.',
    'I marked a trail home from every pass. I’ve never needed one until now.',
    'My father stayed behind on the ice. I told him I’d come back in spring. It’s been nine years.',
    'I’d quite like to lose this race if it means you catch me.',
    'Yrsa brings you a pear with a bite out of it. Some traditions are sacred.',
  ],
  [
    'Viggo',
    'Archivist',
    'flowers',
    'I can find you any book in here. Returning it is your own moral struggle.',
    'This is the death certificate of a man who asked me for directions this morning.',
    'I forged it. He was sixteen and the army was at his door. I’d do it again.',
    'I reserved the reading room after hours. Strictly speaking we should bring a book.',
    'There’s a new entry in the catalogue under Home. It gives your address.',
  ],
  [
    'Runa',
    'Pilot',
    'fish',
    'If you’re going to be sick, pick the side with the wind behind you.',
    'My compass points to the last place I was happy. It’s been spinning since you came aboard.',
    'I sailed my crew straight onto the reef. The chart was wrong. I drew the chart.',
    'I know a cove where the stars look close enough to steal.',
    'Runa wakes you for the tide. Neither of you has a ship to catch.',
  ],
  [
    'Kasper',
    'Diplomat',
    'flowers',
    'I’ve been asked to flatter you. Shall we get it over with?',
    'My father has offered me three estates to stop asking about the prison ships.',
    'I took the estates. Tomorrow I’m giving the keys to the prisoners’ families.',
    'It took me all morning to arrange five minutes alone with you. Please waste them extravagantly.',
    'The breakfast invitation is sealed in wax. The postscript asks you to bring more butter.',
  ],
  [
    'Freya',
    'Mercenary captain',
    'ore',
    'You’re standing in my blind spot. Clever or lucky?',
    'The company voted to take a contract I can’t honour. They want us to burn the quarantine boats.',
    'I paid the crews to mutiny. Tomorrow I’ll have to face my own people.',
    'Let’s go dancing. If anyone salutes me I’m leaving.',
    'Freya has taught the recruits to salute you with their left hands just to make you laugh.',
  ],
  [
    'Njal',
    'Smuggler',
    'herbs',
    'If anyone asks, you bought a perfectly ordinary cabbage.',
    'The cabbages have false bottoms. That’s how we get medicine through the blockade.',
    'My sister signed the order to search the next boat. I need a plan that keeps her alive too.',
    'I stole us a sunset. We have to give the balcony back by eight.',
    'The cabbage on your doorstep contains a ring of house keys and one extremely confused snail.',
  ],
  [
    'Aurel',
    'Prince of the drowned',
    'flowers',
    'Before you ask, I’m thirty-two. I spent another three hundred and eleven years waiting for an appeal.',
    'I remember drowning. What I can’t remember is who was holding my hand. Would you read the last line of that ledger?',
    'It was you. Every forty years you find me and every forty years I let you forget. I’m so tired of introducing myself.',
    'I have a scandalous proposal. Let me take you somewhere dry. I’d like to know what your hair does in the sun.',
    'For the first time in three centuries he has slept through high tide. Your hand is still in his.',
  ],
]
const locals = [
  'Olav Keeper|Hilda Judge|Ada Chandler|Pia Brewer|Bo Cooper|Liva Baker|Finn Diver|Inga Weaver|Otto Mason|Tova Potter|Jens Ferryman',
  'Tor Monk|Bryn Shepherd|Mette Scribe|Karl Miner|Ida Herbalist|Asta Cook|Dag Watchman|Gerd Weaver|Ola Miller|Rune Porter|Vera Mason',
  'Jora Admiral|Erik Guard|Siv Sailmaker|Lars Barber|Oda Innkeeper|Hans Banker|Tyra Courier|Emil Tailor|Nora Singer|Roald Mason|Anja Cook',
]
export const people = routes.map((r, i) => ({
  name: r[0],
  job: r[1],
  gift: r[2],
  town: i === 12 ? 0 : Math.floor(i / 4),
}))
locals.forEach((row, town) =>
  row.split('|').forEach((entry, i) => {
    const [name, job] = entry.split(' ')
    people.push({
      name,
      job,
      town,
      gift: ['fish', 'ore', 'herbs', 'flowers'][i % 4],
    })
  }),
)
export const seasons = ['Spring', 'Summer', 'Autumn', 'Winter']
export const festivals = [
  'First Tide',
  'Flower Dance',
  'Warden’s Vigil',
  'Midsummer',
  'Boat Race',
  'Fire Night',
  'Harvest Moon',
  'Night of Lanterns',
  'Cider Fair',
  'Midwinter',
  'Star Watch',
  'Last Bell',
]
export const places = [
  'Quay',
  'Market',
  'Chapel',
  'Tavern',
  'Common',
  'Forge',
  'Orchard',
  'Cottages',
  'Pier',
]
export function calendar(s) {
  const c = coast(s),
    season = Math.floor(c.day / 28) % 4,
    d = c.day % 28
  return {
    season,
    day: d + 1,
    year: 1 + Math.floor(c.day / 112),
    weather: ['Clear', 'Windy', 'Foggy', season === 3 ? 'Snow' : 'Rain'][
      (s.world + c.day * 7 + Math.floor(c.day / 3)) % 4
    ],
    time: ['Morning', 'Afternoon', 'Evening', 'Night'][c.slot],
    festival: [6, 13, 25].includes(d)
      ? festivals[season * 3 + [6, 13, 25].indexOf(d)]
      : null,
  }
}
export function location(s, i) {
  const c = coast(s)
  if (i === 12) return 8
  if (c.slot === 3) return 7
  if (calendar(s).festival) return 4
  if (c.slot === 2) return i % 2 ? 3 : 4
  return (i * 5 + c.slot * 2 + (c.day % 3)) % 9
}
export function tick(s, n = 1) {
  const c = coast(s)
  c.slot += n
  while (c.slot >= 4) {
    c.slot -= 4
    c.day++
    if (c.stock.length) c.produce += c.stock.length
    if (c.pets.length) c.flowers++
    if (c.day % 7 === 0) c.flowers += 3
  }
}
export function social(s, i, action) {
  const c = coast(s),
    b = bond(s, i),
    p = people[i],
    r = routes[i]
  if (!p || !s.hp || (i === 12 && !c.secret)) return ''
  const birthday = c.day % 112 === (i * 17 + 4) % 112
  const say = (t) => {
    c.history.push({ day: c.day, title: p.name, text: t })
    if (c.history.length > 150) c.history.splice(0, c.history.length - 150)
    return t
  }
  if (action === 'talk' && b.talk !== c.day) {
    b.talk = c.day
    b.friend = Math.min(14, b.friend + 1)
    b.trust++
    const t = exchange(s, i)
    tick(s)
    return say(t)
  }
  if (action === 'gift' && b.gift !== c.day) {
    const bag = p.gift === 'flowers' ? c : s
    if (!bag[p.gift]) return 'You need ' + p.gift + '.'
    bag[p.gift]--
    b.gift = c.day
    b.friend = Math.min(14, b.friend + (birthday ? 3 : 1))
    b.respect++
    return say(
      birthday
        ? (birthdayReplies[i] ??
            'You remembered my birthday! Nobody on this quay has remembered it in years.')
        : (giftReplies[i] ??
            {
              fish: 'Fresh off the quay and still smelling of salt. You’ve saved me a trip down to the boats.',
              ore: 'Good heavy iron, clean through the grain. I’ll put this straight to work.',
              herbs: 'Still crisp at the stem. Half the street could use a kettle of these tonight.',
              flowers: 'Bright enough to push the harbour fog back a foot. Thank you for thinking of me.',
            }[p.gift]),
    )
  }
  if (
    (action === 'help' || action === 'completeTrail') &&
    b.quest < 3 &&
    b.friend >= 2 + b.quest * 3
  ) {
    const { cost, line } = favour(i, b.quest)
    if (action === 'help') {
      if (!s[cost]) return 'Bring one ' + cost + '.'
      s[cost]--
    }
    if (c.tracking === i) delete c.tracking
    delete b.clue
    b.quest++
    b.respect += 2
    b.trust++
    s.gold += 8
    if (line) return say(line)
    if (b.quest === 3)
      return say(
        p.name +
          ' presses ' +
          keepsake(s, i) +
          ' into your palm. “Keep this on you when you go back down. Wherever you’re fighting, I’ll strike harder beside you.”',
      )
    return say(voices[i][b.quest])
  }
  if (action === 'ally' && b.friend >= 5) {
    c.ally = c.ally === i ? -1 : i
    const lines = allyReplies[i]
    return say(
      c.ally === i
        ? (lines?.[0] ?? 'I’ll pack my boots and watch your back.')
        : (lines?.[1] ?? 'Keep your lantern high and come home safe.'),
    )
  }
  if (action === 'friends' && b.friend >= 4 && c.partner !== i) {
    b.status = 'Close friend'
    b.attraction = 0
    return say('Then friends it is. I’m glad we talked.')
  }
  if (!r) return ''
  if (
    (action === 'listen' || action === 'advise') &&
    b.friend >= 8 &&
    !b.confidence
  ) {
    b.confidence = action
    if (action === 'listen') b.trust += 3
    else b.respect += 3
    return say(confidences[i][action === 'listen' ? 2 : 4])
  }
  if (paired(c, i)) return ''
  if (
    action === 'flirt' &&
    c.partner >= 0 &&
    c.partner !== i &&
    b.friend >= 3 &&
    b.flirt !== c.day
  ) {
    b.flirt = c.day
    const partner = bond(s, c.partner)
    partner.resent++
    partner.trust = Math.max(0, partner.trust - 1)
    return say(
      'By supper the whole quay knows. ' +
        people[c.partner].name +
        ' has heard three versions and wants to hear yours.',
    )
  }
  if (
    action === 'flirt' &&
    b.friend >= 3 &&
    b.status !== 'Close friend' &&
    c.partner < 0 &&
    b.flirt !== c.day
  ) {
    b.flirt = c.day
    b.attraction++
    return say(b.attraction % 2 ? voices[i][4] : r[6])
  }
  if (
    action === 'date' &&
    b.friend >= 6 &&
    b.attraction >= 2 &&
    c.partner < 0
  ) {
    c.partner = i
    b.status = 'Dating'
    return say('Yes. I was hoping you’d ask. When can I take you out?')
  }
  if (c.partner !== i) return ''
  if (action === 'outing' && b.date !== c.day) {
    b.date = c.day
    b.friend = Math.min(14, b.friend + 2)
    b.attraction++
    tick(s, 2)
    if (!b.firstDate) {
      b.firstDate = true
      return say(
        [
          'Edda rows you out to a stranded lighthouse and bets you a kiss that she can climb it faster.',
          'Soren lets you stamp his maker’s mark beside yours on a little brass sun.',
          'Mara dyes your hair to match hers. The dog gets caught in the crossfire.',
          'You return the boot to the sea. Isak has filled it with tiny paper flowers.',
          'Astrid reaches item seven and loses her place. You spend an hour on the library steps.',
          'Leif counts under his breath until you step on his foot. Then he laughs and simply dances.',
          'Yrsa lets you win by a nose. Her prize is the long walk down with your hand in hers.',
          'Viggo brings a book. It takes you both until midnight to finish the first sentence.',
          'In Runa’s cove every stroke of the oars sends a galaxy spinning across the water.',
          'Kasper steals the governor’s carriage. You spend your five minutes racing it downhill.',
          'Freya trades boots with you halfway through the dance. Somehow you both improve.',
          'At eight the owner of the balcony arrives with three glasses and a very good bottle.',
          'Aurel parts the sea all the way to the horizon. You walk along the dry sand until sunrise. “So that’s what your hair does.”',
        ][i],
      )
    }
    return say(
      [
        'You share a blanket above the lights of the harbour.',
        'You dance until the fiddler asks you both to go home.',
        'Halfway through the picnic it rains. You eat the pie under a boat.',
      ][c.day % 3] +
        ' ' +
        r[6],
    )
  }
  if (action === 'kiss' && b.attraction >= 3)
    return say(
      '“Yes,” ' +
        p.name +
        ' says, stepping in to meet you halfway. For a little while the tide is the only sound.',
    )
  if (action === 'stay' && b.attraction >= 4) {
    tick(s, 4 - c.slot)
    return say(
      'The door closes. By morning the fire is out and the tea has gone cold. ' +
        r[7],
    )
  }
  if (action === 'move' && s.house && b.friend >= 10 && b.status === 'Dating') {
    b.status = 'Living together'
    return say(r[7])
  }
  if (
    action === 'propose' &&
    b.friend >= 12 &&
    b.status === 'Living together' &&
    !b.resent
  ) {
    b.status = 'Engaged'
    return say('I wanted to ask you first. Look in my left pocket.')
  }
  if (action === 'wed' && b.status === 'Engaged') {
    b.status = 'Married'
    c.wedding = c.day
    tick(s, 2)
    return say(
      'The harbour bells ring. ' +
        p.name +
        ' slips the ring onto your finger. “' +
        voices[i][5] +
        '”',
    )
  }
  if (action === 'adopt' && b.status === 'Married' && !c.child) {
    c.child = true
    return say(
      'Your application is approved. A little girl named Kit arrives with a wooden sword and very firm opinions about soup.',
    )
  }
  if (action === 'argue') {
    b.resent++
    b.trust = Math.max(0, b.trust - 1)
    return say(
      'You promised you’d tell me before you went back down there. I waited all night.',
    )
  }
  if (action === 'sorry' && b.resent) {
    b.resent--
    b.trust++
    return say('Thank you for coming back to talk. Sit with me?')
  }
  if (action === 'split') {
    c.partner = -1
    b.status = 'Separated'
    b.resent++
    b.attraction = 0
    delete c.wedding
    return say(
      'I’ll leave the key on the table. I hope you find what you need.',
    )
  }
  return ''
}

// A personal decision at eight hearts, open to friends and partners alike.
export const confidences = [
  [
    'A net hauls up a second brother. Both men know the knot.',
    'Cut the net',
    'The two men swim for shore together. Edda hands you the knife to keep.',
    'Ask who taught them',
    '“She did,” they say, pointing at Edda. She laughs until she cries.',
  ],
  [
    'The first school bell screams the names of prisoners.',
    'Ring it in court',
    'By the ninth name the magistrate has fled. Soren keeps ringing.',
    'Recast the bell',
    'Every family takes a small brass bird home. At noon they sing together.',
  ],
  [
    'The guild wants Mara’s debt book by dawn.',
    'Burn it together',
    'Mara feeds the last page to the stove. You make breakfast over the ashes.',
    'Publish the fees',
    'The waiting room empties. Everyone has gone to picket the guild.',
  ],
  [
    'Isak knocks. His mother answers with his old uniform folded over one arm.',
    'Stay beside him',
    'She measures you for a jumper while he tells her everything.',
    'Give them space',
    'At dusk a hand reaches through the doorway and hauls you inside for a second helping of stew.',
  ],
  [
    'The condemned man is alive inside a rune. Every correction costs a memory.',
    'Share the cost',
    'You both forget how to whistle. The prisoner teaches you on the walk home.',
    'Rewrite the verdict',
    'Astrid writes a pardon in the margin. A muddy boot steps off the page.',
  ],
  [
    'Leif’s old company waits on the bridge, still following his last order.',
    'Call the roll',
    'Every voice answers. Leif dismisses them one at a time.',
    'March back with them',
    'You cross at dawn. On the far bank the soldiers scatter into swallows.',
  ],
  [
    'Yrsa finds a tent beneath the glacier. A kettle is still boiling.',
    'Go inside',
    'Her father left nine cups laid out. She pours one for every lost spring.',
    'Follow the tracks',
    'At the ridge you find a message cut into the ice. “I knew you’d make it.”',
  ],
  [
    'A clerk has found Viggo’s forged register. Soldiers surround the library.',
    'Forge their orders',
    'The patrol marches off to arrest a particularly seditious oak tree.',
    'Hide the archive',
    'By morning every book in town contains a page of the register.',
  ],
  [
    'Runa’s crew is signalling from the reef. Her compass points at you.',
    'Take the wheel',
    'She climbs onto the rocks. One by one the lost sailors step aboard.',
    'Light the reef',
    'A thousand tiny fires trace the safe channel. Runa draws a new chart.',
  ],
  [
    'Kasper’s father brings an eviction order to the first house.',
    'Invite him inside',
    'His old nurse answers the door. He eats his soup in complete silence.',
    'Change the locks',
    'Kasper gives the youngest tenant a key bigger than her fist.',
  ],
  [
    'The company demands a duel. Freya’s challenger is her oldest friend.',
    'Stand as second',
    'You catch the wink in time to fetch the theatrical blood.',
    'Read the contract',
    'The captain who signed it died last year. The company votes to go fishing.',
  ],
  [
    'Njal’s sister cuts open the cabbage. A vial rolls across the deck.',
    'Tell her everything',
    'She pockets the vial. “You could have asked.” The blockade opens at midnight.',
    'Create a diversion',
    'You release thirty geese into customs. His sister stamps every crate twice.',
  ],
  [
    'Aurel places your old wedding ring on the rail. Seven dates are engraved inside. “Every time you came back, I let you choose again.”',
    'Keep the ring',
    'An eighth line appears, blank. “We can write whatever we want this time.”',
    'Return it to the sea',
    'Seven reflections walk away across the water. The man beside you stays. “Hello. I’m Aurel.”',
  ],
]
export function paired(c, i) {
  return c.pairs.some((pair) => pair.split(' and ').includes(people[i].name))
}
export function ringBell(s) {
  const c = coast(s)
  if (c.slot !== 3)
    return 'Scratched into the jetty: “Ring at night when the tide forgets its name.”'
  if (c.choices.length < 2)
    return 'A silver hand points towards the story of the uphill tide.'
  c.secret = true
  return routes[12][3]
}
const giftReplies = [
  'Fresh off the line and still cold. You’re spoiling me. Come on, there’s salt in the pan.',
  'Good grain in this iron. No slag, no hairline cracks. I know just what to turn it into.',
  'Look at the stems on these, still crisp. You’ve just saved half the street from my terrible tea.',
  'Pressed flat in your coat pocket and everything. Best catch I’ve had all week.',
  'Clean iron for the rubbing-plates! I was going to ask the smith, then I remembered I’d have to make small talk.',
  'The cat smelt it before you reached the gate. You’ve made a friend for life. The cat likes you too.',
  'Mountain-picked by the smell of it. Steep this in snowmelt and you could climb the pass twice.',
  'Perfect. I’ll press one into the tax register so the next clerk gets a pleasant surprise.',
  'Proper deep-water catch. Sit down and I’ll show you how we used to roast these on the forecastle.',
  'For my desk? How recklessly undiplomatic of you. I’ll put them right in front of the governor’s portrait.',
  'Solid weight. Half my company would trade their boots for iron this clean.',
  'Not a word to the harbour watch. This batch alone will keep three boats off the sick list.',
  'Real petals, still damp from the rain. You have no idea how long I’ve waited to smell something that didn’t grow on a hull.',
]
const birthdayReplies = [
  'You remembered my birthday and brought fresh fish? Careful, I’ll start thinking you’ve been listening to me.',
  'You remembered my birthday! That calls for a new bell and a much larger kettle.',
  'Nobody remembers my birthday except the tax collector. You’ve just jumped to the top of my favourite patients.',
  'You remembered! First birthday I’ve spent under my own name in years.',
  'You remembered my birthday? I didn’t even have it in the margin of my calendar.',
  'You remembered. Come inside. Even the cat has consented to share the hearth.',
  'You remembered my birthday! Race you to the orchard and I’ll let you have the good pear.',
  'A birthday gift! I’ll enter it in the catalogue under Miracles, Recent.',
  'You remembered the day! Put your coat down. We’re drinking the good rum before the tide turns.',
  'You remembered my birthday. I’m genuinely speechless, which as you know is a minor diplomatic crisis.',
  'You remembered? Don’t tell the recruits or they’ll try to bake me something hazardous.',
  'You remembered my birthday and brought stock! Best smuggler’s luck I’ve had all year.',
  'Three hundred and eleven years without a cake, yet you remembered. Come sit with me.',
]
const allyReplies = [
  [
    'Give me a second to grab my boat-hook. If anything drags you under, I’m hauling you straight back out.',
    'Keep your footing down there. I’ll leave the kettle on the hob.',
  ],
  [
    'Good. My hammer’s been getting restless behind the counter.',
    'Mind your edges. Bring the blade back if it chips.',
  ],
  [
    'Somebody has to keep you stitched together down there. Lead the way.',
    'Don’t bleed on anything expensive while I’m not looking.',
  ],
  [
    'Right behind you. I’ve pulled worse things than dungeon beasts out of a trawl.',
    'Fair tide down there. I’ll be on the quay when you surface.',
  ],
  [
    'Let me grab my chalk and a lantern. Half those vaults are just bad grammar waiting to trip you.',
    'Take notes if you see any strange inscriptions. Try not to die before you bring them back.',
  ],
  [
    'My shield’s already by the door. Tell the cat I’ll be back before supper.',
    'Watch the corners and hold your ground. Come home in one piece.',
  ],
  [
    'You take the torch and I’ll watch the ceiling. Let’s move.',
    'Leave a mark at every turn. I’ll come looking if you’re late.',
  ],
  [
    'I’ve brought an inkhorn, two pens and a very heavy ledger. Ready when you are.',
    'Don’t touch anything glowing unless you’re prepared to catalogue it afterwards.',
  ],
  [
    'Point the way. After three hundred miles of reefs, a few tunnels shouldn’t bother us.',
    'Keep a hand on the wall when the air turns cold. Come back dry.',
  ],
  [
    'I’ll pack my travelling cloak. Nothing ruins an ambush like a polite interruption.',
    'Do try to survive. I’ve already arranged tomorrow’s tea.',
  ],
  [
    'Finally, a contract I don’t have to argue with. Stay on my left.',
    'Keep your guard high and your purse closed. See you on the quay.',
  ],
  [
    'I know three shortcuts and at least four bad ideas. Let’s go.',
    'If you find anything interesting, don’t declare it at the gate.',
  ],
  [
    'I’ve waited three centuries for a walk with you. A few monsters won’t put me off.',
    'Come back before the tide turns. I’ll be waiting by the pilings.',
  ],
]
const friendEpilogues = [
  'Edda strings a spare hammock between the apple trees behind your cottage. Every Sunday you mend nets together and argue about the weather.',
  'Soren hangs a small brass bell beside your front door, cast from the last pair of prison shackles. Whenever he stops by for tea, the whole street hears it ring.',
  'Mara commandeers your kitchen table twice a week to bottle fever-tonics. She still leaves a purple smudge on the salt jar so you know she dropped by.',
  'Isak leaves a fresh mackerel on your doorstep before sunrise, wrapped in waxed paper with a note about whatever strange boot the tide brought in.',
  'Astrid borrows half your bookshelves and returns every volume with crisp margin notes and a fresh pot of ink.',
  'Leif’s cat has claimed the warmest flagstone beside your hearth. Leif arrives every Friday with warm bread and never counts the steps across the bridge any more.',
  'Yrsa leaves two pears on your porch rail before every mountain trek. One always has a single bite taken out of it so you know she’s coming back.',
  'Viggo has filed a spare key to the reading room under your name in the catalogue. You still haven’t returned the first book you borrowed.',
  'Runa teaches half the harbour children to read her new charts from your garden bench, her compass lying steady at last.',
  'Kasper sends round a wax-sealed breakfast invitation every week. The postscript always reminds you to bring the good butter.',
  'Freya’s company still salutes you with their left hands whenever you pass the wharf. She always saves you the seat furthest from the door.',
  'Every Thursday Njal leaves a suspiciously heavy cabbage on your doorstep, stuffed with fresh herbs, local gossip and the occasional bewildered snail.',
  'Aurel keeps a cracked teapot of thriving rosemary on your windowsill. Whenever the tide turns, the two of you trade stories from opposite ends of three centuries.',
]
export function epilogue(s) {
  const c = coast(s)
  if (c.partner === 12) {
    if (c.ending === 8)
      return 'Aurel steps onto dry land. You count his pulse together. At forty he starts laughing. At eighty you both forget to count.'
    if (c.ending === 2)
      return 'On the second shore Aurel introduces you to his mother. She has had three centuries to prepare her questions.'
    return 'Every night at the pier you ring once. Aurel answers twice. Tonight a third note follows and a wet hand takes yours.'
  }
  if (c.partner >= 0) return routes[c.partner][7]
  const closest =
    c.ally >= 0 && c.ally < friendEpilogues.length
      ? c.ally
      : Object.entries(c.bonds)
          .filter(
            ([id, b]) =>
              Number(id) < friendEpilogues.length &&
              b.friend >= 5 &&
              b.status !== 'Separated',
          )
          .sort((a, b) => b[1].friend - a[1].friend || b[1].trust - a[1].trust)
          .map(([id]) => Number(id))[0]
  if (closest != null) return friendEpilogues[closest]
  if (s.rescues.length >= 3)
    return 'The door to your cottage stays open to old friends. Every evening Edda, Tor and Runa leave a fresh lantern burning along the coast in your honour.'
  return 'The door to your cottage stays open to old friends with a spare mug always waiting beside the kettle.'
}

// Each household has a problem, a discovery and a resolution.
const commissions = [
  [
    'The wick in my lantern grows roots.',
    'They spell a name in the soil.',
    'My wife’s roses are growing on the lighthouse roof.',
  ],
  [
    'A jury of ghosts is camped in my hall.',
    'They want their travelling expenses.',
    'They acquitted the ferryman and hired him to take them home.',
  ],
  [
    'Every candle I sell burns down to a tooth.',
    'The teeth fit the jaw of the harbour statue.',
    'You should see the old girl smile now.',
  ],
  [
    'There’s a storm brewing in the cider barrel.',
    'Lightning struck the bung.',
    'We’ve bottled the weather. Open it outdoors.',
  ],
  [
    'One of my barrels knocks back.',
    'There’s a stowaway inside with a warrant for my arrest.',
    'He serves the previous king. We hired him to check the hoops.',
  ],
  [
    'My bread rises a foot above the bench.',
    'The loaves drift towards the old prison.',
    'We feed the prisoners through the skylight now.',
  ],
  [
    'My diving suit came ashore without me in it.',
    'It brought me a pearl with my face inside.',
    'I smashed it. I can finally see my reflection again.',
  ],
  [
    'The shroud keeps unpicking itself.',
    'The threads lead to the infirmary.',
    'We found a pulse. I’m making a blanket instead.',
  ],
  [
    'The well is getting a step deeper every morning.',
    'Somebody is building a staircase from below.',
    'We met halfway. They’ve invited us down for tea.',
  ],
  [
    'All my jugs pour salt water.',
    'A little fleet is trapped in the kiln.',
    'We launched them in the washbasin. The captain saluted.',
  ],
  [
    'A passenger always pays me with the same coin.',
    'Tomorrow’s date is on the back.',
    'We skipped a crossing. He got to go home this time.',
  ],
  [
    'The abbey bell rings whenever I lie.',
    'I told the prior I liked his sermon. The tower cracked.',
    'I have been excused from sermons indefinitely.',
  ],
  [
    'A lamb is casting a wolf’s shadow.',
    'The shadow fights off the real wolves.',
    'Last night it slept beside the fire.',
  ],
  [
    'The ink crawls off the page at dawn.',
    'The words have gathered under a floorboard.',
    'We found the missing half of a treaty there.',
  ],
  [
    'My pick struck a hollow seam. It laughed.',
    'There’s a giant ear behind the rock.',
    'The miners have agreed to stop blasting on Sundays.',
  ],
  [
    'I planted sage and grew a field of little hands.',
    'They keep pointing west.',
    'We found the lost patrol alive beneath a snowdrift.',
  ],
  [
    'There’s an extra bowl at supper every night.',
    'The boy who eats it can’t remember his name.',
    'He knew the recipe. My sister’s boy has come home.',
  ],
  [
    'My replacement never takes off his helmet.',
    'There’s a nest of owls inside.',
    'Excellent night vision. I’ve given them the late shift.',
  ],
  [
    'A map is growing in my tapestry.',
    'The red thread stops at the pass.',
    'The missing caravan followed it home.',
  ],
  [
    'The mill turns backwards in still air.',
    'Flour goes in and seed comes out.',
    'The valley has enough grain to sow again.',
  ],
  [
    'A trunk on the platform weighs less than air.',
    'Its owner is clinging to the rafters.',
    'We got her down. She’s taking the stairs.',
  ],
  [
    'The new arch casts a shadow of a door.',
    'It only opens at dusk.',
    'My neighbours can visit the valley in one step.',
  ],
  [
    'A flagship has anchored in the clouds.',
    'They’ve lowered a rope for the wounded.',
    'The last sailor down was my first captain.',
  ],
  [
    'Someone is moving the city wall each night.',
    'The barracks are outside it now.',
    'We opened a gate. The wall stopped running.',
  ],
  [
    'A sail I stitched fills with wind indoors.',
    'It pulls towards the quarantine boats.',
    'We rigged it to a raft and took them medicine.',
  ],
  [
    'The mirrors show everyone as children.',
    'An old sailor recognised a missing sister.',
    'They’re sitting in my chairs, comparing scars.',
  ],
  [
    'Room six has checked itself out.',
    'The door is two streets away.',
    'It came back with a honeymoon suite.',
  ],
  [
    'Someone is withdrawing years from the vault.',
    'The governor has become a toddler.',
    'His nurse has agreed to run the treasury.',
  ],
  [
    'This letter is addressed to the sea.',
    'The tide sent a reply.',
    'Peace talks begin on the beach tomorrow.',
  ],
  [
    'The governor’s coat is full of hidden pockets.',
    'One holds the keys to the gaol.',
    'I sewed them into the laundry for the prisoners.',
  ],
  [
    'My echo keeps singing after I stop.',
    'It knows a verse my mother never finished.',
    'We sang it together. The whole street joined in.',
  ],
  [
    'The palace steps have turned to sand.',
    'A child has built a better palace beside it.',
    'The council has asked her for plans.',
  ],
  [
    'The soup tastes of wherever you grew up.',
    'The refugees are drawing maps on the napkins.',
    'Three families found each other over lunch.',
  ],
]
export function favour(i, stage) {
  const cost = ['herbs', 'ore', 'fish'][(stage + i) % 3]
  return {
    cost,
    request: ['Brew a remedy', 'Repair the tools', 'Feed the volunteers'][
      ['herbs', 'ore', 'fish'].indexOf(cost)
    ],
    line: commissions[i - 13]?.[stage],
  }
}
export const celebrations = [
  'A wave delivers a chest of letters to the Common. You spend the morning finding their owners.',
  'The dancers trade flower crowns. Yours has a very determined bee in it.',
  'One lamp for every missing crew. Across the water the same number lights up in reply.',
  'The sun refuses to set until the last couple has finished dancing.',
  'You win the race backwards after a seal takes exception to the rudder.',
  'The children burn a straw king. His crown takes flight and lands in the mayor’s soup.',
  'Everyone brings one ingredient. By midnight the pot needs a ladder.',
  'You set a lantern afloat. It returns carrying a little paper boat.',
  'The judges give first prize to a barrel that rolled here all by itself.',
  'Someone has knitted scarves for every statue on the quay. Even the gargoyles.',
  'A star falls into the orchard. All winter the apples glow under the snow.',
  'At the last stroke everyone swaps places. For one breath you see the coast through a stranger’s eyes.',
]

export function echo(s) {
  const c = coast(s),
    has = (f) => c.choices.includes(f)
  switch (c.choices.length) {
    case 1:
      return has('crowd')
        ? 'The children you saved have drawn the same picture on every wall. Two suns. One rope.'
        : has('tooth')
          ? 'On the chart inside the brass tooth, a red line is creeping uphill.'
          : 'You remember the name your double whispered. It was Edda’s.'
    case 2:
      return has('wharf')
        ? 'The families on the ridge see the smoke first.'
        : 'The last signature in the ledger belongs to the harbourmaster.'
    case 3:
      return has('mara')
        ? 'Mara wraps your burnt hands in strips of the ruined apron.'
        : 'You follow the little door from the model down beneath the chapel.'
    case 4:
      return has('names')
        ? 'Your fingers are still raw from copying the register. Every smudge of ink on your knuckles feels faintly warm, as though the names are refusing to go cold.'
        : 'Behind you the abbey bell rings out of turn. Twelve grandmothers have already taken over the kitchens and put the novice monks to work peeling turnips.'
    case 5:
      return c.partner === 12
        ? 'Aurel sees you in the gallery. He quietly turns his ring inwards before the judge can see.'
        : has('seal')
          ? 'The seal on the judge’s desk bears the same broken bell as the letter.'
          : 'The bride is in the gallery. She has brought the groom’s other purse.'
    case 6:
      return has('prince')
        ? 'The silver bell in your pocket starts ringing in time with your heart.'
        : 'Your double unbuttons their coat. The scar is opening again.'
    case 7:
      return has('authority')
        ? 'The choir follows you down to the harbour. You never told them to stop.'
        : 'For once the voice inside your head is entirely your own.'
    case 8:
      return has('canal')
        ? 'You fall through the flooded palace floor and land in a seat marked Opposition.'
        : 'The second coastline turns beneath you. The sky becomes the sea.'
    case 9:
      return has('vote')
        ? 'Liv stands on a chair to count the votes.'
        : 'Your younger self clings to your sleeve. “Don’t let them take us again.”'
    case 10:
      return has('debt')
        ? 'A royal warrant for your arrest reaches the fleet three minutes before you do.'
        : 'The royal seal fits the lock on the gun deck. Somebody has been expecting you.'
    case 11:
      return has('mutiny')
        ? 'The admiral lends you a sword and asks for his towel back.'
        : 'The sailors carry you across the water on a bridge of crossed oars.'
    case 12:
      return c.partner === 12
        ? 'Aurel presses your hand against his chest. “Whatever happens, I want you to know I remembered every single morning.”'
        : c.partner >= 0
          ? people[c.partner].name +
            ' is waiting on the quay, holding a lamp high enough for you to find your way home.'
          : c.ally >= 0
            ? people[c.ally].name +
              ' waits on the breakwater below, holding a storm lamp steady against the gale so you can find your way back down.'
            : has('break')
              ? 'The broken clock strikes thirteen.'
              : 'Your double lets go of the minute hand.'
    default:
      return ''
  }
}

// The same route can be played through as a lifelong friendship. Only the
// final two lines in each row belong to the courtship and wedding.
const voices = [
  [
    'I hang a little bell on the deep nets. Sometimes it rings before they touch the water.',
    'My brother’s a terrible swimmer. Most fishermen are. Who wants to spend a day off at work?',
    'There’s a chair for you by the stove. Move the twine. Mind the hooks. Actually, give it here.',
    'We pulled a whole apple tree up today. The fruit was dry inside.',
    'You can tell a lot about someone by the way they untangle a net. You swore exactly twice.',
    'Every knot here has two ends. When the weather turns, I’ll hold mine.',
  ],
  [
    'The smallest hammer’s my favourite. You’d be surprised what you can mend with it.',
    'The judge calls it honest work. He never had to hear the lock click.',
    'I’ve taken an apprentice. She’s eight and already charging me rent for the stool.',
    'Hear that? The bell from High Tor. I know my own work.',
    'You could stay while this cools. Might take all evening if I keep putting it back.',
    'I made the rings a little loose. We’ve got years to grow into them.',
  ],
  [
    'The blue bottles are for sleeping. The green ones are for getting through committee meetings.',
    'When someone pays in eggs I put it down as a consultation with a hen.',
    'Sit still. I’m checking your stitches. I can do that and listen at the same time.',
    'The clinic has windows now. I had forgotten what colour the sea was.',
    'Your pulse just jumped. I ought to check whether that happens every time I touch you.',
    'For once in my life I’m going to let the bell ring and stay right here.',
  ],
  [
    'Somewhere there’s a one-legged man having a very bad morning.',
    'I miss the sound of four people trying to use one staircase.',
    'I wrote them a letter. At the moment it says Hello. That took most of the morning.',
    'We’re going out before dawn if you fancy it. Bring gloves and an unreasonable amount of bread.',
    'I’d take you fishing, but that would involve keeping quiet about how good you look.',
    'This is the name I was born with. I’d like you to hear it from me first.',
  ],
  [
    'I’ve slept. It went very well. I can see one of everything again.',
    'The court pays by the word. I often wonder how many people a shorter sentence would have saved.',
    'I’ve started teaching the alphabet down at the gaol. The first word they wanted was appeal.',
    'I found your initials in a wall older than this town. You’ve always had appalling handwriting.',
    'I tried to look up what that look meant. Could you do it again?',
    'I checked the wording myself. There is room in it for both of us to change.',
  ],
  [
    'She’s a very small cat with very clear views on disarmament.',
    'You know what I miss? The first hour on watch. Nobody needs a decision from you yet.',
    'A boy asked to borrow my shield to go sledging. That’s the best use it’s ever had.',
    'I made it all the way across the bridge yesterday. I forgot to count.',
    'I was going to offer you my arm. Apparently I’ve offered you the cat instead.',
    'I’ve spent my life standing half a pace behind somebody. Come stand beside me.',
  ],
  [
    'Never trust a path without bird droppings. The birds know where the ice gives way.',
    'I pack two cups every time. I tell people one is for the dog. I haven’t got a dog.',
    'We could go up to the pass together. I might manage it with company.',
    'I taught the children how to find north. Now they’re demanding to see what’s there.',
    'You’ve got snow on your mouth. No, wait. Let me.',
    'If we get lost, we’ll make a fire and wait for daylight. I’m done walking on alone.',
  ],
  [
    'I’ve got a shelf for books people swear they’ve brought back. It’s a very empty shelf.',
    'The army sent me a form asking whether a dead man could read. I wrote back to ask why.',
    'I started a second register. It lists everyone the city would prefer to forget.',
    'There are biscuits in the geography drawer. The mice are still working through history.',
    'We close in ten minutes. I have the keys. Do you see the possibilities?',
    'I’ve left the rest of the page blank. We can take turns.',
  ],
  [
    'The compass was my mother’s. In her hands it pointed straight at the pub.',
    'If you see a reef drawn in red, someone paid for that mark with a ship.',
    'For years I went out on the anniversary. This year I think I’ll stay ashore.',
    'I saw a ship come in under a child’s bedsheet. Best bit of sailing all season.',
    'You should have a word with my compass. It’s embarrassing us both.',
    'I promise to wake you for the good sunsets, even when I’m cross with you.',
  ],
  [
    'A good diplomat can insult three countries with the seating plan alone.',
    'I learnt to forge my father’s signature before I learnt my own.',
    'The families are drawing lots for the rooms. My old bedroom’s going to be a nursery.',
    'I turned down a seat on the council. They looked so relieved I’m considering running again.',
    'I rehearsed a devastating remark for this occasion. You smiled. It’s gone.',
    'No witnesses required, no land exchanged. Just this. Just us.',
  ],
  [
    'Lucky, then. I’ll move the axe.',
    'They elected me because I said I’d always tell them the price. They meant in gold.',
    'I’ve sent the new recruits home for the week. Let them remember what they signed up to protect.',
    'We’ve taken a job guarding a wedding cake. Half the company volunteered.',
    'Do that again and I’ll have to admit I was looking.',
    'I asked them to leave their swords at home. Listen. You can hear them singing.',
  ],
  [
    'The trick with customs is to look like you really, really want to tell them about cabbages.',
    'My sister taught me every trick I know. Unfortunately she kept a few for herself.',
    'We brought a piano through last night. There’s a woman in quarantine who used to play.',
    'Someone’s started smuggling vegetables in my medicine crates. I feel positively respectable.',
    'If you’d like to search me, I can arrange the paperwork.',
    'I’ve declared everything I’m carrying. Two rings, a clean shirt and a terrible case of nerves.',
  ],
  [
    'I’ve been practising ordering coffee. Do people still have coffee? Please say yes.',
    'There’s a scar across my palm that never healed. I used to think it was a map.',
    'You always ask if I waited. Sometimes I went dancing. Once I spent eleven years learning the oboe. I was awful.',
    'I’ve decided I like the grey in your hair. Last time you didn’t live long enough to get any.',
    'I know exactly how you take your tea. I’d like the chance to be wrong about it.',
    'I will never ask you to be the person I remember. I want to meet the person you become.',
  ],
]
export function exchange(s, i) {
  const c = coast(s),
    b = bond(s, i),
    r = routes[i],
    v = voices[i]
  if (!r) return commissions[i - 13][Math.min(2, b.quest)]
  const n = b.conversations || 0
  b.conversations = n + 1
  if (n < 7) return [r[3], v[0], r[4], v[1], r[5], v[2], v[3]][n]
  if (b.resent)
    return 'I’m still thinking about that promise. Will you sit down for a minute?'
  if (c.partner === i && b.status === 'Married' && n % 3 === 0) return r[7]
  const reactions = [
    'I saw the other Warden at the market. I almost called out your name. How do you want me to tell the difference?',
    'Do you still remember your first morning here? Write it down while you can. I’ll keep it for you.',
    'They asked me to testify. I told them I’d seen you do a great many stupid things, yet murder wasn’t one of them.',
    'There’s somebody on the other shore I’d give a lot to see again. I’m afraid of what I’d agree to if they asked.',
    'I packed food for two. If you see your other self up there, tell them there’s a place down here for them too.',
  ]
  if (c.ending < 0 && n % 2) return reactions[scenes[c.choices.length][0]]
  return v[(n + c.day) % 4]
}
export function keepsake(s, i) {
  const b = bond(s, i)
  if (b.quest !== 3 || i >= 13) return ''
  return [
    'a knot that never slips',
    'a tiny brass bell',
    'a vial of violet dye',
    'a folded paper flower',
    'a rune for safe passage',
    'a tin cat',
    'a carved pear',
    'a library key',
    'a compass rose',
    'a red wax seal',
    'a silver buckle',
    'a smuggled pearl',
    'a sprig of rosemary',
  ][i]
}

export const recipes = [
  ['Root stew', 2, 0, 0, '15 health'],
  ['Mint cordial', 1, 1, 0, '8 mana'],
  ['Fisher’s pie', 2, 0, 1, '25 health and 6 mana'],
  ['Herb poultice', 1, 2, 0, 'a healing flask'],
]
export function cook(s, i, max) {
  const c = coast(s),
    recipe = recipes[i]
  if (!recipe) return false
  const [, produce, herbs, fish] = recipe
  if (c.produce < produce || s.herbs < herbs || s.fish < fish) return false
  c.produce -= produce
  s.herbs -= herbs
  s.fish -= fish
  if (i === 0) c.meals++
  if (i === 1 || i === 2) s.mp = Math.min(max.MP, s.mp + (i === 1 ? 8 : 6))
  if (i === 2) s.hp = Math.min(max.HP, s.hp + 25)
  if (i === 3) s.flasks++
  return true
}
export function family(s) {
  const c = coast(s)
  if (!c.child || c.familyDay === c.day) return ''
  c.familyDay = c.day
  const stories = [
    'Kit has drawn a map of the cottage. There’s a dragon in the pantry and an excellent likeness of you asleep in a chair. You spend the afternoon hunting the dragon. It turns out to be a beetle.',
    'Kit wants to know whether the moon follows everybody or just her. You walk to opposite ends of the beach to find out. She reports that there must be two moons.',
    'You teach Kit to tie a bowline. By supper she’s tied the kitchen door shut and charged you a biscuit to open it.',
    'The schoolmaster has sent a note. Kit has given your occupation as “goes downstairs”. You sign it without amendment.',
    'Kit asks what happens if the sea gives her another family. You make room at the table together and leave the chairs there.',
    'Kit insists on reading you a story. It takes an hour for the knight to get dressed. By the time he gets to the dragon you’re both asleep.',
  ]
  const line = stories[(c.familyVisits || 0) % stories.length]
  c.familyVisits = (c.familyVisits || 0) + 1
  c.history.push({ day: c.day, title: 'Kit', text: line })
  if (c.history.length > 150) c.history.splice(0, c.history.length - 150)
  tick(s)
  return line
}
export const outings = [
  [
    'Pack a picnic',
    'Your companion takes one look at the carefully wrapped sandwiches and produces an identical parcel. You trade lunches and spend the afternoon naming clouds after people you know.',
  ],
  [
    'Stay by the fire',
    'One log left. You compete to tell the longest story before it burns out. At midnight somebody quietly fetches another log.',
  ],
  [
    'Walk under the pier',
    'You find two sets of footprints coming in from the water. They fit perfectly. You walk back in them hand in hand until the tide takes them.',
  ],
  [
    'Dance on the quay',
    'The fiddler plays for you alone. Half the street joins in before the second verse, so you slip away to finish the dance on a moored boat.',
  ],
]
export function outing(s, i) {
  const c = coast(s)
  if (c.partner < 0 || !outings[i] || (i === 1 && !s.house)) return ''
  const b = bond(s, c.partner)
  if (b.date === c.day) return ''
  b.date = c.day
  b.friend = Math.min(14, b.friend + 2)
  b.attraction++
  b.trust++
  const text = outings[i][1] + ' ' + voices[c.partner][4]
  c.history.push({ day: c.day, title: people[c.partner].name, text })
  if (c.history.length > 150) c.history.splice(0, c.history.length - 150)
  tick(s, 2)
  return text
}
