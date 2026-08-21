describe('Login Page — the-internet.herokuapp.com', () => {

  beforeEach(() => {
    cy.visit('https://the-internet.herokuapp.com/login');
    cy.fixture('users').as('users');
  });

  it('logs in successfully with valid credentials', function () {
    cy.login(this.users.validUser.username,
              this.users.validUser.password);

    cy.url().should('include', '/secure');
    cy.get('.flash.success')
      .should('be.visible')
      .and('contain', 'You logged into a secure area!');
  });

  it('shows an error with invalid credentials', function () {
    cy.login(this.users.invalidUser.username,
              this.users.invalidUser.password);

    cy.get('.flash.error')
      .should('be.visible')
      .and('contain', 'Your username is invalid!');
  });

  it('logs out successfully after logging in', function () {
    cy.login(this.users.validUser.username,
              this.users.validUser.password);
    cy.get('a[href="/logout"]').click();

    cy.url().should('include', '/login');
    cy.get('.flash.success')
      .should('contain', 'You logged out of the secure area!');
  });

});