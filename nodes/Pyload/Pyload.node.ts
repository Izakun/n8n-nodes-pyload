import {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
} from 'n8n-workflow';

export class Pyload implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'pyLoad',
		name: 'pyload',
		icon: { light: 'file:pyload.svg', dark: 'file:pyload.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Control your pyLoad download manager through its API',
		defaults: { name: 'pyLoad' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'pyloadApi', required: true }],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Get Downloads', value: 'getDownloads', action: 'Get active downloads' },
					{ name: 'Get Queue', value: 'getQueue', action: 'Get the download queue' },
					{ name: 'Get Server Status', value: 'getStatus', action: 'Get the server status' },
					{ name: 'Get Version', value: 'getVersion', action: 'Get the server version' },
				],
				default: 'getStatus',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		const METHOD_BY_OP: Record<string, string> = {
			getDownloads: 'statusDownloads',
			getQueue: 'getQueue',
			getStatus: 'statusServer',
			getVersion: 'getServerVersion',
		};

		for (let i = 0; i < items.length; i++) {
			try {
				const credentials = await this.getCredentials('pyloadApi', i);
				const baseURL = (credentials.baseUrl as string).replace(/\/+$/, '');
				const operation = this.getNodeParameter('operation', i) as string;

				const method = METHOD_BY_OP[operation];
				if (!method) {
					throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, {
						itemIndex: i,
					});
				}

				// pyLoad uses a login session cookie.
				const form = `username=${encodeURIComponent(credentials.username as string)}&password=${encodeURIComponent(credentials.password as string)}`;
				const login = await this.helpers.httpRequest({
					method: 'POST' as IHttpRequestMethods,
					baseURL,
					url: '/api/login',
					body: form,
					headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
					json: false,
					returnFullResponse: true,
				} as IHttpRequestOptions);

				const setCookie = login.headers['set-cookie'] as string[] | string | undefined;
				const cookie = (Array.isArray(setCookie) ? setCookie : [setCookie ?? ''])
					.map((c) => (c ?? '').split(';')[0])
					.filter(Boolean)
					.join('; ');

				const response = await this.helpers.httpRequest({
					method: 'POST' as IHttpRequestMethods,
					baseURL,
					url: `/api/${method}`,
					headers: { Cookie: cookie },
					json: true,
				} as IHttpRequestOptions);

				if (Array.isArray(response)) {
					for (const element of response) {
						returnData.push({ json: element as IDataObject, pairedItem: { item: i } });
					}
				} else {
					returnData.push({
						json: (typeof response === 'object' && response !== null
							? response
							: { result: response }) as IDataObject,
						pairedItem: { item: i },
					});
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
