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

	properties: INodeProperties[] = [
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'http://pyload:8000',
			required: true,
			description: 'Base URL of the pyLoad web UI (e.g. http://pyload:8000). No trailing slash.',
		},
		{
			displayName: 'Username',
			name: 'username',
			type: 'string',
			default: 'pyload',
			required: true,
			description: 'pyLoad web UI username',
		},
		{
			displayName: 'Password',
			name: 'password',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'pyLoad web UI password',
		},
	];

	// pyLoad (pyload-ng) authenticates its /api/* endpoints with a session cookie
	// obtained from the CSRF-protected web login; the node performs that flow, so
	// there is no static header to inject here.
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {},
	};

	test: ICredentialTestRequest = {
		request: {
			method: 'GET',
			baseURL: '={{$credentials.baseUrl}}',
			url: '/login',
		},
	};
}
