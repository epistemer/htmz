package htmz_test

import (
	"bytes"
	"crypto/sha512"
	"encoding/base64"
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"

	htmz "github.com/epistemer/htmz/embed"
)

func script(t *testing.T) []byte {
	t.Helper()
	b, err := fs.ReadFile(htmz.FS, htmz.File)
	if err != nil {
		t.Fatalf("read %s from FS: %v", htmz.File, err)
	}
	return b
}

func TestFSHoldsOnlyTheScript(t *testing.T) {
	entries, err := fs.ReadDir(htmz.FS, ".")
	if err != nil {
		t.Fatal(err)
	}
	if len(entries) != 1 || entries[0].Name() != htmz.File {
		var names []string
		for _, e := range entries {
			names = append(names, e.Name())
		}
		t.Fatalf("FS holds %v, want only %s", names, htmz.File)
	}
}

func TestIntegrity(t *testing.T) {
	sum := sha512.Sum384(script(t))
	want := "sha384-" + base64.StdEncoding.EncodeToString(sum[:])
	if htmz.Integrity != want {
		t.Fatalf("Integrity = %q, want %q (the hash of the embedded %s)", htmz.Integrity, want, htmz.File)
	}
}

// The minified script declares its versions as version:"2.0.11" and
// htmz:"0.1.0".
var (
	versionRE = regexp.MustCompile(`version:"([^"]+)"`)
	htmzRE    = regexp.MustCompile(`\bhtmz:"([^"]+)"`)
)

func TestVersion(t *testing.T) {
	m := versionRE.FindSubmatch(script(t))
	if m == nil {
		t.Fatalf("no version:\"…\" in the embedded %s", htmz.File)
	}
	base, meta, ok := strings.Cut(htmz.Version, "+")
	if !ok {
		t.Fatalf("Version = %q, want <htmx version>+htmz.<release>", htmz.Version)
	}
	if base != string(m[1]) {
		t.Errorf("Version's base = %q, but the script declares htmx %q", base, m[1])
	}
	if !regexp.MustCompile(`^htmz\.\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$`).MatchString(meta) {
		t.Errorf("Version's metadata = %q, want htmz.X.Y.Z", meta)
	}
	h := htmzRE.FindSubmatch(script(t))
	if h == nil {
		t.Fatalf("no htmz:\"…\" in the embedded %s", htmz.File)
	}
	if want := "htmz." + string(h[1]); meta != want {
		t.Errorf("Version's metadata = %q, but the script declares htmx.htmz %q (want %q)", meta, h[1], want)
	}
}

// TestMatchesDist checks that the copy is the repository's build. In a
// module zip ../dist is absent and the test skips, unless HTMZ_REQUIRE_DIST
// is set, as CI sets it.
func TestMatchesDist(t *testing.T) {
	dist, err := os.ReadFile(filepath.Join("..", "dist", htmz.File))
	if errors.Is(err, fs.ErrNotExist) && os.Getenv("HTMZ_REQUIRE_DIST") == "" {
		t.Skip("../dist is absent (a module zip); set HTMZ_REQUIRE_DIST=1 to require it")
	}
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(script(t), dist) {
		t.Fatalf("embed/%s differs from dist/%s: copy it with cp dist/%s embed/ and update Integrity", htmz.File, htmz.File, htmz.File)
	}
}
