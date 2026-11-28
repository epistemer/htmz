package htmz_test

import (
	"fmt"
	"net/http"

	htmz "github.com/epistemer/htmz/embed"
)

func Example() {
	http.Handle("/assets/htmz/", http.StripPrefix("/assets/htmz/", http.FileServerFS(htmz.FS)))
	fmt.Printf(`<script src="/assets/htmz/%s" integrity="%s" crossorigin="anonymous"></script>`+"\n", htmz.File, htmz.Integrity)
	// Output: <script src="/assets/htmz/htmx.min.js" integrity="sha384-xfNYv+jrEetIF7TUJbCcez0yq3eLogRmJ5jlxim2ltjlz4wYrJHfVEkzbm9ITwlx" crossorigin="anonymous"></script>
}
