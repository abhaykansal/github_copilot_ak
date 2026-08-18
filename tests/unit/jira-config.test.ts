import test from 'node:test';
import assert from 'node:assert/strict';
import { loadJiraConfig } from '../../src/jira/jira-config.js';

test('loadJiraConfig normalizes the base URL', () => {
  const config = loadJiraConfig({ JIRA_BASE_URL: 'https://jira.example/', JIRA_EMAIL: 'a@b.test', JIRA_API_TOKEN: 'token' });
  assert.equal(config.baseUrl, 'https://jira.example');
});
