// Submit only explicitly supplied changed URLs to the live production host.
// The key is a public ownership-verification token, not a credential.
const origin = 'https://react-lookup-select.vercel.app';
const key = '4a51a6c5c97347a98b8f82b7b2557bd3';
const keyLocation = origin + '/' + key + '.txt';
const args = process.argv.slice(2);
if (!args.length) throw new Error('Supply changed paths: npm run indexnow -- /docs/data-sources/');

const urlList = [...new Set(args.map(path => {
  const url = new URL(path, origin);
  if (url.origin !== origin || url.search || url.hash) throw new Error('Only canonical production URLs are allowed.');
  return url.href;
}))];

const verification = await fetch(keyLocation, { redirect: 'error' });
if (!verification.ok || (await verification.text()).trim() !== key) {
  throw new Error('Publish the ownership file to production before submitting.');
}
const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(origin).host, key, keyLocation, urlList }),
});
console.log('IndexNow:', response.status, await response.text());
if (![200, 202].includes(response.status)) process.exitCode = 1;
