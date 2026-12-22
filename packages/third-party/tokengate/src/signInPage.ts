const escaped = (text: string) => text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`)

/** The stand-in's sign-in page: an email to sign in as, sent back with the address that asked. */
export function signInPage(asking: string, issuer: string): Response {
  const page = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sign in</title>
<style>
  body { display: grid; min-height: 100dvh; margin: 0; place-items: center; font: 16px/1.5 system-ui, sans-serif; background: #f4f4f5; color: #18181b; }
  form { display: grid; gap: 12px; width: min(20rem, calc(100vw - 32px)); padding: 24px; border-radius: 12px; background: #fff; box-shadow: 0 1px 3px #0002; }
  h1 { margin: 0; font-size: 20px; }
  p { margin: 0; color: #52525b; font-size: 14px; }
  input, button { font: inherit; padding: 8px 12px; border-radius: 8px; border: 1px solid #d4d4d8; }
  button { border: 0; background: #18181b; color: #fff; cursor: pointer; }
</style>
<form method="post">
  <h1>Sign in</h1>
  <p>A stand-in provider at ${escaped(issuer)}: any email signs in.</p>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required autofocus value="editor@example.com">
  <input name="asking" type="hidden" value="${escaped(asking)}">
  <button>Sign in</button>
</form>
</html>
`
  return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
}
