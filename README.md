# Apply Track

A responsive job application tracker built with vanilla HTML, CSS, and JavaScript.

## Features
- Create, edit, and delete job applications (CRUD)
- Track Applied, Interview, Rejected, and Offer statuses
- Search by company or job title
- Filter by status and sort by date or company
- Dashboard statistics
- Persistent browser storage with `localStorage`
- Responsive layout for desktop, tablet, and mobile

## Run locally
1. Download and extract the project folder.
2. Open `index.html` in a modern browser.
3. No installation, build step, or backend is required.

For the best local development experience, open the folder in VS Code and use the Live Server extension.

## Data storage
Applications are saved in the browser under the key `applyTrackApplications`.
Data stays in the same browser and device. Clearing browser site data may remove it.

The first visit loads sample applications to demonstrate the dashboard. After the first save, your own saved list is used.
To start with a blank dashboard, open the browser console and run:
`localStorage.removeItem("applyTrackApplications")`
Then refresh and add your own records.
