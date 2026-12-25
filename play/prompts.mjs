// A separate modal keeps the underlying save, story or editor panel intact.
function promptBox(label) {
  const box = document.createElement('dialog')
  box.className = 'pad-prompt'
  box.setAttribute('aria-label', label)
  const title = document.createElement('h2')
  title.textContent = label
  box.append(title)
  document.body.append(box)
  box.addEventListener('close', () => box.remove(), { once: true })
  return box
}

function button(parent, label, action) {
  const el = document.createElement('button')
  el.type = 'button'
  el.textContent = label
  el.onclick = action
  parent.append(el)
  return el
}

export function ask(message) {
  const box = promptBox('Confirm decision')
  const question = document.createElement('p')
  question.textContent = message
  box.append(question)
  return new Promise((resolve) => {
    function finish(accepted) {
      box.close()
      resolve(accepted)
    }
    button(box, 'Cancel', () => finish(false)).autofocus = true
    button(box, 'Confirm', () => finish(true))
    box.onclose = () => resolve(false)
    box.showModal()
  })
}

let copied = ''
export function rememberCode(value) {
  copied = value
}

export const rows = [
  '1234567890',
  'qwertyuiop',
  "asdfghjkl'",
  'zxcvbnm.,?',
  '-_=!#@*>^:',
]

export function typeText(field) {
  const box = promptBox(
    field.getAttribute('aria-label') || field.placeholder || 'Warden name',
  )
  box.id = 'padKeys'
  const preview = document.createElement('output')
  preview.setAttribute('aria-live', 'polite')
  const grid = document.createElement('div')
  grid.className = 'key-grid'
  const actions = document.createElement('div')
  actions.className = 'key-actions'
  box.append(preview, grid, actions)
  let value = field.value
  function update(next) {
    if (field.maxLength >= 0 && next.length > field.maxLength) return
    value = next
    preview.textContent = value || '…'
    preview.scrollTop = preview.scrollHeight
  }
  update(value)
  for (const letter of rows.join('')) {
    const key = button(grid, letter, () => update(value + key.textContent))
    key.dataset.letter = letter
  }
  function action(id, label, fn) {
    button(actions, label, fn).dataset.key = id
  }
  let upper = false
  action('shift', 'Shift', () => {
    upper = !upper
    for (const key of grid.children)
      key.textContent = upper
        ? key.dataset.letter.toUpperCase()
        : key.dataset.letter
    actions.firstChild.setAttribute('aria-pressed', String(upper))
  })
  action('space', 'Space', () => update(value + ' '))
  action('erase', 'Erase', () =>
    update(Array.from(value).slice(0, -1).join('')),
  )
  action('clear', 'Clear', () => update(''))
  if (copied && ['layout', 'restoreCode'].includes(field.id))
    action('paste', 'Paste code', () => update(copied))
  action('cancel', 'Cancel', () => box.close())
  action('done', 'Done', () => {
    field.value = value
    field.dispatchEvent(new Event('input', { bubbles: true }))
    field.dispatchEvent(new Event('change', { bubbles: true }))
    box.close()
  })
  grid.querySelector('[data-letter="q"]').autofocus = true
  box.showModal()
}
