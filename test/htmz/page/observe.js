// htmz: htmx.config.observe (docs/interface.md §3); this page turns it on
describe('htmz: observe', function() {
  beforeEach(function() {
    this.server = makeServer()
    clearWorkArea()
  })
  afterEach(function() {
    this.server.restore()
    clearWorkArea()
  })

  // The observer runs a microtask after an insertion; a task later is safely after it.
  function later(fn) {
    setTimeout(fn, 0)
  }

  it('processes an element another script appends', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'clicked')
    var button = document.createElement('button')
    button.setAttribute('hx-get', '/test')
    getWorkArea().appendChild(button)
    later(function() {
      button.click()
      server.respond()
      button.innerHTML.should.equal('clicked')
      done()
    })
  })

  it('processes the subtree of an appended element', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'clicked')
    var div = document.createElement('div')
    div.innerHTML = '<p><button hx-get="/test">go</button></p>'
    getWorkArea().appendChild(div)
    later(function() {
      var button = div.querySelector('button')
      button.click()
      server.respond()
      button.innerHTML.should.equal('clicked')
      done()
    })
  })

  it('does not re-initialise an element that is moved', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'clicked')
    var work = getWorkArea()
    work.innerHTML = '<div id="a"></div><div id="b"></div>'
    var button = document.createElement('button')
    button.setAttribute('hx-get', '/test')
    byId('a').appendChild(button)
    later(function() {
      var inits = 0
      work.addEventListener('htmx:afterProcessNode', function() { inits++ })
      byId('b').appendChild(button)
      later(function() {
        inits.should.equal(0)
        button.click()
        server.requests.length.should.equal(1) // one listener, one request
        done()
      })
    })
  })

  it('leaves what htmx swapped with one listener', function(done) {
    var server = this.server
    server.respondWith('GET', '/swap', '<button id="swapped" hx-get="/count">go</button>')
    server.respondWith('GET', '/count', 'counted')
    var div = make('<div hx-get="/swap"></div>')
    div.click()
    server.respond()
    later(function() {
      byId('swapped').click()
      server.requests.filter(function(r) { return r.url === '/count' }).length.should.equal(1)
      done()
    })
  })

  it('honours hx-disable', function(done) {
    var server = this.server
    server.respondWith('GET', '/test', 'clicked')
    var off = make('<div hx-disable></div>')
    var button = document.createElement('button')
    button.setAttribute('hx-get', '/test')
    off.appendChild(button)
    later(function() {
      button.click()
      server.requests.length.should.equal(0)
      done()
    })
  })

  it('skips nodes outside the body', function(done) {
    var server = this.server
    var div = document.createElement('div')
    div.setAttribute('hx-get', '/test')
    div.setAttribute('hx-trigger', 'load')
    document.head.appendChild(div)
    later(function() {
      div.remove()
      server.requests.length.should.equal(0)
      done()
    })
  })
})
