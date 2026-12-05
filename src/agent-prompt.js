import { APP_NAME } from './brand.js';

export function buildAgentPrompt({ siteUrl, pageUrl, tool }) {
  const webMcpTool = tool?.slug.replaceAll('-', '_');
  const start = tool
    ? `Help me use ${APP_NAME}’s ${tool.name} at ${pageUrl}. Its WebMCP tool is ${webMcpTool}. If my task is missing inputs, ask only for what you need.`
    : `Use ${APP_NAME} at ${siteUrl} for the task I describe.`;

  return [
    start,
    'Use the browser I name. If I do not name one, use my device’s system default browser via the operating system’s normal link opener. Before using a browser connector, confirm it controls that same browser and profile without starting a separate session. Ask me and wait for explicit approval before opening a different browser, launching a separate browser session or profile, or changing browser settings. This applies even if the connector or WebMCP is unavailable.',
    'In the selected browser, check whether you can both list and execute native WebMCP tools. Use the connector’s native WebMCP commands if available. If it exposes page JavaScript, look for getTools() and executeTool() on document.modelContext ?? navigator.modelContext. Call getTools(), then pass the returned tool object and an argument object to executeTool(). On the dashboard, use find_tools to get the tool slug and open_tool to open its workspace in the same tab. List tools again after navigation, inspect the registered input schema, and confirm the result in the workspace. On a specific tool page, list its tools directly.',
    'If WebMCP is unavailable in the selected browser, use that browser’s page controls for ordinary tasks. If I ask for native WebMCP only or ask to test or record native WebMCP, stop and tell me which capability is missing. If you cannot control the selected browser at all, give me the exact tool link and steps to finish there.',
    !tool && `If I paste this by itself, demo JSON Formatter. With native WebMCP, call find_tools with {"query":"JSON Formatter"}, open_tool with {"slug":"json-formatter"}, and json_formatter with ${JSON.stringify({ json: '{"b":2,"a":1}', sort_keys: true })}. With page controls, open JSON Formatter, paste {"b":2,"a":1}, enable Sort keys alphabetically, and choose Beautify. Show the sorted result in the editor.`,
    'For files or credentials, ask me to use the controls in the workspace and leave sensitive inputs and outputs there. Leave the workspace open so I can review the result.',
  ].filter(Boolean).join('\n\n');
}
