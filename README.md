<img src="nodes/Pyload/pyload.svg" width="90" align="right" alt="PyLoad" />

# n8n-nodes-pyload

[![npm version](https://img.shields.io/npm/v/n8n-nodes-pyload.svg)](https://www.npmjs.com/package/n8n-nodes-pyload)
[![npm downloads](https://img.shields.io/npm/dm/n8n-nodes-pyload.svg)](https://www.npmjs.com/package/n8n-nodes-pyload)
[![License: MIT](https://img.shields.io/npm/l/n8n-nodes-pyload.svg)](./LICENSE)
[![n8n verified](https://img.shields.io/badge/n8n-verified%20community%20node-EA4B71)](https://docs.n8n.io/integrations/community-nodes/installation/verified-install/)

Community node for **n8n** to interact with **PyLoad**. It lets you automate
PyLoad directly from your n8n workflows using a secure stored credential.

> ✅ **Verified community node** — installable directly from the n8n node panel
> (self-hosted **and** n8n Cloud).

## Installation

This is a **verified** community node: in n8n click **+ (Add node)**, search for
**PyLoad**, and add it — no manual install needed.

<details>
<summary>Manual install (older n8n, or as an unverified package)</summary>

Go to **Settings → Community Nodes → Install** and enter `n8n-nodes-pyload`.
</details>

## Operations

| Operation | Description |
|---|---|
| **Get Collector** | Get the link collector |
| **Get Config** | Get the configuration |
| **Get Downloads** | Get active downloads |
| **Get Queue** | Get the download queue |
| **Get Server Status** | Get the server status |
| **Get Version** | Get the server version |

## Authentication

This node uses the **pyLoad API** credential. In n8n, go to **Credentials → New**, pick
**pyLoad API**, and fill in:

- **Base URL** — the address of your instance, e.g. `http://pyload:8000` (no trailing slash).
- **Username** — your account username.
- **Password** — your account password.

The node signs in with your username/password automatically on each run.

**Where to find it:** See the service documentation: https://docs.pyload.net/

The credential's **Test** button verifies the connection before you save.

## Usage

1. Add the **PyLoad** node to a workflow (after a trigger such as *When clicking 'Test workflow'* or a Schedule Trigger).
2. Select your **pyLoad API** credential.
3. Pick an **Operation** and run the workflow — the response is returned as JSON for the next node.

## Compatibility

Requires n8n **1.0** or newer. Built and linted with the official `@n8n/node-cli`, and
published to npm with a build-provenance attestation.

## Resources

- [PyLoad](https://docs.pyload.net/)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)

## License

[MIT](./LICENSE)
