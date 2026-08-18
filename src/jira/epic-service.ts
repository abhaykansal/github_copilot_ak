import type { JiraEpicContext, JiraIssue } from './jira-types.js';
import { JiraClient } from './jira-client.js';

export class EpicService {
  constructor(private readonly jira: JiraClient) {}

  getEpic(epicKey: string): Promise<JiraIssue> {
    return this.jira.getIssue(epicKey);
  }

  getChildIssues(epicKey: string) {
    return this.jira.search(`parent = ${epicKey} ORDER BY priority ASC`);
  }

  async getContext(epicKey: string): Promise<JiraEpicContext> {
    const [epic, childResponse] = await Promise.all([this.getEpic(epicKey), this.getChildIssues(epicKey)]);
    return { epic, children: childResponse.issues, fetchedAt: new Date().toISOString() };
  }
}
