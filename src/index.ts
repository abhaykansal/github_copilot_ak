import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { JiraClient } from './jira/jira-client.js';
import { EpicService } from './jira/epic-service.js';
import { loadJiraConfig } from './jira/jira-config.js';

export { JiraClient, EpicService, loadJiraConfig };

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const config = loadJiraConfig();
  if (!config.epicKey) throw new Error('Set JIRA_EPIC_KEY before running the CLI.');
  const context = await new EpicService(new JiraClient(config)).getContext(config.epicKey);
  console.log(`${context.epic.key}: ${context.epic.fields.summary}`);
  console.log(`Child issues: ${context.children.length}`);
}
