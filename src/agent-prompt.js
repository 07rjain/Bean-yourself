import { APP_NAME } from './brand.js';

const chromeCli = 'npx --yes --package=chrome-devtools-mcp@1.15.0 chrome-devtools';

export function buildAgentPrompt({ siteUrl, pageUrl, tool, sessionId }) {
  const webMcpTool = tool?.slug.replaceAll('-', '_');
  const start = tool
    ? `Help me use ${APP_NAME}’s ${tool.name} at ${pageUrl}. Its WebMCP tool is ${webMcpTool}. If my task is missing inputs, ask only for what you need.`
    : `Use ${APP_NAME} at ${siteUrl} for the task I describe. If I paste this by itself, call find_tools with {"query":"JSON Formatter"}, then open_tool with {"slug":"json-formatter"}. Call json_formatter with ${JSON.stringify({ json: '{"b":2,"a":1}', sort_keys: true })} and show the sorted result in the editor.`;

  return [
    start,
    'Open the site in your existing browser connection and check whether it can list and execute WebMCP tools. If it supports page JavaScript, check document.modelContext ?? navigator.modelContext for getTools() and executeTool(). List tools with getTools(), then pass the returned tool object and argument object to executeTool().',
    'On the dashboard, use find_tools to get the tool slug and open_tool to open its workspace in the same tab. List tools again after navigation to find the workspace tool and its input schema. If I started on a specific tool page, list its tools directly. Use the registered schema to call the tool and confirm the result in the workspace.',
    `If the browser connection cannot execute WebMCP tools and you have shell access on my device, start a visible, temporary Chrome session with WebMCP enabled:\n${chromeCli} start --sessionId=${sessionId} --isolated --no-headless --chromeArg=--enable-features=WebMCP --categoryExperimentalWebmcp --no-usage-statistics --no-performance-crux --idleTimeout=30m`,
    `Use the same CLI prefix (${chromeCli}) and --sessionId=${sessionId} on every call. Use new_page to open the site or workspace, list_pages if you need the page ID, list_webmcp_tools <pageId> to inspect the schema, and execute_webmcp_tool <pageId> <toolName> --input '<JSON object>' to run it. Follow the normal permission prompts in this harness and leave the browser open so I can review the result.`,
    'If WebMCP is unavailable, use the page controls for ordinary tasks. If I ask to test or record native WebMCP, report which capability is missing. For files or credentials, ask me to use the controls in the workspace and leave sensitive inputs and outputs there. If you cannot run a browser here, give me the exact tool link and the steps to finish it.',
  ].join('\n\n');
}
