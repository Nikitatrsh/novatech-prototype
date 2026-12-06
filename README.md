# NovaTech IT Project Management System: clickable prototype (SDM Task 5.2)

Throw-away front end for SDM Group 26. Plain HTML, CSS and JavaScript. No build, no server, no database, no packages. Mock data only.

Run: double-click `index.html` (any current browser, works offline from `file://`). Start at "Open Login", or use "Open as a role".

Structure: `index.html` (start page), `pages/` (one file per screen, 28), `assets/app.css` (one style), `assets/app.js` (screen register, role menus, access check, form validation, small demo state), `screens/` (PNG previews).

Change content: text and mock data are written directly in each `pages/<screen>.html`. Screen names, use case, story and requirement labels are in the `SCREENS` list at the top of `assets/app.js`. Role menus and demo accounts are in `ROLES` and `DEMO` in the same file.

Demo state: the chosen role and a few demo values (change request status, supplier payment, supplier approval, response period) are kept in the browser (`localStorage`). "Reset demo data" in the left menu clears them. Nothing is sent anywhere.

Deploy: not hosted. To publish, upload the whole folder to any static host (for example GitHub Pages). Screen list, report mapping and the video script are in `../SCREENS.md`.
