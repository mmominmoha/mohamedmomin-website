# Mohamed Momin website

A simple, free website: Home, About, Work, Blog, Learn (free courses) and Contact.
Built with Eleventy. No database, no monthly cost.

## How to change things

Almost everything lives in small text files in `src/_data/`. Edit them, save, and the site updates.

| To change... | Edit this file |
|---|---|
| Name, intro, motto, email, phone, links | `src/_data/site.json` |
| Courses and lessons | `src/_data/courses.json` |
| Blog posts (links to Substack) | `src/_data/posts.json` |
| Work / projects | `src/_data/projects.json` |
| "What I do" services | `src/_data/services.json` |
| Photos | `src/images/` |
| Colors and fonts | `src/css/style.css` |

### Add a new lesson
Open `src/_data/courses.json`, find the course, and add one block to its `lessons` list:

```json
{ "title": "Casharka 50: Sparklines", "youtube": "VIDEO_ID", "notes": "", "practiceFile": "" }
```

- `youtube` is the part after `watch?v=` in the YouTube link.
- `notes` (optional) is text shown under the video. Simple HTML like `<p>` works.
- `practiceFile` (optional): put the file (for example `Lesson50.xlsx`) in `src/files/` and write its name here.

### Add a new blog post
Add one line to the top of `src/_data/posts.json` with the title, language, date and Substack link.

### Contact form
Right now "Send message" opens the visitor's email app. To receive messages directly,
create a free form at a service such as Formspree and put its address in `formAction` in `site.json`.

## Run it on your computer
Install Node.js, then in this folder:

```
npm install
npm start
```

Open http://localhost:8080.

## Publish
`.github/workflows/deploy.yml` publishes the site to GitHub Pages every time changes are pushed to `main`.
