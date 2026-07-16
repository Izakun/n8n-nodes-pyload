import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PyloadApi implements ICredentialType {
	name = 'pyloadApi';

	displayName = 'pyLoad API';

	icon = 'file:pyloadApi.svg' as const;

	documentationUrl = 'https://docs.pyload.net/';

	// Current pyLoad (pyload-ng) authenticates the /api/* endpoints with an API
	// key sent as X-API-Key (generated in the web UI, starts with "pl_"). The old
	// /api/login session flow is obsolete on recent builds.
	properties: INodeProperties[] = [
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'http://pyload:8000',
			required: true,
			description: 'Base URL of the pyLoad instance (e.g. http://pyload:8000). No trailing slash.',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'pyLoad API key (generated in the web UI, starts with "pl_")',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-API-Key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/api/getServerVersion',
		},
	};
}
