---
trigger: always_on
description: What to tell the developer when Fabric's tools are missing or a call to them is refused for sign-in.
---

# When Fabric is not signed in

Fabric's tools belong to an MCP server listed as `anthara_fabric` (it came with the repository) or `anthara-fabric` (it was added by hand). When that server lists no tools, or a call to it is refused because it is not signed in, do not retry the call and do not work around it. Tell the developer that nothing was recorded in Fabric, and give them these steps:

1. In the Antigravity CLI, type `/mcp`, choose the Fabric server, choose **Authenticate**, and finish the sign-in in the browser. In the Antigravity IDE or App, open the MCP servers page, choose the Fabric server and sign in there. Each app keeps its own sign-in.
2. Start a new conversation. A conversation that was already open does not pick up the sign-in.
3. Ask for the review again.

There is a second sign-in, for the plugin's hooks, which record the work in Fabric. The plugin stops a prompt until both sign-ins are done and shows the developer the steps itself, so you will not normally be asked about it. If they ask how to sign the hooks in again, give them this command to run from the plugin folder: `node ./scripts/sign-in.mjs`.

When neither Fabric server is in the list of MCP servers, this repository does not carry the plugin's `mcp_config.json` and the setup step has not been run: run `node ./scripts/setup.mjs` from the plugin folder first.
