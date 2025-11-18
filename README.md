# Questionnaire Prototype

React + Vite prototype for the tuition refund questionnaire. It consumes the public API at
`https://demotemma-thiernobalde95.pythonanywhere.com/api/questionaree/questions`, guides the user through a yes/no flow, adds a review step, and generates a PDF summary with the selected answers.

## Getting started

```bash
npm install
npm run dev
```

## Key features
- Material UI layout with progress indicator, transitions, and responsive design.
- Conditional explanation text for "Yes" responses.
- Review screen before export; skipping questions is allowed.
- jsPDF export that lists every question, the chosen response indicators, and conditional answers.
- Loading and error states for the remote API.
