import 'dotenv/config';

export interface JiraConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
  projectKey?: string;
  epicKey?: string;
}

export function loadJiraConfig(env: NodeJS.ProcessEnv = process.env): JiraConfig {
  const required = ['JIRA_BASE_URL', 'JIRA_EMAIL', 'JIRA_API_TOKEN'] as const;
  for (const key of required) {
    if (!env[key]) throw new Error(`Missing required environment variable: ${key}`);
  }
  return {
    baseUrl: env.JIRA_BASE_URL!.replace(/\/$/, ''),
    email: env.JIRA_EMAIL!,
    apiToken: env.JIRA_API_TOKEN!,
    projectKey: env.JIRA_PROJECT_KEY,
    epicKey: env.JIRA_EPIC_KEY
  };
}
