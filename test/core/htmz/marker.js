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
})
