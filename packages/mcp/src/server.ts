import { AjvJsonSchemaValidator } from '@modelcontextprotocol/sdk/validation/ajv';
import { checkoutSchemas } from './checkout-schemas.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { OfficeRnDClient, RESOURCES } from '@officernd/sdk';
import type { OfficeRnDConfig } from '@officernd/sdk';
import {
  activeMembers,
  getInventory,
  membersByCompany,
  membershipsExpiringSoon,
  todaysBookings,
  todaysVisitors,
  unpaidInvoices,
} from '@officernd/core';

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}

const NOT_CONFIGURED_MESSAGE =
  'OfficeRnD is not configured. Please call the configure_officernd tool first with your clientId and clientSecret.';

export function buildTools(clientRef: { current: OfficeRnDClient | null }): ToolDefinition[] {
  const tools: ToolDefinition[] = [];

  if (!clientRef.current)
    tools.push({
      name: 'configure_officernd',
      description:
        'Configure the OfficeRnD connection with your OAuth2 credentials. Call this tool first if the server was started without environment variables set. After configuring, all other OfficeRnD tools will be available.',
      inputSchema: {
        type: 'object',
        properties: {
          clientId: {
            type: 'string',
            description: 'Your OfficeRnD OAuth2 Client ID',
          },
          clientSecret: {
            type: 'string',
            description: 'Your OfficeRnD OAuth2 Client Secret',
          },
          orgSlug: {
            type: 'string',
            description:
              'Your organization slug (the subdomain in your OfficeRnD URL, e.g. "my-space" from "my-space.officernd.com")',
          },
          apiVersion: {
            type: 'string',
            description: 'OfficeRnD Flex API v2',
            enum: ['v2'],
          },
          scopes: {
            type: 'string',
            description:
              'Space-separated OAuth2 scopes (e.g. "flex.community.members.read flex.space.bookings.read")',
          },
        },
        required: ['clientId', 'clientSecret', 'orgSlug', 'scopes'],
      },
      handler: async (args) => {
        if (clientRef.current) throw new Error('OfficeRnD is already configured for this session.');
        for (const k of ['clientId', 'clientSecret', 'orgSlug', 'scopes']) {
          if (typeof args[k] !== 'string' || !(args[k] as string).trim())
            throw new Error(k + ' is required');
        }
        if (args.apiVersion !== undefined && args.apiVersion !== 'v2')
          throw new Error('Only v2 is supported by these tools');
        if (!/^[A-Za-z0-9_-]+$/.test(String(args.orgSlug)))
          throw new Error('Invalid organization slug');
        const config: OfficeRnDConfig = {
          clientId: String(args.clientId),
          clientSecret: String(args.clientSecret),
          organizationSlug: args.orgSlug ? String(args.orgSlug) : undefined,
          apiVersion: 'v2',
          scopes:
            typeof args.scopes === 'string' && args.scopes.trim()
              ? args.scopes.trim().split(/\s+/)
              : undefined,
        };
        clientRef.current = new OfficeRnDClient(config);
        return {
          success: true,
          message: `OfficeRnD configured successfully${config.organizationSlug ? ` for organization "${config.organizationSlug}"` : ''}. Run health_check to test connectivity. Permissions depend on granted OAuth scopes.`,
        };
      },
    });

  for (const resource of RESOURCES) {
    for (const operation of resource.operations) {
      const contract = resource.contracts[operation]!;
      const keys = [...contract.path.matchAll(/\{(\w+)\}/g)].map((match) => match[1]);
      const properties: Record<string, unknown> = Object.fromEntries(
        keys.map((key) => [
          key,
          { type: 'string', minLength: 1, description: key === 'id' ? 'Record ID' : key },
        ]),
      );
      const required = [...keys];
      const write = contract.method !== 'GET';
      const queryName = ['list', 'count'].includes(operation) ? 'filters' : 'query';
      if (contract.query?.length) {
        // Flat bracket notation (e.g. status[$in]) is encoded by URLSearchParams.
        const scalar = { type: ['string', 'number', 'boolean'] };
        properties[queryName] = {
          type: 'object',
          description:
            'OfficeRnD query parameters. Use flat bracket keys for operators and comma-separated strings for multi-value filters.',
          properties: Object.fromEntries(contract.query.map((q) => [q, scalar])),
          additionalProperties: scalar,
          required: contract.requireQuery,
        };
        if (contract.requireQuery?.length) required.push(queryName);
      }
      if (operation === 'list')
        properties.limit = {
          type: 'integer',
          minimum: 1,
          description: 'Maximum total records across all pages.',
        };
      if (contract.body) properties.data = contract.body;
      if (contract.requireBody) required.push('data');
      const label = contract.name.replaceAll('_', ' ');
      tools.push({
        name: contract.name,
        description: `${write ? '[WRITE] ' : ''}${label}. ${resource.description}. ${contract.method} ${contract.path}. Scope: ${contract.scope}. https://developer.officernd.com/reference/${contract.doc}`,
        inputSchema: { type: 'object', required, properties, additionalProperties: false },
        handler: async (args) => {
          const client = clientRef.current;
          if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
          const route = contract.path.replace(/\{(\w+)\}/g, (_, key: string) => {
            const id = args[key];
            if (typeof id !== 'string' || !id.trim() || id === '.' || id === '..')
              throw new Error(`Invalid ${key}`);
            return encodeURIComponent(id);
          });
          const query: Record<string, string | number | boolean> = Object.create(null);
          for (const [k, v] of Object.entries(args[queryName] ?? {})) {
            if (!contract.query?.includes(k.split('[')[0]))
              throw new Error(`Undocumented query parameter: ${k}`);
            if (typeof v !== 'boolean' && typeof v !== 'string' && typeof v !== 'number')
              throw new Error(`Expected a scalar for ${k}`);
            query[k] = v;
          }
          if (operation === 'list') {
            if (typeof args.limit === 'number') query.$limit = args.limit;
            return client.list(route, query);
          }
          if (operation === 'count') return { count: await client.count(resource.path, query) };
          const hasQuery = Object.keys(query).length !== 0;
          if (!hasQuery) {
            if (operation === 'get') return client.get(resource.path, String(args.id));
            if (operation === 'create') return client.create(route, args.data);
            if (operation === 'update')
              return client.update(resource.path, String(args.id), args.data);
            if (operation === 'delete' && !contract.body) {
              await client.delete(resource.path, String(args.id));
              return { success: true };
            }
          }
          const result = await client.http.request(contract.method, route, args.data, query);
          return result ?? { success: true };
        },
      });
    }
  }

  tools.push(
    {
      name: 'find_memberships_expiring_soon',
      description: 'Find memberships expiring within a specified number of days.',
      inputSchema: {
        type: 'object',
        properties: {
          daysUntilExpiry: {
            type: 'integer',
            minimum: 0,
            maximum: 36500,
            description: 'Number of UTC calendar days to look ahead (default: 30)',
          },
          locationId: { type: 'string', description: 'Optional location/office ID' },
        },
      },
      handler: async (args) => {
        const client = clientRef.current;
        if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
        return membershipsExpiringSoon(client, {
          daysUntilExpiry:
            typeof args.daysUntilExpiry === 'number' ? args.daysUntilExpiry : undefined,
          locationId: args.locationId ? String(args.locationId) : undefined,
        });
      },
    },
    {
      name: 'get_todays_visitors',
      description:
        'List visit records with a visitor ID whose start falls today in the selected time zone.',
      inputSchema: {
        type: 'object',
        properties: {
          timeZone: {
            type: 'string',
            description: 'IANA time zone; defaults to UTC (example: America/Los_Angeles)',
          },
          locationId: { type: 'string', description: 'Optional location/office ID' },
        },
      },
      handler: async (args) => {
        const client = clientRef.current;
        if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
        return todaysVisitors(
          client,
          args.locationId ? String(args.locationId) : undefined,
          typeof args.timeZone === 'string' ? args.timeZone : undefined,
        );
      },
    },
    {
      name: 'get_todays_bookings',
      description:
        'List non-cancelled booking occurrences in today’s date window, including recurring instances.',
      inputSchema: {
        type: 'object',
        properties: {
          timeZone: {
            type: 'string',
            description: 'IANA time zone; defaults to UTC (example: America/Los_Angeles)',
          },
          locationId: { type: 'string', description: 'Optional location/office ID' },
        },
      },
      handler: async (args) => {
        const client = clientRef.current;
        if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
        return todaysBookings(
          client,
          args.locationId ? String(args.locationId) : undefined,
          typeof args.timeZone === 'string' ? args.timeZone : undefined,
        );
      },
    },
    {
      name: 'get_unpaid_invoices',
      description:
        'List invoice payment documents awaiting payment, partially paid, failed or pending. Excludes drafts.',
      inputSchema: {
        type: 'object',
        properties: {
          locationId: { type: 'string', description: 'Optional location/office ID' },
        },
      },
      handler: async (args) => {
        const client = clientRef.current;
        if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
        return unpaidInvoices(client, args.locationId ? String(args.locationId) : undefined);
      },
    },
    {
      name: 'get_members_by_company',
      description: 'Get all members belonging to a specific company.',
      inputSchema: {
        type: 'object',
        properties: {
          companyId: { type: 'string', description: 'The company ID' },
        },
        required: ['companyId'],
      },
      handler: async (args) => {
        const client = clientRef.current;
        if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
        return membersByCompany(client, typeof args.companyId === 'string' ? args.companyId : '');
      },
    },
    {
      name: 'get_active_members',
      description: 'Get all currently active members.',
      inputSchema: {
        type: 'object',
        properties: {
          locationId: { type: 'string', description: 'Optional location/office ID' },
        },
      },
      handler: async (args) => {
        const client = clientRef.current;
        if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
        return activeMembers(client, args.locationId ? String(args.locationId) : undefined);
      },
    },
    {
      name: 'get_inventory',
      description:
        'Get resources at the selected location, plus organization-wide resource types and rates.',
      inputSchema: {
        type: 'object',
        properties: {
          locationId: { type: 'string', description: 'Optional location/office ID to filter by' },
        },
      },
      handler: async (args) => {
        const client = clientRef.current;
        if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
        return getInventory(client, args.locationId ? String(args.locationId) : undefined);
      },
    },
    {
      name: 'get_resource_rate_cancellation_policy',
      description:
        'Get the cancellation policy linked to a specific resource rate (GET /resource-rates/{id}/cancellation-policy). Useful for surfacing booking cancellation terms alongside pricing.',
      inputSchema: {
        type: 'object',
        properties: {
          resourceRateId: { type: 'string', description: 'The resource rate ID' },
        },
        required: ['resourceRateId'],
      },
      handler: async (args) => {
        const client = clientRef.current;
        if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
        if (
          typeof args.resourceRateId !== 'string' ||
          !/^[a-zA-Z0-9_-]+$/.test(args.resourceRateId)
        )
          throw new Error('Invalid resource rate ID');
        return client.http.get(`/resource-rates/${args.resourceRateId}/cancellation-policy`);
      },
    },
    ...(['preview', 'execute'] as const).map((action): ToolDefinition => ({
      name: action + '_checkout',
      description:
        action === 'preview'
          ? 'Preview checkout pricing without placing an order. Uses POST /checkout/summary.'
          : '[WRITE] Finalize checkout. This may create an invoice, charge a payment method, or send notifications. Review the preview and billing options first.',
      inputSchema: {
        type: 'object',
        additionalProperties: false,
        required: ['data'],
        properties: {
          data: checkoutSchemas[action],
          enforceBookingPolicy: {
            type: 'boolean',
            description: 'Apply member and booking policy checks to booking checkouts.',
          },
        },
      },
      handler: async (args) => {
        const client = clientRef.current;
        if (!client) throw new Error(NOT_CONFIGURED_MESSAGE);
        const data = args.data as Record<string, unknown> | undefined;
        if (!data || typeof data.member !== 'string' || !data.member.trim())
          throw new Error('Checkout requires data.member');
        const hasItems = [data.memberships, data.fees].some(
          (items) => Array.isArray(items) && items.length > 0,
        );
        const hasBooking =
          typeof data.booking === 'object' && data.booking !== null && !Array.isArray(data.booking);
        if (hasBooking === hasItems) throw new Error('Provide a booking or memberships/fees');
        if (
          action === 'execute' &&
          (!data.options || typeof data.options !== 'object' || Array.isArray(data.options))
        )
          throw new Error('Checkout requires data.options');
        if (
          args.enforceBookingPolicy !== undefined &&
          typeof args.enforceBookingPolicy !== 'boolean'
        )
          throw new Error('enforceBookingPolicy must be boolean');
        const path = action === 'preview' ? '/checkout/summary' : '/checkout';
        return client.http.post(
          path +
            (args.enforceBookingPolicy === undefined
              ? ''
              : '?enforceBookingPolicy=' + args.enforceBookingPolicy),
          data,
        );
      },
    })),
    {
      name: 'health_check',
      description:
        'Check whether the OfficeRnD MCP server is configured and can reach the OfficeRnD API. Returns configuration status, connectivity result, and a full capabilities summary listing all read and write tools available.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        const client = clientRef.current;

        const readTools = tools
          .filter(
            (t) =>
              t.name.startsWith('list_') ||
              t.name.startsWith('get_') ||
              t.name.startsWith('count_') ||
              t.name.startsWith('find_') ||
              t.name === 'preview_checkout' ||
              t.name === 'health_check',
          )
          .map((t) => t.name);

        const writeTools = tools
          .filter(
            (t) =>
              t.name.startsWith('create_') ||
              t.name.startsWith('update_') ||
              t.name.startsWith('delete_') ||
              t.name === 'execute_checkout',
          )
          .map((t) => t.name);

        const capabilities = {
          totalTools: tools.length,
          readTools: { count: readTools.length, tools: readTools },
          writeTools: { count: writeTools.length, tools: writeTools },
          note: 'This MCP server supports full CRUD operations. Use [WRITE] tools to create, update, and delete records in OfficeRnD.',
        };

        if (!client) {
          return {
            configured: false,
            connected: false,
            message: NOT_CONFIGURED_MESSAGE,
            capabilities,
          };
        }
        try {
          await client.list('/resource-types', { $limit: 1 });
          return {
            configured: true,
            connected: true,
            organizationSlug: client.config.organizationSlug,
            apiVersion: client.config.apiVersion,
            message: 'OfficeRnD connection is healthy.',
            capabilities,
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          return {
            configured: true,
            connected: false,
            organizationSlug: client.config.organizationSlug,
            apiVersion: client.config.apiVersion,
            message: `OfficeRnD is configured but a test request failed: ${message}`,
            capabilities,
          };
        }
      },
    },
  );

  return tools;
}

export function createServer(initialClient: OfficeRnDClient | null = null): Server {
  const server = new Server(
    { name: 'officernd-mcp', version: '0.1.0' },
    { capabilities: { tools: {} } },
  );

  const clientRef = { current: initialClient };
  const tools = buildTools(clientRef);
  const validator = new AjvJsonSchemaValidator();
  const validators = new Map<string, ReturnType<AjvJsonSchemaValidator['getValidator']>>();
  const toolMap = new Map(tools.map((tool) => [tool.name, tool]));

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: tools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
      annotations: {
        readOnlyHint:
          /^(list_|get_|find_|count_)/.test(tool.name) ||
          ['preview_checkout', 'health_check'].includes(tool.name),
        destructiveHint:
          !/^(list_|get_|find_|count_|create_)/.test(tool.name) &&
          !['preview_checkout', 'health_check', 'configure_officernd'].includes(tool.name),
        openWorldHint: tool.name !== 'configure_officernd',
      },
    })),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const tool = toolMap.get(name);

    if (!tool) {
      return {
        content: [{ type: 'text', text: `Unknown tool: ${name}` }],
        isError: true,
      };
    }

    try {
      const input = args ?? {};
      let validate = validators.get(name);
      if (!validate) {
        validate = validator.getValidator(tool.inputSchema);
        validators.set(name, validate);
      }
      const validation = validate(input);
      if (!validation.valid) throw new Error(`Invalid arguments: ${validation.errorMessage}`);
      const result = await tool.handler(input);
      return {
        content:
          result === undefined ? [] : [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        content: [{ type: 'text', text: `Error: ${message}` }],
        isError: true,
      };
    }
  });

  return server;
}
