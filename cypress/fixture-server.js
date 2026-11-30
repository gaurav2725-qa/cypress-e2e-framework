const http = require('node:http');
const { URL } = require('node:url');

const host = '127.0.0.1';
const port = 4173;
const validUsername = 'tomsmith';
const validPassword = 'SuperSecretPassword!';

function page(title, content) {
  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>${title}</title></head>
  <body><main>${content}</main></body>
</html>`;
}

function loginPage(url) {
  const message = url.searchParams.has('error')
    ? '<p class="flash error">Your username is invalid!</p>'
    : url.searchParams.has('logout')
      ? '<p class="flash success">You logged out of the secure area!</p>'
      : '';
  return page('Login', `${message}
    <h1>Login Page</h1>
    <form action="/login" method="post">
      <label for="username">Username</label>
      <input id="username" name="username" autocomplete="username">
      <label for="password">Password</label>
      <input id="password" name="password" type="password" autocomplete="current-password">
      <button type="submit">Login</button>
    </form>`);
}

function createFixtureServer() {
  return http.createServer((request, response) => {
    const url = new URL(request.url, `http://${host}:${port}`);
    const authenticated = /(?:^|;\s*)qa-session=1(?:;|$)/
      .test(request.headers.cookie || '');

    if (request.method === 'GET' && url.pathname === '/login') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(loginPage(url));
      return;
    }

    if (request.method === 'POST' && url.pathname === '/login') {
      let body = '';
      request.setEncoding('utf8');
      request.on('data', (chunk) => {
        body += chunk;
        if (body.length > 8192) {
          request.destroy();
        }
      });
      request.on('end', () => {
        const form = new URLSearchParams(body);
        const valid = form.get('username') === validUsername
          && form.get('password') === validPassword;
        response.writeHead(302, {
          Location: valid ? '/secure' : '/login?error=1',
          ...(valid ? { 'Set-Cookie': 'qa-session=1; HttpOnly; SameSite=Lax; Path=/' } : {}),
        });
        response.end();
      });
      return;
    }

    if (request.method === 'GET' && url.pathname === '/secure') {
      if (!authenticated) {
        response.writeHead(302, { Location: '/login' });
        response.end();
        return;
      }
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(page('Secure Area', `<h1>Secure Area</h1>
        <p class="flash success">You logged into a secure area!</p>
        <a href="/logout">Logout</a>`));
      return;
    }

    if (request.method === 'GET' && url.pathname === '/logout') {
      response.writeHead(302, {
        Location: '/login?logout=1',
        'Set-Cookie': 'qa-session=; Max-Age=0; HttpOnly; SameSite=Lax; Path=/',
      });
      response.end();
      return;
    }

    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  });
}

if (require.main === module) {
  const server = createFixtureServer();
  server.listen(port, host, () => {
    process.stdout.write(`Local Cypress fixture listening at http://${host}:${port}\n`);
  });
  server.on('error', (error) => {
    process.stderr.write(`Could not start local Cypress fixture: ${error.message}\n`);
    process.exitCode = 1;
  });
}

module.exports = { createFixtureServer };
