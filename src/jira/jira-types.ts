export interface JiraIssueFields {
  summary: string;
  description?: unknown;
  issuetype?: { name: string };
  status?: { name: string };
  [key: string]: unknown;
}

export interface JiraIssue {
  id: string;
  key: string;
  fields: JiraIssueFields;
}

export interface JiraSearchResponse {
  issues: JiraIssue[];
  startAt?: number;
  maxResults?: number;
  total?: number;
  nextPageToken?: string;
  isLast?: boolean;
}

export interface JiraEpicContext {
  epic: JiraIssue;
  children: JiraIssue[];
  fetchedAt: string;
}
