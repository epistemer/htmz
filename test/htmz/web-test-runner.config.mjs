// htmz's own test page (docs/brief.md §3): several htmx-config metas, and
// observe on, which htmx reads once at start-up. Run from the repository root:
//   npx web-test-runner --config test/htmz/web-test-runner.config.mjs --browsers chromium --playwright
import { summaryReporter, defaultReporter } from '@web/test-runner'

export default {
  testRunnerHtml: (testFramework) => `
<html lang="en">
<head>
    <meta charset="utf-8" />
    <title>htmz test page</title>
    <meta name="htmx-config" content='{"historyEnabled":false,"defaultSettleDelay":0,"observe":false,"htmzFirst":"first","htmzBoth":"first"}'>
    <meta name="htmx-config" content='{not json'>
    <meta name="htmx-config" content='[1,2]'>
    <meta name="htmx-config" content='{"observe":true,"htmzBoth":"second"}'>
</head>
<body>
<script src="node_modules/chai/chai.js"></script>
<script src="node_modules/chai-dom/chai-dom.js"></script>
<script src="node_modules/sinon/pkg/sinon.js"></script>
<script src="src/htmx.js"></script>
<script class="mocha-init">window.should = window.chai.should()</script>
<script src="test/util/util.js"></script>
<script type="module" src="${testFramework}"></script>
<div id="work-area" hx-history-elt></div>
</body>
</html>`,
  nodeResolve: true,
  files: ['test/htmz/page/**/*.js'],
  reporters: [summaryReporter({ flatten: false, reportTestLogs: false, reportTestErrors: true }), defaultReporter({ reportTestProgress: true, reportTestResults: true })]
}
