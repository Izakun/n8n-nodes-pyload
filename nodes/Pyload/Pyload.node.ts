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
	NodeOperationError,
	NodeConnectionTypes,
} from 'n8n-workflow';

function cookieHeader(headers: IDataObject): string {
	const raw = (headers ?? {})['set-cookie'];
	const arr = Array.isArray(raw) ? raw : raw ? [String(raw)] : [];
	return arr.map((c) => String(c).split(';')[0]).join('; ');
}

const form = (o: Record<string, string>) =>
	Object.entries(o)
		.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
		.join('&');

export class Pyload implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'PyLoad',
		name: 'pyload',
		icon: { light: 'file:pyload.svg', dark: 'file:pyload.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Query your pyLoad download manager through its API',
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
					{ name: 'Get Collector', value: 'getCollector', action: 'Get the link collector' },
					{ name: 'Get Config', value: 'getConfig', action: 'Get the configuration' },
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

		// pyLoad /api/<method> — all read methods are GET.
		const METHOD_BY_OP: Record<string, string> = {
			getCollector: 'getCollector',
			getConfig: 'getConfig',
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

				// pyload-ng auth: GET /login for a CSRF token + session cookie, POST the
				// login form, then reuse the resulting authenticated session cookie.
				const page = (await this.helpers.httpRequestWithAuthentication.call(this, 'pyloadApi', {
					method: 'GET',
					baseURL,
					url: '/login',
					returnFullResponse: true,
					json: false,
				} as IHttpRequestOptions)) as { body: string; headers: IDataObject };
				const csrf = /name="csrf_token"\s+value="([^"]+)"/.exec(String(page.body))?.[1] ?? '';
				const initialCookie = cookieHeader(page.headers);

				const auth = (await this.helpers.httpRequestWithAuthentication.call(this, 'pyloadApi', {
					method: 'POST',
					baseURL,
					url: '/login',
					headers: { Cookie: initialCookie, 'Content-Type': 'application/x-www-form-urlencoded' },
					body: form({
						do: 'login',
						csrf_token: csrf,
						username: credentials.username as string,
						password: credentials.password as string,
					}),
					followRedirect: false,
					maxRedirects: 0,
					ignoreHttpStatusErrors: true,
					returnFullResponse: true,
					json: false,
				} as IHttpRequestOptions)) as { headers: IDataObject };
				const cookie = cookieHeader(auth.headers) || initialCookie;

				const response = await this.helpers.httpRequestWithAuthentication.call(this, 'pyloadApi', {
					method: 'GET' as IHttpRequestMethods,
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
