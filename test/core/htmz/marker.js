// htmz: the htmx.htmz marker (docs/interface.md §1, H22)
describe('htmz: version marker', function() {
  it('keeps htmx.version upstream and carries the htmz release', function() {
    htmx.version.should.equal('2.0.11')
    htmx.htmz.should.equal('0.1.0')
  })

  it('has observe and boostDocumentAttributes off by default', function() {
    htmx.config.observe.should.equal(false)
    htmx.config.boostDocumentAttributes.should.deep.equal([])
  })

  it('htmx.process still works as a forEach callback', function() {
    var server = makeServer()
    server.respondWith('GET', '/test', 'clicked')
    getWorkArea().innerHTML = '<button hx-get="/test">a</button><button hx-get="/test">b</button>'
    getWorkArea().querySelectorAll('button').forEach(htmx.process)
    getWorkArea().querySelector('button').click()
    server.respond()
    getWorkArea().querySelector('button').innerHTML.should.equal('clicked')
    server.restore()
    clearWorkArea()
  })

  it('with observe off, leaves an element another script appends inert, as htmx 2 does', function(done) {
    var server = makeServer()
    server.respondWith('GET', '/test', 'clicked')
    var button = document.createElement('button')
    button.setAttribute('hx-get', '/test')
    getWorkArea().appendChild(button)
    setTimeout(function() {
      button.click()
      server.respond()
      server.requests.length.should.equal(0)
      server.restore()
      clearWorkArea()
      done()
    }, 0)
  })
})
