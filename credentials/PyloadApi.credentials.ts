import { ICredentialType, INodeProperties } from 'n8n-workflow';

export class PyloadApi implements ICredentialType {
	name = 'pyloadApi';

	displayName = 'pyLoad API';

	icon = 'file:pyloadApi.svg' as const;

	documentationUrl = 'https://docs.pyload.net/';

	// pyLoad uses a login session cookie: the node authenticates with
	// username/password and reuses the session, so no generic authenticate block.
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
			displayName: 'Username',
			name: 'username',
			type: 'string',
			default: '',
			required: true,
			description: 'pyLoad username',
		},
		{
			displayName: 'Password',
			name: 'password',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'pyLoad password',
		},
	];
}
