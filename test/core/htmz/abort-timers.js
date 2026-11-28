// htmz: htmx:abort cancels a pending delay: and ends a throttle: window (docs/interface.md §2)
describe('htmz: htmx:abort and trigger timers', function() {
  beforeEach(function() {
    this.server = makeServer()
    clearWorkArea()
  })
  afterEach(function() {
    this.server.restore()
    clearWorkArea()
  })

  it('an abort during a delay issues no request', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'sent')
    var div = make("<div hx-trigger='click delay:20ms' hx-get='/test'></div>")
    div.click()
    htmx.trigger(div, 'htmx:abort')
    setTimeout(function() {
      server.respond()
      server.requests.length.should.equal(0)
      div.innerHTML.should.equal('')
      done()
    }, 60)
  })

  it('without an abort the delayed request is sent, as in htmx 2', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'sent')
    var div = make("<div hx-trigger='click delay:20ms' hx-get='/test'></div>")
    div.click()
    setTimeout(function() {
      server.respond()
      server.requests.length.should.equal(1)
      div.innerHTML.should.equal('sent')
      done()
    }, 60)
  })

  it('an abort with a request in flight and a delay pending stops both', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'sent')
    var div = make("<div hx-trigger='click delay:10ms' hx-get='/test'></div>")
    div.click()
    setTimeout(function() {
      server.requests.length.should.equal(1) // in flight, not answered
      div.click() // a second delay, pending
      var aborted = false
      div.addEventListener('htmx:xhr:abort', function() { aborted = true })
      htmx.trigger(div, 'htmx:abort')
      aborted.should.equal(true)
      setTimeout(function() {
        server.respond()
        server.requests.length.should.equal(1)
        div.innerHTML.should.equal('')
        done()
      }, 50)
    }, 40)
  })

  it('an abort detail.elt names the element whose delay it cancels', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'sent')
    var div = make("<div hx-trigger='click delay:20ms' hx-get='/test'></div>")
    div.click()
    // htmx.trigger sets detail.elt to its target, so dispatch as a script does
    getWorkArea().dispatchEvent(new CustomEvent('htmx:abort', { bubbles: true, detail: { elt: div } }))
    setTimeout(function() {
      server.requests.length.should.equal(0)
      done()
    }, 60)
  })

  it('an abort on a container leaves the delays of elements inside it (H3)', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'sent')
    var outer = make("<div><span hx-trigger='click delay:20ms' hx-get='/test'></span></div>")
    outer.querySelector('span').click()
    htmx.trigger(outer, 'htmx:abort')
    setTimeout(function() {
      server.requests.length.should.equal(1)
      done()
    }, 60)
  })

  it('an abort ends a throttle window, so the next trigger fires at once', function() {
    this.server.respondWith('GET', '/test', 'sent')
    var div = make("<div hx-trigger='click throttle:1000ms' hx-get='/test'></div>")
    div.click()
    this.server.respond()
    div.click() // dropped: inside the window
    this.server.requests.length.should.equal(1)
    htmx.trigger(div, 'htmx:abort')
    div.click()
    this.server.requests.length.should.equal(2)
  })

  it('a throttle window holds without an abort, as in htmx 2', function() {
    this.server.respondWith('GET', '/test', 'sent')
    var div = make("<div hx-trigger='click throttle:1000ms' hx-get='/test'></div>")
    div.click()
    div.click()
    div.click()
    this.server.requests.length.should.equal(1)
  })

  it('the aborts hx-sync raises itself clear no delay (H4)', function(done) {
    var server = this.server
    server.respondWith('GET', '/search', 'search')
    server.respondWith('GET', '/button', 'button')
    var form = make('<form hx-trigger="input delay:20ms" hx-get="/search" hx-sync="this:replace" hx-target="#out">' +
      '<button id="b" type="button" hx-get="/button" hx-target="#out">go</button><div id="out"></div></form>')
    htmx.trigger(form, 'input')
    byId('b').click() // raises htmx:abort on the form
    setTimeout(function() {
      var urls = server.requests.map(function(r) { return r.url })
      urls.should.include('/button')
      urls.should.include('/search')
      done()
    }, 60)
  })

  it('a cancelled delay fires no htmx:trigger (H5)', function(done) {
    var div = make("<div hx-trigger='click delay:20ms' hx-get='/test'></div>")
    var triggered = false
    div.addEventListener('htmx:trigger', function() { triggered = true })
    div.click()
    htmx.trigger(div, 'htmx:abort')
    setTimeout(function() {
      triggered.should.equal(false)
      done()
    }, 60)
  })

  it('a prevented htmx:abort still cancels the delay (H6)', function(done) {
    var server = this.server
    var div = make("<div hx-trigger='click delay:20ms' hx-get='/test'></div>")
    div.addEventListener('htmx:abort', function(evt) { evt.preventDefault() })
    div.click()
    htmx.trigger(div, 'htmx:abort')
    setTimeout(function() {
      server.requests.length.should.equal(0)
      done()
    }, 60)
  })

  it('an abort leaves polling on (H7)', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'polled')
    var div = make("<div hx-trigger='every 20ms' hx-get='/test'></div>")
    htmx.trigger(div, 'htmx:abort')
    setTimeout(function() {
      var sent = server.requests.length
      div.remove()
      sent.should.be.above(0)
      done()
    }, 70)
  })

  it('the internal abort of hx-sync replace leaves a throttle window', function() {
    this.server.respondWith('GET', '/test', 'sent')
    var form = make('<form hx-trigger="click throttle:1000ms" hx-get="/test" hx-sync="this:replace" hx-target="#out2">' +
      '<button id="b2" type="button" hx-get="/test" hx-target="#out2">go</button><div id="out2"></div></form>')
    htmx.trigger(form, 'click')
    this.server.requests.length.should.equal(1)
    byId('b2').click() // replace: an internal abort on the form; the click bubbles into the form's window and is dropped
    this.server.requests.length.should.equal(2)
    htmx.trigger(form, 'click') // still inside the form's window
    this.server.requests.length.should.equal(2)
  })

  it('an htmx:abort without detail aborts its target instead of throwing', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'sent')
    var div = make("<div hx-trigger='click delay:20ms' hx-get='/test'></div>")
    div.click()
    div.dispatchEvent(new Event('htmx:abort', { bubbles: true }))
    setTimeout(function() {
      server.requests.length.should.equal(0)
      done()
    }, 60)
  })
})
