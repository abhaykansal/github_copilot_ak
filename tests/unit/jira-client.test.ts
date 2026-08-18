import test from 'node:test';
import assert from 'node:assert/strict';
import { JiraClient } from '../../src/jira/jira-client.js';

test('JiraClient sends authenticated issue requests', async () => {
  let request: Request | undefined;
  const client = new JiraClient({ baseUrl: 'https://jira.example', email: 'a@b.test', apiToken: 'token' }, async (input, init) => {
    request = new Request(input, init);
    return new Response(JSON.stringify({ id: '1', key: 'CAP-1', fields: { summary: 'Epic' } }), { status: 200 });
  });
  await client.getIssue('CAP-1');
  assert.equal(request?.url, 'https://jira.example/rest/api/3/issue/CAP-1');
  assert.match(request?.headers.get('authorization') ?? '', /^Basic /);
});

test('JiraClient searches through the enhanced JQL endpoint', async () => {
  let request: Request | undefined;
  const client = new JiraClient({ baseUrl: 'https://jira.example', email: 'a@b.test', apiToken: 'token' }, async (input, init) => {
    request = new Request(input, init);
    return new Response(JSON.stringify({ issues: [], isLast: true }), { status: 200 });
  });

  await client.search('parent = SCRUM-8 ORDER BY priority ASC');

  assert.equal(new URL(request?.url ?? '').pathname, '/rest/api/3/search/jql');
  assert.equal(new URL(request?.url ?? '').searchParams.get('jql'), 'parent = SCRUM-8 ORDER BY priority ASC');
  assert.equal(request?.method, 'GET');
});
