const menu = document.querySelector('#menu')
const opener = document.querySelector('.menu-toggle')

function setMenu(open) {
  menu.classList.toggle('revealed', open)
  opener.setAttribute('aria-expanded', String(open))
  opener.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单')
}

opener.addEventListener('click', () => {
  const opening = !menu.classList.contains('revealed')
  setMenu(opening)
  if (opening) menu.querySelector('a').focus()
})
document.addEventListener('click', event => {
  if (!opener.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('revealed')) {
    setMenu(false)
    opener.focus()
  }
})
document.querySelector('.masthead').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false)
})

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
}

const contact = document.querySelector('#contact-dialog')
const account = document.querySelector('#wechat').textContent
const statusText = contact.querySelector('[role="status"]')
contact.querySelector('.account').textContent = account
for (const trigger of document.querySelectorAll('[data-contact]')) {
  trigger.addEventListener('click', event => {
    if (!contact.showModal) return
    event.preventDefault()
    const product = trigger.dataset.contact
    contact.className = ({ 畅玩助手: 'changwan', 时间助手: 'shijian' })[product] || ''
    contact.querySelector('h2').textContent = product ? product + ' · 微信咨询' : '微信联系渔夫'
    contact.querySelector('.instruction').textContent = product
      ? '添加下方微信，备注「' + product + '」，咨询激活和使用问题。'
      : '添加下方微信，请说明你使用的游戏和版本。'
    statusText.textContent = ''
    contact.showModal()
  })
}

contact.querySelector('.copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(account)
    statusText.textContent = '已复制，请到微信添加好友'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(contact.querySelector('.account'))
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    statusText.textContent = '请手动复制上方微信号'
  }
})

// 窄屏将截图放在当前展开的说明下面，避免用户来回滚动找图。
const gallery = document.querySelector('.gallery')
const panels = gallery.querySelectorAll('details')
const figure = gallery.querySelector('figure')
const thumbnail = figure.querySelector('img')
const viewer = document.querySelector('#viewer')
const narrow = matchMedia('(max-width: 740px)')

function displayPanel(panel) {
  const { screen, caption } = panel.dataset
  const label = (screen.startsWith('cw-') ? '畅玩助手' : '时间助手') + ' · ' + caption
  thumbnail.src = 'assets/mhxy/' + screen + '.webp'
  thumbnail.alt = label
  figure.querySelector('figcaption').textContent = label
  const parent = narrow.matches ? panel : gallery
  if (figure.parentElement !== parent) parent.append(figure)
}

for (const panel of panels) {
  panel.querySelector('summary').addEventListener('click', event => {
    if (!narrow.matches && panel.open) event.preventDefault()
  })
  panel.addEventListener('toggle', () => {
    if (!panel.open) return
    for (const other of panels) {
      if (other !== panel) other.open = false
    }
    displayPanel(panel)
  })
}
narrow.addEventListener('change', () => {
  const current = gallery.querySelector('details[open]') || panels[0]
  current.open = true
  displayPanel(current)
})
figure.querySelector('button').addEventListener('click', () => {
  if (!viewer.showModal) {
    location.href = thumbnail.src
    return
  }
  viewer.querySelector('img').src = thumbnail.src
  viewer.querySelector('img').alt = thumbnail.alt
  viewer.querySelector('p').textContent = thumbnail.alt
  viewer.showModal()
})
displayPanel(panels[0])
document.body.classList.add('enhanced')

// 直接链接由 Pages 发布时写入。长时间未关闭的页面在点击时读取当前清单。
const downloads = document.querySelectorAll('[data-download]')
for (const link of downloads) {
  link.addEventListener('click', async event => {
    if (location.protocol === 'file:' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (link.hasAttribute('aria-busy')) return
    link.setAttribute('aria-busy', 'true')
    const product = link.dataset.download
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3000)
    try {
      const response = await fetch('downloads.json?t=' + Date.now(), { cache: 'no-store', signal: controller.signal })
      if (!response.ok) throw new Error('下载清单暂不可用')
      const url = (await response.json())[product]
      const prefix = 'https://github.com/yufuyh/yufuyh/releases/download/' + product + '/' + product.toUpperCase()
      if (typeof url === 'string' && url.startsWith(prefix) && /^-v\d+\.\d+\.\d+\.zip$/.test(url.slice(prefix.length))) {
        link.href = url
      }
    } catch {
      // 仍可从当前已部署页面的同一产品链接下载。
    } finally {
      clearTimeout(timer)
      link.removeAttribute('aria-busy')
      location.assign(link.href)
    }
  })
}
