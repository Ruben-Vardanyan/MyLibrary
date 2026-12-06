# MyLibrary

A gallery of my front-end projects from 2019 to 2026, rebuilt into one site.

**Live:** https://ruben-vardanyan.github.io/MyLibrary/

![MyLibrary home page](assets/home.webp)

The home page is laid out like a book. There is one chapter per year, and every project is numbered in the order I made it. Each card opens a live demo and links to the code. You can search by name, year or tech (press `/` to jump to the search box), filter by type (games, interface pieces, sites and apps, old versions of this site), and switch between a grid and a list. All the projects used to live in separate repositories. I merged them here with `git subtree`, so each folder under `projects/` keeps its original commit history, going back to August 2019.

## Projects

| No. | Project | Year | Built with | Demo |
|----:|---------|-----:|------------|------|
| 17 | Game Room (my first vibe-coded project, built with Claude) | 2026 | HTML, CSS, JS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/game-room/) |
| 16 | MyLibrary v2 (this site in 2023) | 2023 | HTML, CSS, JS, jQuery | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/MyLibrary-v2/) |
| 15 | Kitty | 2022 | HTML, CSS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/kitty/) |
| 14 | MyMusic | 2022 | HTML, CSS, JS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/MyMusic/) |
| 13 | Hangman | 2022 | HTML, CSS, JS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/Hangman-Game/) |
| 12 | Animation Card | 2022 | HTML, CSS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/AnimationCard/) |
| 11 | Carousel | 2022 | HTML, CSS, jQuery | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/Carousel/) |
| 10 | Tic Tac Toe | 2022 | HTML, CSS, JS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/TicTacToe/) |
| 09 | My Calculator | 2022 | HTML, CSS, JS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/MyCalculator/) |
| 08 | King | 2022 | HTML, CSS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/king/) |
| 07 | Google Demo | 2022 | HTML, CSS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/googleDemo/) |
| 06 | Dropdown Sidebar | 2022 | HTML, CSS, JS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/Dropdown-Sidebar/) |
| 05 | OldLibrary (this site in 2021) | 2021 | HTML, CSS, JS, jQuery | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/OldLibrary/) |
| 04 | Furniture Shop | 2021 | HTML, CSS, Bootstrap | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/Furniture-Shop/) |
| 03 | Buttons | 2020 | HTML, CSS, Font Awesome | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/Buttons/) |
| 02 | Spring Loading | 2019 | HTML, CSS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/SpringLoading/) |
| 01 | Phone Demo | 2019 | HTML, CSS | [open](https://ruben-vardanyan.github.io/MyLibrary/projects/PhoneDemo/) |

## History

- **2021, OldLibrary.** The first public version: a page of links and library snippets I kept for myself.
- **2023, MyLibrary v2.** A redesign with a side menu, copy buttons and a shelf of school textbooks.
- **2026, this version.** Every old project merged into one repository and shown as a catalogue.

## Structure

```
index.html            home page
assets/css/site.css   the only stylesheet
assets/js/projects.js project list (name, folder, first-commit date, description)
assets/js/gallery.js  builds the chapters and the contents list
assets/shots/         card screenshots
projects/<Name>/      each project, unchanged, with its own history
```

To add a project, put it in `projects/<Name>/`, add a screenshot as `assets/shots/<Name>.webp`, and add an entry to `assets/js/projects.js`. Its number and chapter are worked out from the date.

To run it locally, serve the folder with any static server, for example `python -m http.server`, and open http://localhost:8000.
