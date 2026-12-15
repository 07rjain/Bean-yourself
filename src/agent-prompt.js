import { APP_NAME } from './brand.js';

export function buildAgentPrompt({ siteUrl, pageUrl, tool }) {
  const webMcpTool = tool?.slug.replaceAll('-', '_');
  const start = tool
    ? `Help me use ${APP_NAME}’s ${tool.name} at ${pageUrl}. Its WebMCP tool is ${webMcpTool}.`
    : `Use ${APP_NAME} at ${siteUrl} for the task I describe.`;

  return [
    start,
    `If I haven’t included a task, ask me “What would you like to do with ${APP_NAME}?” and wait for my reply before opening the site, connecting to a browser, or running any tools. If I’ve already included a task, proceed and ask only for any missing inputs you need.`,
    'If you have a configured WebMCP-capable browser connector (such as chrome-devtools or Playwright MCP), open the URL with it directly unless I ask you to use a specific browser or my existing profile. If I name a specific browser or ask to stay in my existing profile, use that browser and ask before switching browsers, starting a separate session, or changing browser settings.',
    'In that browser, check whether you can both list and execute native WebMCP tools. Use the connector’s native WebMCP commands first (such as list_webmcp_tools and execute_webmcp_tool, or exposed webmcp_* tools). If it exposes page JavaScript instead, look for getTools() and executeTool() on document.modelContext ?? navigator.modelContext, call getTools(), and pass the returned tool object and an argument object to executeTool(). On the dashboard, use find_tools to get the tool slug and open_tool to open its workspace in the same tab. List tools again after navigation (if the connector does not refresh dynamically after open_tool, take a fresh snapshot or navigate directly to the returned tool URL), inspect the registered input schema, and confirm the result in the workspace. On a specific tool page, list its tools directly.',
    'If WebMCP is unavailable in the browser, use its page controls for ordinary tasks. If I ask for native WebMCP only or ask to test or record native WebMCP, stop and report what you observed—distinguishing a missing browser API, missing connector WebMCP support, and a connector that cannot access the chosen browser. If an external agent lacks WebMCP tools, suggest configuring chrome-devtools-mcp@latest with --categoryExperimentalWebmcp (plus --autoConnect and chrome://inspect/#remote-debugging to attach to an already-open Chrome; add --enable-features=WebMCP only on browsers outside Chrome’s Origin Trial), and ask before editing any MCP config. If you cannot control any browser, give me the exact tool link and steps to finish there.',
    'Only if I ask to report a bug, request a new tool, or file an issue, call raise_issue with kind (bug, tool_request, or general), title, description, and an optional public reference_url. Omit private details. On needs_review, stop and leave the draft for me to review and submit on GitHub.',
    'For files or credentials, ask me to use the controls in the workspace and leave sensitive inputs and outputs there. Leave the workspace open so I can review the result.',
  ].join('\n\n');
}
