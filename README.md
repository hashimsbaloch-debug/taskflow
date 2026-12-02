# Taskflow

A Kanban board for organizing personal work.

## Run locally

From the directory containing all four projects, run `python3 -m http.server 8000`, then open `http://localhost:8000/taskflow/`. Serve all four folders together to preview the links between them.

## Deploy on GitHub Pages

Push the contents of this folder to the root of a repository named `taskflow`. In Settings → Pages, choose **Deploy from a branch**, select **main** and **/(root)**, then save. The site uses plain HTML, CSS and JavaScript with relative links and requires no build step or secrets. Publish the four repositories under the same account so their links resolve.

This is a browser-only demo. State is saved locally per browser and site origin. There is no shared database, account login, payment processing or message delivery.
