# How to edit the profile README

You can do all of this on github.com, with no tools installed.

## Change normal text

Open `README.md`, click the pencil, edit, and commit. This covers the results table, experience, project descriptions, links and education.

## Change words inside a picture

Open `design/edit-me.yml`, click the pencil, edit, and commit. It controls:

- your name and headline on the photo
- every line on the portrait card
- every project on the map

GitHub redraws the pictures in about a minute. If a picture looks old, wait a few minutes and refresh, because GitHub keeps a copy of images for a while.

## Add a project

1. In `design/edit-me.yml`, copy one line under `projects` and change the name and line. It appears on the map.
2. In `README.md`, copy one bullet under "Projects" and change the name, link and description.

## If something goes wrong

Open the **Actions** tab and click the red "README pictures" run. The error says which line to fix. Your old pictures stay in place until it is fixed.

## Add the Medium button

The picture is ready. In `README.md`, copy the Kaggle button line, change `kaggle` to `medium` in both file names, and change the link and the alt text.

## Preview on your computer (optional)

Needs [Node.js](https://nodejs.org). In the `design` folder run `npm install` once, then `npm run build` after each change.

The colours are at the top of `design/build.js`. The JobIN drawing is code too, in the `system` part of the same file.
