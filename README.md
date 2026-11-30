# Cypress E2E Framework

Browser end-to-end tests implemented with Cypress.

## Requirements

- Node.js
- npm

## Install and run

```powershell
npm ci
npm test
```

`npm test` starts the local fixture on `127.0.0.1:4173`, runs Cypress headlessly,
and stops the fixture afterward. The tests do not contact an external website
and use only the demo credentials in `cypress/fixtures/users.json`.

To open the interactive runner, start the fixture in one terminal and Cypress
in another:

```powershell
npm run start:fixture
npx cypress open
```

In the Cypress runner, select the `login.cy.js` spec. Close the fixture terminal
when finished. The local fixture implements login, invalid-login feedback,
session-gated secure-page access, and logout; it is a test demo, not an
authentication system for production use.