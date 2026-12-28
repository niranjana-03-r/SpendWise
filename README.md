# SpendWise — Income & Expense Tracker
A responsive student finance tracker built with HTML, CSS and vanilla JavaScript. No dependencies or backend.

## Run locally
Open this folder in VS Code and open index.html using Live Server, or open index.html directly in a browser.

## Features
Add, edit, delete and filter transactions; instant INR totals; validation; localStorage persistence; dark mode; expense category bars; CSV export.

## How it works
The form submit event validates input and updates an array of transaction objects. Amounts are stored as integer paise to avoid common floating-point rounding issues. render() recalculates totals and rebuilds the transaction list and chart. localStorage saves the array as JSON. Data is local to the browser and origin, not synced across devices.

## Manual test checklist
- Add income 5000 and expense 1200: balance 3800.
- Edit expense to 1000: balance 4000.
- Filter income; totals should remain unchanged.
- Refresh: records should remain.
- Delete expense: balance 5000.
- Reject blank descriptions, zero, negative and fractional-paise amounts.
- Toggle theme, export CSV and check mobile layout.

## GitHub Pages
Create a repository, push the files to main, then Settings > Pages > Deploy from a branch > main > / (root) > Save.
Live demo: [Add your deployed URL here after deployment.]

## Screenshots
Add your own desktop and mobile screenshots after running the project.

## AI assistance
ChatGPT generated the initial HTML, CSS, JavaScript and documentation, including validation, storage and bonus features. Review, understand, test and customize the code before submission; update this note to reflect your own contributions.
