package htmz_test

import (
	"fmt"
	"net/http"

	htmz "github.com/epistemer/htmz/embed"
)

func Example() {
	http.Handle("/assets/htmz/", http.StripPrefix("/assets/htmz/", http.FileServerFS(htmz.FS)))
	fmt.Printf(`<script src="/assets/htmz/%s" integrity="%s" crossorigin="anonymous"></script>`+"\n", htmz.File, htmz.Integrity)
	// Output: <script src="/assets/htmz/htmx.min.js" integrity="sha384-MYcX6vlbfy3BDJPsHW243ChecTbeLCx5sqG0FK1cABfC6ihj4y3HI9wCDJUW8ND2" crossorigin="anonymous"></script>
}
