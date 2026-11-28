// htmz: every <meta name="htmx-config"> is read, in document order (docs/interface.md §6)
describe('htmz: several config metas', function() {
  it('merges every meta, the later winning', function() {
    htmx.config.htmzFirst.should.equal('first')
    htmx.config.htmzBoth.should.equal('second')
    htmx.config.historyEnabled.should.equal(false)
  })

  it('skips a meta that is not valid JSON or not an object', function() {
    should.equal(htmx.config['0'], undefined)
    should.equal(htmx.config['1'], undefined)
  })

  it('merges before observe is read, so a later meta turns it on', function() {
    htmx.config.observe.should.equal(true)
  })

  it('keeps upstream getMetaConfig reading the first meta', function() {
    htmx._('getMetaConfig')().htmzBoth.should.equal('first')
  })
})
