import type { JiraIssue, JiraSearchResponse } from './jira-types.js';
import type { JiraConfig } from './jira-config.js';

export class JiraClient {
  constructor(private readonly config: JiraConfig, private readonly fetcher = fetch) {}

  async getIssue(issueKey: string): Promise<JiraIssue> {
    return this.request<JiraIssue>(`/rest/api/3/issue/${encodeURIComponent(issueKey)}`);
  }

  async search(jql: string, maxResults = 50): Promise<JiraSearchResponse> {
    const params = new URLSearchParams({
      jql,
      maxResults: String(maxResults),
      fields: 'summary,description,issuetype,status'
    });
    return this.request<JiraSearchResponse>(`/rest/api/3/search/jql?${params.toString()}`);
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await this.fetcher(`${this.config.baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${this.config.email}:${this.config.apiToken}`).toString('base64')}`,
        ...init.headers
      }
    });
    if (!response.ok) throw new Error(`Jira request failed (${response.status}): ${await response.text()}`);
    return response.json() as Promise<T>;
  }
}
