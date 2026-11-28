// htmz: hx-expect and htmx:unexpectedResponse (docs/interface.md §5)
describe('htmz: hx-expect attribute', function() {
  var savedHandling
  beforeEach(function() {
    this.server = makeServer()
    clearWorkArea()
    savedHandling = htmx.config.responseHandling
  })
  afterEach(function() {
    this.server.restore()
    clearWorkArea()
    htmx.config.responseHandling = savedHandling
    sessionStorage.removeItem('htmx-history-cache')
  })

  it('swaps a response that holds a match', function() {
    this.server.respondWith('GET', '/test', '<p class="ok">yes</p>')
    var div = make('<div hx-get="/test" hx-expect=".ok"></div>')
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('<p class="ok">yes</p>')
  })

  it('swaps nothing and fires htmx:unexpectedResponse when nothing matches', function() {
    this.server.respondWith('GET', '/test', '<form id="login">sign in</form><div id="oob" hx-swap-oob="true">changed</div><title>Sign in</title>')
    make('<div id="oob">kept</div>')
    var div = make('<div hx-get="/test" hx-expect=".ok">initial</div>')
    var unexpected = null
    var after = null
    var swapped = false
    div.addEventListener('htmx:unexpectedResponse', function(evt) { unexpected = evt.detail })
    div.addEventListener('htmx:afterRequest', function(evt) { after = evt.detail })
    div.addEventListener('htmx:afterSwap', function() { swapped = true })
    var title = document.title
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('initial')
    byId('oob').innerHTML.should.equal('kept')
    document.title.should.equal(title)
    swapped.should.equal(false)
    unexpected.expect.should.equal('.ok')
    unexpected.error.should.equal('htmx:unexpectedResponse')
    unexpected.elt.should.equal(div)
    after.failed.should.equal(true)
    after.successful.should.equal(false)
  })

  it('fires the kebab-case event too', function() {
    this.server.respondWith('GET', '/test', 'nothing')
    var div = make('<div hx-get="/test" hx-expect=".ok"></div>')
    var fired = false
    div.addEventListener('htmx:unexpected-response', function() { fired = true })
    div.click()
    this.server.respond()
    fired.should.equal(true)
  })

  it('pushes no URL and saves no history when nothing matches', function() {
    this.server.respondWith('GET', '/test', 'nothing')
    var div = make('<div hx-get="/test" hx-push-url="true" hx-expect=".ok"></div>')
    var updated = false
    document.body.addEventListener('htmx:beforeHistoryUpdate', function handler() {
      updated = true
      document.body.removeEventListener('htmx:beforeHistoryUpdate', handler)
    })
    div.click()
    this.server.respond()
    updated.should.equal(false)
    should.equal(sessionStorage.getItem('htmx-history-cache'), null)
  })

  it('treats an empty body as unexpected', function() {
    this.server.respondWith('GET', '/test', '')
    var div = make('<div hx-get="/test" hx-expect=".ok">initial</div>')
    var fired = false
    div.addEventListener('htmx:unexpectedResponse', function() { fired = true })
    div.click()
    this.server.respond()
    fired.should.equal(true)
    div.innerHTML.should.equal('initial')
  })

  it('treats an invalid selector as no match and reports its error', function() {
    this.server.respondWith('GET', '/test', '<p class="ok">yes</p>')
    var div = make('<div hx-get="/test" hx-expect="[[bad">initial</div>')
    var detail = null
    div.addEventListener('htmx:unexpectedResponse', function(evt) { detail = evt.detail })
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('initial')
    detail.error.should.not.equal('htmx:unexpectedResponse')
    detail.expect.should.equal('[[bad')
  })

  it('matches the whole response, before hx-select', function() {
    this.server.respondWith('GET', '/test', '<div class="ok"></div><p id="part">part</p>')
    var div = make('<div hx-get="/test" hx-select="#part" hx-expect=".ok"></div>')
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('<p id="part">part</p>')
  })

  it('is not inherited: a container gates nothing inside it (H27)', function() {
    this.server.respondWith('GET', '/test', 'plain')
    var outer = make('<div hx-expect=".ok"><button hx-get="/test">initial</button></div>')
    var button = outer.querySelector('button')
    button.click()
    this.server.respond()
    button.innerHTML.should.equal('plain')
  })

  it('checks nothing when it is blank', function() {
    this.server.respondWith('GET', '/test', 'plain')
    var div = make('<div hx-get="/test" hx-expect="  "></div>')
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('plain')
  })

  it('works as data-hx-expect', function() {
    this.server.respondWith('GET', '/test', 'plain')
    var div = make('<div hx-get="/test" data-hx-expect=".ok">initial</div>')
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('initial')
  })

  it('does not check a response htmx would not swap', function() {
    this.server.respondWith('GET', '/test', [404, {}, 'missing'])
    var div = make('<div hx-get="/test" hx-expect=".ok">initial</div>')
    var fired = false
    div.addEventListener('htmx:unexpectedResponse', function() { fired = true })
    div.click()
    this.server.respond()
    fired.should.equal(false)
  })

  function pollTwice(server, html, done, check) {
    var div = make(html)
    setTimeout(function() {
      server.respond() // the 286
      var before = server.requests.length
      setTimeout(function() {
        server.respond()
        var after = server.requests.length
        div.remove() // stops the polling
        check(before, after)
        done()
      }, 80)
    }, 30)
  }

  it('leaves polling on when a 286 does not match', function(done) {
    this.server.respondWith('GET', '/test', [286, {}, 'nope'])
    pollTwice(this.server, '<div hx-get="/test" hx-trigger="every 20ms" hx-expect=".ok"></div>', done, function(before, after) {
      after.should.be.above(before)
    })
  })

  it('stops polling when a 286 matches, as in htmx 2', function(done) {
    this.server.respondWith('GET', '/test', [286, {}, '<p class="ok">done</p>'])
    pollTwice(this.server, '<div hx-get="/test" hx-trigger="every 20ms" hx-expect=".ok"></div>', done, function(before, after) {
      after.should.equal(before)
    })
  })

  it('reports the request as failed in htmx:unexpectedResponse and htmx:afterOnLoad', function() {
    this.server.respondWith('GET', '/test', 'nothing')
    var div = make('<div hx-get="/test" hx-expect=".ok"></div>')
    var seen = {}
    div.addEventListener('htmx:unexpectedResponse', function(evt) { seen.unexpected = evt.detail.failed })
    div.addEventListener('htmx:afterOnLoad', function(evt) { seen.afterOnLoad = evt.detail.successful })
    div.click()
    this.server.respond()
    seen.unexpected.should.equal(true)
    seen.afterOnLoad.should.equal(false)
  })

  it('applies to htmx.ajax through its source element', function() {
    this.server.respondWith('GET', '/test', 'nothing')
    var div = make('<div hx-expect=".ok">initial</div>')
    var fired = false
    div.addEventListener('htmx:unexpectedResponse', function() { fired = true })
    htmx.ajax('GET', '/test', { source: div, target: div })
    this.server.respond()
    fired.should.equal(true)
    div.innerHTML.should.equal('initial')
  })

  it('does not match a full document\'s <head> (H23)', function() {
    this.server.respondWith('GET', '/test', '<html><head><meta class="ok"></head><body><p>page</p></body></html>')
    var div = make('<div hx-get="/test" hx-expect=".ok">initial</div>')
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('initial')
  })

  it('counts an out-of-band element as a match', function() {
    this.server.respondWith('GET', '/test', '<p>main</p><div id="oob2" class="ok" hx-swap-oob="true">oob</div>')
    make('<div id="oob2">kept</div>')
    var div = make('<div hx-get="/test" hx-expect=".ok">initial</div>')
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('<p>main</p>')
    byId('oob2').innerHTML.should.equal('oob')
  })

  it('fires both events, unexpected first, for an error status that swaps (H21)', function() {
    htmx.config.responseHandling = [{ code: '422', swap: true, error: true }].concat(savedHandling)
    this.server.respondWith('GET', '/test', [422, {}, '<p>proxy page</p>'])
    var div = make('<div hx-get="/test" hx-expect="[data-errors]">initial</div>')
    var order = []
    div.addEventListener('htmx:unexpectedResponse', function() { order.push('unexpected') })
    div.addEventListener('htmx:responseError', function() { order.push('responseError') })
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('initial')
    order.should.deep.equal(['unexpected', 'responseError'])
  })

  it('swaps an error status that matches and fires htmx:responseError as today', function() {
    htmx.config.responseHandling = [{ code: '422', swap: true, error: true }].concat(savedHandling)
    this.server.respondWith('GET', '/test', [422, {}, '<p data-errors>bad</p>'])
    var div = make('<div hx-get="/test" hx-expect="[data-errors]">initial</div>')
    var order = []
    div.addEventListener('htmx:unexpectedResponse', function() { order.push('unexpected') })
    div.addEventListener('htmx:responseError', function() { order.push('responseError') })
    div.click()
    this.server.respond()
    div.innerHTML.should.equal('<p data-errors="">bad</p>')
    order.should.deep.equal(['responseError'])
  })
})
