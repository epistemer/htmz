// Package htmz ships htmz's built script, htmx.min.js, to Go programs.
//
// htmz is a fork of htmx 2 that adds a few opt-in behaviours and changes
// nothing htmx 2 already does (github.com/epistemer/htmz, docs/brief.md).
// The package holds a copy of the repository's dist/htmx.min.js, its
// version and its Subresource Integrity hash. Serving it, and the <script>
// tag that loads it, are the caller's: ui's theme package does both.
//
// The package is named htmz, not embed, so that it doesn't shadow the
// standard library's embed package in the files that import it.
package htmz

import "embed"

// FS holds exactly one file, named [File]: a copy of htmz's
// dist/htmx.min.js.
//
//go:embed htmx.min.js
var FS embed.FS

// File is the name of the script in [FS].
const File = "htmx.min.js"

// Version is the htmx version htmz is based on, then the htmz release as
// semver build metadata: "2.0.11+htmz.0.1.0". Before the first release the
// metadata is "htmz.dev", and the script is unmodified htmx.
const Version = "2.0.11+htmz.dev"

// Integrity is the script's Subresource Integrity hash, for the integrity
// attribute of its <script> tag.
const Integrity = "sha384-2OatzQy1H+Zd/IIrjr1TcuDGqLXeHhbooAyJY1KdQMKnr4LZ22k31GBLdYKHmVjg"
