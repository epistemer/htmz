// htmz: htmx.config.boostDocumentAttributes (docs/interface.md §4)
describe('htmz: boostDocumentAttributes', function() {
  var html = document.documentElement
  var saved
  function clearHistory() {
    sessionStorage.removeItem('htmx-history-cache')
    sessionStorage.removeItem('htmx-current-path-for-history')
  }
  beforeEach(function() {
    this.server = makeServer()
    clearWorkArea()
    clearHistory()
    saved = { lang: html.getAttribute('lang'), dir: html.getAttribute('dir') }
    html.setAttribute('lang', 'en')
    html.removeAttribute('dir')
    htmx.config.boostDocumentAttributes = ['lang', 'dir']
  })
  afterEach(function() {
    this.server.restore()
    clearWorkArea()
    clearHistory()
    htmx.config.boostDocumentAttributes = []
    html.removeAttribute('onclick')
    for (var name in saved) {
      if (saved[name] === null) {
        html.removeAttribute(name)
      } else {
        html.setAttribute(name, saved[name])
      }
    }
  })

  var arabic = '<html lang="ar" dir="rtl"><head><title>t</title></head><body><p>page</p></body></html>'

  it('changes nothing with the default []', function() {
    htmx.config.boostDocumentAttributes = []
    this.server.respondWith('GET', '/page', arabic)
    var a = make('<a hx-boost="true" href="/page" hx-swap="none">go</a>')
    a.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('en')
    should.equal(html.getAttribute('dir'), null)
  })

  it('copies them from a boosted full document, and removes absent ones', function() {
    this.server.respondWith('GET', '/page', arabic)
    this.server.respondWith('GET', '/french', '<html lang="fr"><body><p>page</p></body></html>')
    var a = make('<a hx-boost="true" href="/page" hx-swap="none">go</a>')
    a.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('ar')
    html.getAttribute('dir').should.equal('rtl')
    var b = make('<a hx-boost="true" href="/french" hx-swap="none">go</a>')
    b.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('fr')
    should.equal(html.getAttribute('dir'), null)
  })

  it('applies them before htmx:afterSwap', function() {
    // beforeend into the body, the boost target, so afterSwap fires without replacing the test page
    this.server.respondWith('GET', '/page', '<html lang="ar"><body><p id="htmz-appended">page</p></body></html>')
    var a = make('<a hx-boost="true" href="/page" hx-swap="beforeend">go</a>')
    var seen = null
    document.body.addEventListener('htmx:afterSwap', function handler() {
      seen = html.getAttribute('lang')
      document.body.removeEventListener('htmx:afterSwap', handler)
    })
    a.click()
    this.server.respond()
    byId('htmz-appended').remove()
    seen.should.equal('ar')
  })

  it('copies them for an hx-push-url swap into the body (H14)', function() {
    this.server.respondWith('GET', '/page', arabic)
    var button = make('<button hx-get="/page" hx-target="body" hx-swap="none" hx-push-url="true">go</button>')
    button.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('ar')
  })

  it('leaves them for a swap into a panel, even one that pushes', function() {
    this.server.respondWith('GET', '/page', arabic)
    make('<div id="panel"></div>')
    var button = make('<button hx-get="/page" hx-target="#panel" hx-push-url="true">go</button>')
    button.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('en')
  })

  it('leaves them for a body swap that neither is boosted nor moves the address', function() {
    this.server.respondWith('GET', '/page', arabic)
    var button = make('<button hx-get="/page" hx-target="body" hx-swap="none">go</button>')
    button.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('en')
  })

  it('leaves them for a fragment', function() {
    this.server.respondWith('GET', '/page', '<p lang="ar" dir="rtl">fragment</p>')
    var a = make('<a hx-boost="true" href="/page" hx-swap="none">go</a>')
    a.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('en')
    should.equal(html.getAttribute('dir'), null)
  })

  it('ignores event handlers, other types and invalid names, and lowercases names', function() {
    htmx.config.boostDocumentAttributes = ['onclick', 'ONCLICK', 'OnLoad', 'LANG', 42, '', 'a b']
    this.server.respondWith('GET', '/page', '<html lang="de" onclick="window.htmzHacked = true"><body></body></html>')
    var a = make('<a hx-boost="true" href="/page" hx-swap="none">go</a>')
    a.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('de')
    should.equal(html.getAttribute('onclick'), null)
  })

  it('keeps an empty value as a value', function() {
    this.server.respondWith('GET', '/page', '<html lang=""><body></body></html>')
    var a = make('<a hx-boost="true" href="/page" hx-swap="none">go</a>')
    a.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('')
  })

  it('saves them with the history item', function() {
    this.server.respondWith('GET', '/page', arabic)
    var a = make('<a hx-boost="true" href="/page" hx-swap="none">go</a>')
    a.click()
    this.server.respond()
    var cache = JSON.parse(sessionStorage.getItem('htmx-history-cache'))
    cache.length.should.equal(1)
    cache[0].documentAttributes.should.deep.equal({ lang: 'en', dir: null })
  })

  it('saves no field with the default []', function() {
    htmx.config.boostDocumentAttributes = []
    this.server.respondWith('GET', '/page', arabic)
    var a = make('<a hx-boost="true" href="/page" hx-swap="none">go</a>')
    a.click()
    this.server.respond()
    var cache = JSON.parse(sessionStorage.getItem('htmx-history-cache'))
    should.equal(cache[0].documentAttributes, undefined)
  })

  it('restores them from a cache hit, filtered by the current list, before afterSwap', function() {
    sessionStorage.setItem('htmx-history-cache', JSON.stringify([{
      url: '/htmz-cached',
      content: '<p>cached</p>',
      title: document.title,
      scroll: 0,
      documentAttributes: { lang: 'ar', dir: null, onclick: 'window.htmzHacked = true', title: 'x' }
    }]))
    html.setAttribute('dir', 'rtl')
    var seen = null
    var work = getWorkArea()
    work.addEventListener('htmx:afterSwap', function handler() {
      seen = html.hasAttribute('dir') ? 'kept' : 'removed'
      work.removeEventListener('htmx:afterSwap', handler)
    })
    htmx._('restoreHistory')('/htmz-cached')
    getWorkArea().textContent.should.equal('cached')
    html.getAttribute('lang').should.equal('ar')
    should.equal(html.getAttribute('dir'), null) // null in the item removes it
    should.equal(html.getAttribute('onclick'), null)
    should.equal(html.getAttribute('title'), null)
    seen.should.equal('removed')
  })

  it('changes nothing for a cached item without the field', function() {
    html.setAttribute('dir', 'rtl')
    sessionStorage.setItem('htmx-history-cache', JSON.stringify([{
      url: '/htmz-old', content: '<html lang="ar"><body><p>old</p></body></html>', title: document.title, scroll: 0
    }]))
    htmx._('restoreHistory')('/htmz-old')
    html.getAttribute('lang').should.equal('en')
    html.getAttribute('dir').should.equal('rtl')
  })

  it('leaves them when a cache miss answers with a fragment', function() {
    this.server.respondWith('GET', '/htmz-fragment', '<p lang="ar">fragment</p>')
    htmx._('restoreHistory')('/htmz-fragment')
    this.server.respond()
    html.getAttribute('lang').should.equal('en')
  })

  it('copies them for an HX-Location answer, which pushes', function() {
    // the JSON form with swap none keeps the follow-up GET from replacing the test page's body
    this.server.respondWith('GET', '/go', [200, { 'HX-Location': '{"path":"/page","swap":"none"}' }, ''])
    this.server.respondWith('GET', '/page', arabic)
    var button = make('<button hx-get="/go">go</button>')
    button.click()
    this.server.respond() // /go
    this.server.respond() // the follow-up /page
    this.server.requests.map(function(r) { return r.url }).should.include('/page')
    html.getAttribute('lang').should.equal('ar')
  })

  it('copies them for hx-replace-url, and for a boosted link with hx-push-url="false"', function() {
    this.server.respondWith('GET', '/page', arabic)
    this.server.respondWith('GET', '/french', '<html lang="fr"><body></body></html>')
    make('<button id="r" hx-get="/page" hx-target="body" hx-swap="none" hx-replace-url="true">go</button>')
    byId('r').click()
    this.server.respond()
    html.getAttribute('lang').should.equal('ar')
    make('<a id="f" hx-boost="true" href="/french" hx-swap="none" hx-push-url="false">go</a>')
    byId('f').click()
    this.server.respond()
    html.getAttribute('lang').should.equal('fr')
  })

  it('leaves them for a <body>-only response', function() {
    this.server.respondWith('GET', '/page', '<body lang="ar"><p>page</p></body>')
    var a = make('<a hx-boost="true" href="/page" hx-swap="none">go</a>')
    a.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('en')
  })

  it('leaves them when hx-expect refuses the response', function() {
    this.server.respondWith('GET', '/page', arabic)
    var a = make('<a hx-boost="true" href="/page" hx-swap="none" hx-expect=".missing">go</a>')
    a.click()
    this.server.respond()
    html.getAttribute('lang').should.equal('en')
  })

  it('gives htmx:historyItemCreated the field', function() {
    this.server.respondWith('GET', '/page', arabic)
    var item = null
    document.body.addEventListener('htmx:historyItemCreated', function handler(evt) {
      item = evt.detail.item
      document.body.removeEventListener('htmx:historyItemCreated', handler)
    })
    var a = make('<a hx-boost="true" href="/page" hx-swap="none">go</a>')
    a.click()
    this.server.respond()
    item.documentAttributes.lang.should.equal('en')
  })

  it('takes them from the server on a cache miss', function() {
    this.server.respondWith('GET', '/htmz-missed', '<html lang="ar" dir="rtl"><body><div hx-history-elt>missed</div></body></html>')
    htmx._('restoreHistory')('/htmz-missed')
    this.server.respond()
    getWorkArea().textContent.should.equal('missed')
    html.getAttribute('lang').should.equal('ar')
    html.getAttribute('dir').should.equal('rtl')
  })
})
