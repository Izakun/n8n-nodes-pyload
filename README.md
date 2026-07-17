# n8n-nodes-pyload

[![npm version](https://img.shields.io/npm/v/n8n-nodes-pyload.svg)](https://www.npmjs.com/package/n8n-nodes-pyload)

n8n community node for [pyLoad](https://pyload.net/) — the download manager — via its API.

Install via **Settings -> Community Nodes -> Install** -> `n8n-nodes-pyload`.

## Operations
- Get Server Status / Version / Queue / Downloads

## Credentials
Configure the base URL and authentication in the **pyLoad API** credential.

## Usage example

Read the server status:

1. Add the node after a trigger (e.g. *When clicking 'Test workflow'*).
2. Select your credential.
3. **Get Server Status**.
4. Execute the node — example output:

```json
{ "pause": false, "active": 1, "queue": 3, "speed": 2097152 }
```

## Disclaimer
Not affiliated with or endorsed by the respective project.
