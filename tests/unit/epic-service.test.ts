import test from 'node:test';
import assert from 'node:assert/strict';
import { EpicService } from '../../src/jira/epic-service.js';
import type { JiraIssue } from '../../src/jira/jira-types.js';

test('EpicService retrieves an epic and its child issues as context', async () => {
  const epic: JiraIssue = { id: '1', key: 'CAP-1', fields: { summary: 'Capstone Epic' } };
  const child: JiraIssue = { id: '2', key: 'CAP-2', fields: { summary: 'Child issue' } };
  const calls: string[] = [];
  const service = new EpicService({
    getIssue: async (key: string) => {
      calls.push(`issue:${key}`);
      return epic;
    },
    search: async (jql: string) => {
      calls.push(`search:${jql}`);
      return { issues: [child], startAt: 0, maxResults: 50, total: 1 };
    }
  } as never);

  const context = await service.getContext('CAP-1');

  assert.equal(context.epic.key, 'CAP-1');
  assert.deepEqual(context.children, [child]);
  assert.equal(calls.length, 2);
  assert.ok(calls.some((call) => call.includes('issue:CAP-1')));
  assert.ok(calls.some((call) => call.includes('parent = CAP-1')));
  assert.ok(context.fetchedAt);
});