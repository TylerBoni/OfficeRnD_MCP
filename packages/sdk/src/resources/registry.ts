// Flex API v2 routes. Each operation links to its source OpenAPI definition.
export type Operation = 'list' | 'get' | 'create' | 'update' | 'delete' | 'count';
export interface Contract {
  name: string;
  method: string;
  path: string;
  scope: string;
  doc: string;
  body?: Record<string, unknown>;
  requireBody?: boolean;
  query?: string[];
  requireQuery?: string[];
}
export interface ResourceDef {
  name: string;
  path: string;
  description: string;
  operations: Operation[];
  contracts: Partial<Record<Operation, Contract>>;
}
export const RESOURCES: ResourceDef[] = [
  {
    name: 'member',
    path: '/members',
    description: 'Coworking space members',
    operations: ['list', 'get', 'create', 'update', 'delete', 'count'],
    contracts: {
      list: {
        method: 'GET',
        path: '/members',
        scope: 'flex.community.members.read',
        doc: 'memberscontroller_getitems_apiv2',
        name: 'list_members',
        query: [
          '_id',
          'name',
          'email',
          'location',
          'company',
          'status',
          'isBillingPerson',
          'createdAt',
          'modifiedAt',
          'properties',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
          '$sort',
        ],
      },
      get: {
        method: 'GET',
        path: '/members/{id}',
        scope: 'flex.community.members.read',
        doc: 'memberscontroller_getitem_apiv2',
        name: 'get_member',
      },
      create: {
        method: 'POST',
        path: '/members',
        scope: 'flex.community.members.create',
        doc: 'memberscontroller_additem_apiv2',
        name: 'create_member',
        body: {
          type: 'object',
          required: ['name', 'location', 'startDate'],
          properties: {
            properties: {
              type: 'object',
            },
            name: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
            startDate: {
              type: 'string',
              format: 'date-time',
            },
            email: {
              type: 'string',
            },
            phone: {
              type: 'string',
            },
            image: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
            description: {
              type: 'string',
            },
            isBillingPerson: {
              type: 'boolean',
            },
            isContactPerson: {
              type: 'boolean',
            },
            address: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    country: {
                      type: 'string',
                    },
                    state: {
                      type: 'string',
                    },
                    city: {
                      type: 'string',
                    },
                    street: {
                      type: 'string',
                    },
                    zip: {
                      type: 'string',
                    },
                  },
                },
              ],
            },
            billingDetails: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    billingName: {
                      type: 'string',
                    },
                    vatNumber: {
                      type: 'string',
                    },
                    registrationNumber: {
                      type: 'string',
                    },
                    paymentMethod: {
                      type: 'string',
                    },
                    shouldSendOverdueReminders: {
                      type: 'boolean',
                    },
                    date: {
                      type: 'number',
                      minimum: 1,
                      maximum: 31,
                    },
                    billingAddress: {
                      allOf: [
                        {
                          type: 'object',
                          properties: {
                            country: {
                              type: 'string',
                            },
                            state: {
                              type: 'string',
                            },
                            city: {
                              type: 'string',
                            },
                            street: {
                              type: 'string',
                            },
                            zip: {
                              type: 'string',
                            },
                          },
                        },
                      ],
                    },
                  },
                },
              ],
            },
            portalPrivacy: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    isVisible: {
                      type: 'boolean',
                    },
                    showContactDetails: {
                      type: 'boolean',
                    },
                    showSocialProfiles: {
                      type: 'boolean',
                    },
                  },
                },
              ],
            },
            socialProfiles: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    linkedin: {
                      type: 'string',
                    },
                    twitter: {
                      type: 'string',
                    },
                    instagram: {
                      type: 'string',
                    },
                    facebook: {
                      type: 'string',
                    },
                  },
                },
              ],
            },
            tags: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/members/{id}',
        scope: 'flex.community.members.update',
        doc: 'memberscontroller_updateitem_apiv2',
        name: 'update_member',
        body: {
          type: 'object',
          properties: {
            properties: {
              type: 'object',
            },
            name: {
              type: 'string',
            },
            startDate: {
              type: 'string',
              format: 'date-time',
            },
            email: {
              type: 'string',
            },
            phone: {
              type: 'string',
            },
            isBillingPerson: {
              type: 'boolean',
            },
            isContactPerson: {
              type: 'boolean',
            },
            address: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    country: {
                      type: 'string',
                    },
                    state: {
                      type: 'string',
                    },
                    city: {
                      type: 'string',
                    },
                    street: {
                      type: 'string',
                    },
                    zip: {
                      type: 'string',
                    },
                  },
                },
              ],
            },
            billingDetails: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    billingName: {
                      type: 'string',
                    },
                    vatNumber: {
                      type: 'string',
                    },
                    registrationNumber: {
                      type: 'string',
                    },
                    paymentMethod: {
                      type: 'string',
                    },
                    shouldSendOverdueReminders: {
                      type: 'boolean',
                    },
                    date: {
                      type: 'number',
                      minimum: 1,
                      maximum: 31,
                    },
                    billingAddress: {
                      allOf: [
                        {
                          type: 'object',
                          properties: {
                            country: {
                              type: 'string',
                            },
                            state: {
                              type: 'string',
                            },
                            city: {
                              type: 'string',
                            },
                            street: {
                              type: 'string',
                            },
                            zip: {
                              type: 'string',
                            },
                          },
                        },
                      ],
                    },
                  },
                },
              ],
            },
            portalPrivacy: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    isVisible: {
                      type: 'boolean',
                    },
                    showContactDetails: {
                      type: 'boolean',
                    },
                    showSocialProfiles: {
                      type: 'boolean',
                    },
                  },
                },
              ],
            },
            socialProfiles: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    linkedin: {
                      type: 'string',
                    },
                    twitter: {
                      type: 'string',
                    },
                    instagram: {
                      type: 'string',
                    },
                    facebook: {
                      type: 'string',
                    },
                  },
                },
              ],
            },
            tags: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/members/{id}',
        scope: 'flex.community.members.delete',
        doc: 'memberscontroller_deleteitem_apiv2',
        name: 'delete_member',
      },
      count: {
        method: 'GET',
        path: '/members/count',
        scope: 'flex.community.members.read',
        doc: 'memberscontroller_countby_apiv2',
        name: 'count_members',
        query: [
          '_id',
          'name',
          'email',
          'location',
          'company',
          'status',
          'isBillingPerson',
          'createdAt',
          'modifiedAt',
          'properties',
          '$countBy',
        ],
      },
    },
  },
  {
    name: 'company',
    path: '/companies',
    description: 'Member companies/organizations',
    operations: ['list', 'get', 'create', 'update', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/companies',
        scope: 'flex.community.companies.read',
        doc: 'companiescontroller_getitems_apiv2',
        name: 'list_companies',
        query: [
          '_id',
          'name',
          'email',
          'location',
          'status',
          'createdAt',
          'modifiedAt',
          'properties',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
          '$sort',
        ],
      },
      get: {
        method: 'GET',
        path: '/companies/{id}',
        scope: 'flex.community.companies.read',
        doc: 'companiescontroller_getitem_apiv2',
        name: 'get_company',
      },
      create: {
        method: 'POST',
        path: '/companies',
        scope: 'flex.community.companies.create',
        doc: 'companiescontroller_additem_apiv2',
        name: 'create_company',
        body: {
          type: 'object',
          required: ['startDate', 'location', 'name'],
          properties: {
            properties: {
              type: 'object',
            },
            startDate: {
              type: 'string',
              format: 'date-time',
            },
            location: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
            description: {
              type: 'string',
            },
            email: {
              type: 'string',
            },
            image: {
              type: 'string',
            },
            url: {
              type: 'string',
            },
            address: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    country: {
                      type: 'string',
                    },
                    state: {
                      type: 'string',
                    },
                    city: {
                      type: 'string',
                    },
                    street: {
                      type: 'string',
                    },
                    zip: {
                      type: 'string',
                    },
                  },
                },
              ],
            },
            billingDetails: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    billingName: {
                      type: 'string',
                    },
                    date: {
                      type: 'number',
                      minimum: 1,
                      maximum: 31,
                    },
                    shouldSendOverdueReminders: {
                      type: 'boolean',
                    },
                    vatNumber: {
                      type: 'string',
                    },
                    registrationNumber: {
                      type: 'string',
                    },
                    paymentMethod: {
                      type: 'string',
                    },
                    billingAddress: {
                      allOf: [
                        {
                          type: 'object',
                          properties: {
                            country: {
                              type: 'string',
                            },
                            state: {
                              type: 'string',
                            },
                            city: {
                              type: 'string',
                            },
                            street: {
                              type: 'string',
                            },
                            zip: {
                              type: 'string',
                            },
                          },
                        },
                      ],
                    },
                  },
                },
              ],
            },
            portalPrivacy: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    isVisible: {
                      type: 'boolean',
                    },
                    showContactDetails: {
                      type: 'boolean',
                    },
                    showSocialProfiles: {
                      type: 'boolean',
                    },
                  },
                },
              ],
            },
            hasActiveMembersAllowance: {
              type: 'boolean',
            },
            activeMembersAllowanceLimit: {
              type: 'number',
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/companies/{id}',
        scope: 'flex.community.companies.update',
        doc: 'companiescontroller_updateitem_apiv2',
        name: 'update_company',
        body: {
          type: 'object',
          properties: {
            properties: {
              type: 'object',
            },
            startDate: {
              type: 'string',
              format: 'date-time',
            },
            location: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
            description: {
              type: 'string',
            },
            email: {
              type: 'string',
            },
            image: {
              type: 'string',
            },
            url: {
              type: 'string',
            },
            address: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    country: {
                      type: 'string',
                    },
                    state: {
                      type: 'string',
                    },
                    city: {
                      type: 'string',
                    },
                    street: {
                      type: 'string',
                    },
                    zip: {
                      type: 'string',
                    },
                  },
                },
              ],
            },
            billingDetails: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    billingName: {
                      type: 'string',
                    },
                    date: {
                      type: 'number',
                      minimum: 1,
                      maximum: 31,
                    },
                    shouldSendOverdueReminders: {
                      type: 'boolean',
                    },
                    vatNumber: {
                      type: 'string',
                    },
                    registrationNumber: {
                      type: 'string',
                    },
                    paymentMethod: {
                      type: 'string',
                    },
                    billingAddress: {
                      allOf: [
                        {
                          type: 'object',
                          properties: {
                            country: {
                              type: 'string',
                            },
                            state: {
                              type: 'string',
                            },
                            city: {
                              type: 'string',
                            },
                            street: {
                              type: 'string',
                            },
                            zip: {
                              type: 'string',
                            },
                          },
                        },
                      ],
                    },
                  },
                },
              ],
            },
            portalPrivacy: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    isVisible: {
                      type: 'boolean',
                    },
                    showContactDetails: {
                      type: 'boolean',
                    },
                    showSocialProfiles: {
                      type: 'boolean',
                    },
                  },
                },
              ],
            },
            hasActiveMembersAllowance: {
              type: 'boolean',
            },
            activeMembersAllowanceLimit: {
              type: 'number',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/companies/{id}',
        scope: 'flex.community.companies.delete',
        doc: 'companiescontroller_deleteitem_apiv2',
        name: 'delete_company',
      },
    },
  },
  {
    name: 'membership',
    path: '/memberships',
    description: 'Membership subscriptions',
    operations: ['list', 'get', 'create', 'update', 'delete', 'count'],
    contracts: {
      list: {
        method: 'GET',
        path: '/memberships',
        scope: 'flex.community.memberships.read',
        doc: 'membershipscontroller_getitems_apiv2',
        name: 'list_memberships',
        query: [
          '_id',
          'company',
          'member',
          'calculatedStatus',
          'location',
          'plan',
          'modifiedAt',
          'createdAt',
          'properties',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/memberships/{id}',
        scope: 'flex.community.memberships.read',
        doc: 'membershipscontroller_getitem_apiv2',
        name: 'get_membership',
      },
      create: {
        method: 'POST',
        path: '/memberships',
        scope: 'flex.community.memberships.create',
        doc: 'membershipscontroller_additem_apiv2',
        name: 'create_membership',
        body: {
          type: 'object',
          required: ['name', 'startDate', 'location', 'plan'],
          properties: {
            properties: {
              type: 'object',
            },
            name: {
              type: 'string',
            },
            startDate: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
            plan: {
              type: 'string',
            },
            endDate: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
            isPersonal: {
              type: 'boolean',
            },
            type: {
              allOf: [
                {
                  type: 'string',
                  enum: ['month_to_month', 'fixed'],
                },
              ],
            },
            intervalLength: {
              allOf: [
                {
                  type: 'string',
                  enum: ['once', 'hour', 'day', 'month'],
                },
              ],
            },
            price: {
              type: 'number',
            },
            deposit: {
              type: 'number',
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/memberships/{id}',
        scope: 'flex.community.memberships.update',
        doc: 'membershipscontroller_updateitem_apiv2',
        name: 'update_membership',
        body: {
          type: 'object',
          properties: {
            properties: {
              type: 'object',
            },
            price: {
              type: 'number',
            },
            startDate: {
              type: 'string',
            },
            endDate: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/memberships/{id}',
        scope: 'flex.community.memberships.delete',
        doc: 'membershipscontroller_deleteitem_apiv2',
        name: 'delete_membership',
      },
      count: {
        method: 'GET',
        path: '/memberships/count',
        scope: 'flex.community.memberships.read',
        doc: 'membershipscontroller_count_apiv2',
        name: 'count_memberships',
      },
    },
  },
  {
    name: 'contract',
    path: '/contracts',
    description: 'Membership contracts',
    operations: ['list', 'get', 'create', 'update', 'delete', 'count'],
    contracts: {
      list: {
        method: 'GET',
        path: '/contracts',
        scope: 'flex.community.contracts.read',
        doc: 'contractscontroller_getitems_apiv2',
        name: 'list_contracts',
        query: [
          '_id',
          'company',
          'location',
          'status',
          'stage',
          'createdAt',
          'modifiedAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
          '$sort',
        ],
      },
      get: {
        method: 'GET',
        path: '/contracts/{id}',
        scope: 'flex.community.contracts.read',
        doc: 'contractscontroller_getitem_apiv2',
        name: 'get_contract',
      },
      create: {
        method: 'POST',
        path: '/contracts',
        scope: 'flex.community.contracts.create',
        doc: 'contractscontroller_additem_apiv2',
        name: 'create_contract',
        body: {
          type: 'object',
          required: [
            'documentType',
            'company',
            'member',
            'startDate',
            'plans',
            'oneOffPlans',
            'resources',
          ],
          properties: {
            notice: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    months: {
                      type: 'number',
                    },
                  },
                },
              ],
            },
            properties: {
              type: 'object',
            },
            documentType: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
            deal: {
              allOf: [
                {
                  type: 'object',
                  required: ['dealId'],
                  properties: {
                    dealId: {
                      type: 'string',
                    },
                    dealName: {
                      type: 'string',
                    },
                    crmLink: {
                      type: 'string',
                    },
                  },
                },
              ],
            },
            startDate: {
              type: 'string',
            },
            endDate: {
              type: 'string',
            },
            plans: {
              type: 'array',
              items: {
                type: 'object',
                required: ['id', 'steps', 'count'],
                properties: {
                  id: {
                    type: 'string',
                  },
                  steps: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['startDate', 'price'],
                      properties: {
                        startDate: {
                          type: 'string',
                        },
                        price: {
                          type: 'number',
                        },
                        discount: {
                          type: 'string',
                        },
                        endDate: {
                          type: 'string',
                        },
                      },
                    },
                  },
                  count: {
                    type: 'number',
                  },
                  deposit: {
                    type: 'number',
                  },
                  increasePriceInRolling: {
                    type: 'boolean',
                  },
                },
              },
            },
            oneOffPlans: {
              type: 'array',
              items: {
                type: 'object',
                required: ['id', 'steps', 'count'],
                properties: {
                  id: {
                    type: 'string',
                  },
                  steps: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['startDate', 'price'],
                      properties: {
                        startDate: {
                          type: 'string',
                        },
                        price: {
                          type: 'number',
                        },
                        discount: {
                          type: 'string',
                        },
                      },
                    },
                  },
                  count: {
                    type: 'number',
                  },
                  deposit: {
                    type: 'number',
                  },
                  increasePriceInRolling: {
                    type: 'boolean',
                  },
                },
              },
            },
            resources: {
              type: 'array',
              items: {
                type: 'object',
                required: ['id', 'steps', 'size'],
                properties: {
                  id: {
                    type: 'string',
                  },
                  steps: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['startDate', 'price'],
                      properties: {
                        startDate: {
                          type: 'string',
                        },
                        price: {
                          type: 'number',
                        },
                        discount: {
                          type: 'string',
                        },
                        endDate: {
                          type: 'string',
                        },
                      },
                    },
                  },
                  size: {
                    type: 'number',
                  },
                  deposit: {
                    type: 'number',
                  },
                  increasePriceInRolling: {
                    type: 'boolean',
                  },
                },
              },
            },
            legalDocuments: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            addendum: {
              type: 'string',
            },
            number: {
              type: 'string',
            },
            isRolling: {
              type: 'boolean',
            },
            percentagePriceIncrease: {
              type: 'number',
            },
            type: {
              allOf: [
                {
                  type: 'string',
                  enum: ['renewal', 'expansion', 'new'],
                },
              ],
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/contracts/{id}',
        scope: 'flex.community.contracts.update',
        doc: 'contractscontroller_updateitem_apiv2',
        name: 'update_contract_custom_properties',
        body: {
          type: 'object',
          required: ['properties'],
          properties: {
            properties: {
              type: 'object',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/contracts/{id}',
        scope: 'flex.community.contracts.delete',
        doc: 'contractscontroller_deleteitem_apiv2',
        name: 'delete_contract',
      },
      count: {
        method: 'GET',
        path: '/contracts/count',
        scope: 'flex.community.contracts.read',
        doc: 'contractscontroller_count_apiv2',
        name: 'count_contracts',
        query: [
          '_id',
          'company',
          'location',
          'status',
          'stage',
          'createdAt',
          'modifiedAt',
          '$countBy',
        ],
      },
    },
  },
  {
    name: 'opportunity',
    path: '/opportunities',
    description: 'Sales opportunities',
    operations: ['list', 'get', 'create', 'update', 'delete', 'count'],
    contracts: {
      list: {
        method: 'GET',
        path: '/opportunities',
        scope: 'flex.community.opportunities.read',
        doc: 'opportunitiescontroller_getitems_apiv2',
        name: 'list_opportunities',
        query: [
          '_id',
          'company',
          'member',
          'createdAt',
          'modifiedAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/opportunities/{id}',
        scope: 'flex.community.opportunities.read',
        doc: 'opportunitiescontroller_getitem_apiv2',
        name: 'get_opportunity',
      },
      create: {
        method: 'POST',
        path: '/opportunities',
        scope: 'flex.community.opportunities.create',
        doc: 'opportunitiescontroller_additem_apiv2',
        name: 'create_opportunity',
        body: {
          type: 'object',
          required: ['name'],
          properties: {
            properties: {
              type: 'object',
            },
            name: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
            status: {
              type: 'string',
            },
            probability: {
              type: 'number',
            },
            startDate: {
              type: 'string',
              format: 'date-time',
            },
            dealSize: {
              type: 'number',
            },
            membersCount: {
              type: 'number',
            },
            resources: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            requestedPlans: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/opportunities/{id}',
        scope: 'flex.community.opportunities.update',
        doc: 'opportunitiescontroller_updateitem_apiv2',
        name: 'update_opportunity',
        body: {
          type: 'object',
          properties: {
            properties: {
              type: 'object',
            },
            name: {
              type: 'string',
            },
            startDate: {
              type: 'string',
              format: 'date-time',
            },
            status: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/opportunities/{id}',
        scope: 'flex.community.opportunities.delete',
        doc: 'opportunitiescontroller_deleteitem_apiv2',
        name: 'delete_opportunity',
      },
      count: {
        method: 'GET',
        path: '/opportunities/count',
        scope: 'flex.community.opportunities.read',
        doc: 'opportunitiescontroller_count_apiv2',
        name: 'count_opportunities',
      },
    },
  },
  {
    name: 'visitor',
    path: '/visitors',
    description: 'Space visitors',
    operations: ['list', 'get', 'create', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/visitors',
        scope: 'flex.community.visitors.read',
        doc: 'visitorscontroller_getitems_apiv2',
        name: 'list_visitors',
        query: ['_id', 'name', 'email', 'type', '$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      get: {
        method: 'GET',
        path: '/visitors/{id}',
        scope: 'flex.community.visitors.read',
        doc: 'visitorscontroller_getitem_apiv2',
        name: 'get_visitor',
      },
      create: {
        method: 'POST',
        path: '/visitors',
        scope: 'flex.community.visitors.create',
        doc: 'visitorscontroller_additem_apiv2',
        name: 'create_visitor',
        body: {
          type: 'object',
          required: ['name', 'type'],
          properties: {
            name: {
              type: 'string',
            },
            type: {
              allOf: [
                {
                  type: 'string',
                  enum: ['preregistration', 'reception'],
                },
              ],
            },
            email: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
            phone: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/visitors/{id}',
        scope: 'flex.community.visitors.delete',
        doc: 'visitorscontroller_deleteitem_apiv2',
        name: 'delete_visitor',
      },
    },
  },
  {
    name: 'visit',
    path: '/visits',
    description: 'Visitor visits/check-ins',
    operations: ['list', 'get', 'create', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/visits',
        scope: 'flex.community.visits.read',
        doc: 'visitscontroller_getitems_apiv2',
        name: 'list_visits',
        query: [
          '_id',
          'visitor',
          'member',
          'location',
          'start',
          'end',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/visits/{id}',
        scope: 'flex.community.visits.read',
        doc: 'visitscontroller_getitem_apiv2',
        name: 'get_visit',
      },
      create: {
        method: 'POST',
        path: '/visits',
        scope: 'flex.community.visits.create',
        doc: 'visitscontroller_additem_apiv2',
        name: 'create_visit',
        body: {
          type: 'object',
          required: ['visitor', 'location', 'start', 'end'],
          properties: {
            visitor: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
            start: {
              type: 'string',
              format: 'date-time',
            },
            end: {
              type: 'string',
              format: 'date-time',
            },
            flowId: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/visits/{id}',
        scope: 'flex.community.visits.delete',
        doc: 'visitscontroller_deleteitem_apiv2',
        name: 'delete_visit',
      },
    },
  },
  {
    name: 'booking',
    path: '/bookings',
    description: 'Resource/room bookings',
    operations: ['list', 'get', 'create', 'update', 'delete', 'count'],
    contracts: {
      list: {
        method: 'GET',
        path: '/bookings',
        scope: 'flex.space.bookings.read',
        doc: 'bookingscontroller_getitems_apiv2',
        name: 'list_bookings',
        query: [
          '_id',
          'company',
          'member',
          'location',
          'resource',
          'seriesStart',
          'seriesEnd',
          'reference',
          'isCancelled',
          'isTentative',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/bookings/{id}',
        scope: 'flex.space.bookings.read',
        doc: 'bookingscontroller_getitem_apiv2',
        name: 'get_booking',
      },
      create: {
        method: 'POST',
        path: '/bookings',
        scope: 'flex.space.bookings.create',
        doc: 'bookingscontroller_additem_apiv2',
        name: 'create_booking',
        body: {
          type: 'object',
          required: ['start', 'end', 'resource'],
          properties: {
            properties: {
              type: 'object',
            },
            start: {
              type: 'string',
            },
            end: {
              type: 'string',
            },
            resource: {
              type: 'string',
            },
            description: {
              type: 'string',
            },
            title: {
              type: 'string',
            },
            isTentative: {
              type: 'boolean',
            },
            serviceSlots: {
              type: 'object',
            },
            extras: {
              type: 'array',
              items: {
                type: 'object',
              },
            },
            isFree: {
              type: 'boolean',
            },
            member: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
            members: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            visitors: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            recurrence: {
              type: 'object',
            },
            source: {
              type: 'string',
            },
          },
        },
        requireBody: true,
        query: ['isSilent', 'enforceBookingPolicy'],
      },
      update: {
        method: 'PUT',
        path: '/bookings/{id}',
        scope: 'flex.space.bookings.update',
        doc: 'bookingscontroller_updateitem_apiv2',
        name: 'update_booking',
        body: {
          type: 'object',
          required: ['start', 'end', 'resource'],
          properties: {
            properties: {
              type: 'object',
            },
            start: {
              type: 'string',
            },
            end: {
              type: 'string',
            },
            resource: {
              type: 'string',
            },
            description: {
              type: 'string',
            },
            title: {
              type: 'string',
            },
            isTentative: {
              type: 'boolean',
            },
            serviceSlots: {
              type: 'object',
            },
            extras: {
              type: 'array',
              items: {
                type: 'object',
              },
            },
            isFree: {
              type: 'boolean',
            },
            recurrence: {
              type: 'object',
            },
            member: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
            members: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            visitors: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            customPrice: {
              type: 'number',
            },
          },
        },
        requireBody: true,
        query: ['isSilent', 'enforceBookingPolicy'],
      },
      delete: {
        method: 'DELETE',
        path: '/bookings/{id}',
        scope: 'flex.space.bookings.delete',
        doc: 'bookingscontroller_deleteitem_apiv2',
        name: 'delete_booking',
        query: ['isSilent'],
      },
      count: {
        method: 'GET',
        path: '/bookings/count',
        scope: 'flex.space.bookings.read',
        doc: 'bookingscontroller_count_apiv2',
        name: 'count_bookings',
      },
    },
  },
  {
    name: 'resource',
    path: '/resources',
    description: 'Bookable and non-bookable space resources of all types',
    operations: ['list', 'get', 'count'],
    contracts: {
      list: {
        method: 'GET',
        path: '/resources',
        scope: 'flex.space.resources.read',
        doc: 'resourcescontroller_getitems_apiv2',
        name: 'list_resources',
        query: [
          '_id',
          'name',
          'location',
          'type',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/resources/{id}',
        scope: 'flex.space.resources.read',
        doc: 'resourcescontroller_getitem_apiv2',
        name: 'get_resource',
      },
      count: {
        method: 'GET',
        path: '/resources/count',
        scope: 'flex.space.resources.read',
        doc: 'resourcescontroller_count_apiv2',
        name: 'count_resources',
      },
    },
  },
  {
    name: 'resource_type',
    path: '/resource-types',
    description: 'Types of bookable resources',
    operations: ['list'],
    contracts: {
      list: {
        method: 'GET',
        path: '/resource-types',
        scope: 'flex.space.resourceTypes.read',
        doc: 'resourcetypescontroller_getitems_apiv2',
        name: 'list_resource_types',
        query: ['_id', 'type', '$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
    },
  },
  {
    name: 'location',
    path: '/locations',
    description: 'Physical locations/offices',
    operations: ['list', 'get'],
    contracts: {
      list: {
        method: 'GET',
        path: '/locations',
        scope: 'flex.space.locations.read',
        doc: 'locationscontroller_getitems_apiv2',
        name: 'list_locations',
        query: [
          '_id',
          'name',
          'isOpen',
          'isPublic',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/locations/{id}',
        scope: 'flex.space.locations.read',
        doc: 'locationscontroller_getitem_apiv2',
        name: 'get_location',
      },
    },
  },
  {
    name: 'floor',
    path: '/floors',
    description: 'Building floors',
    operations: ['list', 'get'],
    contracts: {
      list: {
        method: 'GET',
        path: '/floors',
        scope: 'flex.space.floors.read',
        doc: 'floorscontroller_getitems_apiv2',
        name: 'list_floors',
        query: [
          '_id',
          'name',
          'location',
          'createdAt',
          'modifiedAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/floors/{id}',
        scope: 'flex.space.floors.read',
        doc: 'floorscontroller_getitem_apiv2',
        name: 'get_floor',
      },
    },
  },
  {
    name: 'amenity',
    path: '/amenities',
    description: 'Room/desk amenities',
    operations: ['list', 'get'],
    contracts: {
      list: {
        method: 'GET',
        path: '/amenities',
        scope: 'flex.space.amenities.read',
        doc: 'amenitiescontroller_getitems_apiv2',
        name: 'list_amenities',
        query: [
          '_id',
          'title',
          'createdAt',
          'modifiedAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/amenities/{id}',
        scope: 'flex.space.amenities.read',
        doc: 'amenitiescontroller_getitem_apiv2',
        name: 'get_amenity',
      },
    },
  },
  {
    name: 'event',
    path: '/events',
    description: 'Community events',
    operations: ['list', 'get', 'create', 'update', 'delete', 'count'],
    contracts: {
      list: {
        method: 'GET',
        path: '/events',
        scope: 'flex.collaboration.events.read',
        doc: 'eventscontroller_getitems_apiv2',
        name: 'list_events',
        query: [
          'location',
          'start',
          'end',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/events/{id}',
        scope: 'flex.collaboration.events.read',
        doc: 'eventscontroller_getitem_apiv2',
        name: 'get_event',
      },
      create: {
        method: 'POST',
        path: '/events',
        scope: 'flex.collaboration.events.create',
        doc: 'eventscontroller_additem_apiv2',
        name: 'create_event',
        body: {
          type: 'object',
          required: ['title', 'location', 'start', 'end'],
          properties: {
            title: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
            start: {
              type: 'string',
            },
            end: {
              type: 'string',
            },
            links: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            description: {
              type: 'string',
            },
            where: {
              type: 'string',
            },
            limit: {
              type: 'number',
            },
            company: {
              type: 'string',
            },
            image: {
              type: 'string',
            },
            timezone: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/events/{id}',
        scope: 'flex.collaboration.events.update',
        doc: 'eventscontroller_updateitem_apiv2',
        name: 'update_event',
        body: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
            },
            where: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/events/{id}',
        scope: 'flex.collaboration.events.delete',
        doc: 'eventscontroller_deleteitem_apiv2',
        name: 'delete_event',
      },
      count: {
        method: 'GET',
        path: '/events/count',
        scope: 'flex.collaboration.events.read',
        doc: 'eventscontroller_count_apiv2',
        name: 'count_events',
      },
    },
  },
  {
    name: 'payment',
    path: '/payments',
    description: 'Payments including invoices, credit notes and overpayments',
    operations: ['list', 'get', 'create', 'update', 'count'],
    contracts: {
      list: {
        method: 'GET',
        path: '/payments',
        scope: 'flex.billing.payments.read',
        doc: 'paymentscontroller_getitems_apiv2',
        name: 'list_payments',
        query: [
          '_id',
          'member',
          'company',
          'date',
          'dueDate',
          'number',
          'location',
          'documentType',
          'status',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
          '$sort',
        ],
      },
      get: {
        method: 'GET',
        path: '/payments/{id}',
        scope: 'flex.billing.payments.read',
        doc: 'paymentscontroller_getitem_apiv2',
        name: 'get_payment',
      },
      create: {
        method: 'POST',
        path: '/payments',
        scope: 'flex.billing.payments.create',
        doc: 'paymentscontroller_addoverpayment_apiv2',
        name: 'create_overpayment',
        body: {
          type: 'object',
          required: ['date', 'location', 'lines'],
          properties: {
            date: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
            lines: {
              type: 'array',
              items: {
                type: 'object',
                required: ['unitPrice', 'quantity', 'description'],
                properties: {
                  unitPrice: {
                    type: 'number',
                  },
                  quantity: {
                    type: 'number',
                  },
                  description: {
                    type: 'string',
                  },
                  location: {
                    type: 'string',
                  },
                },
              },
            },
            member: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
            currency: {
              type: 'string',
            },
            currencyConversionRate: {
              type: 'number',
            },
            chargeMethod: {
              type: 'string',
            },
            number: {
              type: 'string',
            },
            accounting: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    provider: {
                      type: 'string',
                    },
                    providerId: {
                      type: 'string',
                    },
                    externalOrgId: {
                      type: 'string',
                    },
                    deepLink: {
                      type: 'string',
                    },
                    lastSync: {
                      type: 'string',
                    },
                    error: {
                      type: 'string',
                    },
                  },
                },
              ],
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/payments/{id}',
        scope: 'flex.billing.payments.update',
        doc: 'paymentscontroller_updateitem_apiv2',
        name: 'update_payment',
        body: {
          type: 'object',
          properties: {
            properties: {
              type: 'object',
            },
            number: {
              type: 'string',
            },
            accounting: {
              allOf: [
                {
                  type: 'object',
                  properties: {
                    provider: {
                      type: 'string',
                    },
                    providerId: {
                      type: 'string',
                    },
                    externalOrgId: {
                      type: 'string',
                    },
                    deepLink: {
                      type: 'string',
                    },
                    lastSync: {
                      type: 'string',
                    },
                    error: {
                      type: 'string',
                    },
                  },
                },
              ],
            },
            isSent: {
              type: 'boolean',
            },
          },
        },
        requireBody: true,
      },
      count: {
        method: 'GET',
        path: '/payments/count',
        scope: 'flex.billing.payments.read',
        doc: 'paymentscontroller_count_apiv2',
        name: 'count_payments',
      },
    },
  },
  {
    name: 'credit',
    path: '/credits',
    description: 'Sets of booking credits',
    operations: ['list', 'get', 'create', 'update', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/credits',
        scope: 'flex.space.credits.read',
        doc: 'creditscontroller_getitems_apiv2',
        name: 'list_credits',
        query: [
          'company',
          'member',
          'validFrom',
          'validTo',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/credits/{id}',
        scope: 'flex.space.credits.read',
        doc: 'creditscontroller_getitem_apiv2',
        name: 'get_credit',
      },
      create: {
        method: 'POST',
        path: '/credits',
        scope: 'flex.space.credits.create',
        doc: 'creditscontroller_additem_apiv2',
        name: 'create_credit',
        body: {
          type: 'object',
          required: ['count'],
          properties: {
            count: {
              type: 'number',
            },
            validFor: {
              allOf: [
                {
                  type: 'string',
                  enum: ['rates', 'resourceTypes', 'all'],
                },
              ],
            },
            resourceTypes: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            company: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
            resourceRates: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            intervalLength: {
              allOf: [
                {
                  type: 'string',
                  enum: ['month', 'once'],
                },
              ],
            },
            startDate: {
              type: 'string',
            },
            endDate: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/credits/{id}',
        scope: 'flex.space.credits.update',
        doc: 'creditscontroller_updateitem_apiv2',
        name: 'update_credit',
        body: {
          type: 'object',
          properties: {
            count: {
              type: 'number',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/credits/{id}',
        scope: 'flex.space.credits.delete',
        doc: 'creditscontroller_deleteitem_apiv2',
        name: 'delete_credit',
      },
    },
  },
  {
    name: 'plan',
    path: '/plans',
    description: 'Membership plans',
    operations: ['list', 'get'],
    contracts: {
      list: {
        method: 'GET',
        path: '/plans',
        scope: 'flex.billing.plans.read',
        doc: 'planscontroller_getitems_apiv2',
        name: 'list_plans',
        query: [
          '_id',
          'name',
          'code',
          'location',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/plans/{id}',
        scope: 'flex.billing.plans.read',
        doc: 'planscontroller_getitem_apiv2',
        name: 'get_plan',
      },
    },
  },
  {
    name: 'checkin',
    path: '/checkins',
    description: 'Member check-ins',
    operations: ['list', 'get', 'create'],
    contracts: {
      list: {
        method: 'GET',
        path: '/checkins',
        scope: 'flex.community.checkins.read',
        doc: 'checkinscontroller_getitems_apiv2',
        name: 'list_checkins',
        query: [
          '_id',
          'company',
          'member',
          'location',
          'source',
          'start',
          'end',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/checkins/{id}',
        scope: 'flex.community.checkins.read',
        doc: 'checkinscontroller_getitem_apiv2',
        name: 'get_checkin',
      },
      create: {
        method: 'POST',
        path: '/checkins/{memberId}',
        scope: 'flex.community.checkins.create',
        doc: 'checkinscontroller_checkinmember_apiv2',
        name: 'create_checkin',
        body: {
          type: 'object',
          required: ['location', 'start'],
          properties: {
            location: {
              type: 'string',
            },
            start: {
              type: 'string',
              format: 'date-time',
            },
            end: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        requireBody: true,
      },
    },
  },
  {
    name: 'fee',
    path: '/fees',
    description: 'Billing fees',
    operations: ['list', 'get', 'create', 'update', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/fees',
        scope: 'flex.community.fees.read',
        doc: 'feescontroller_getitems_apiv2',
        name: 'list_fees',
        query: [
          '_id',
          'company',
          'member',
          'location',
          'plan',
          'issueDate',
          'isRefundable',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/fees/{id}',
        scope: 'flex.community.fees.read',
        doc: 'feescontroller_getitem_apiv2',
        name: 'get_fee',
      },
      create: {
        method: 'POST',
        path: '/fees',
        scope: 'flex.community.fees.create',
        doc: 'feescontroller_additem_apiv2',
        name: 'create_fee',
        body: {
          type: 'object',
          required: ['name', 'issueDate', 'location', 'plan', 'price'],
          properties: {
            properties: {
              type: 'object',
            },
            name: {
              type: 'string',
            },
            issueDate: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
            plan: {
              type: 'string',
            },
            price: {
              type: 'number',
            },
            member: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
            quantity: {
              type: 'number',
            },
            shouldBillInAdvance: {
              type: 'boolean',
            },
            isPersonal: {
              type: 'boolean',
            },
          },
        },
        requireBody: true,
        query: ['shouldUseCoins'],
      },
      update: {
        method: 'PUT',
        path: '/fees/{id}',
        scope: 'flex.community.fees.update',
        doc: 'feescontroller_updateitem_apiv2',
        name: 'update_fee',
        body: {
          type: 'object',
          properties: {
            properties: {
              type: 'object',
            },
            name: {
              type: 'string',
            },
            price: {
              type: 'number',
            },
            billToMember: {
              type: 'boolean',
            },
          },
        },
        requireBody: true,
        query: ['shouldUseCoins'],
      },
      delete: {
        method: 'DELETE',
        path: '/fees/{id}',
        scope: 'flex.community.fees.delete',
        doc: 'feescontroller_deleteitem_apiv2',
        name: 'delete_fee',
      },
    },
  },
  {
    name: 'user_role',
    path: '/user-roles',
    description: 'User role assignments',
    operations: ['list'],
    contracts: {
      list: {
        method: 'GET',
        path: '/user-roles',
        scope: 'flex.user.userRoles.read',
        doc: 'userrolescontroller_getitems_apiv2',
        name: 'list_user_roles',
        query: ['user', 'member', '$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
    },
  },
  {
    name: 'webhook',
    path: '/webhooks',
    description: 'Event webhooks',
    operations: ['list', 'get', 'create', 'update', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/webhooks',
        scope: 'flex.settings.webhooks.read',
        doc: 'webhookscontroller_getitems_apiv2',
        name: 'list_webhooks',
        query: ['$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      get: {
        method: 'GET',
        path: '/webhooks/{id}',
        scope: 'flex.settings.webhooks.read',
        doc: 'webhookscontroller_getitem_apiv2',
        name: 'get_webhook',
      },
      create: {
        method: 'POST',
        path: '/webhooks',
        scope: 'flex.settings.webhooks.create',
        doc: 'webhookscontroller_additem_apiv2',
        name: 'create_webhook',
        body: {
          type: 'object',
          required: ['eventTypes', 'url'],
          properties: {
            eventTypes: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            url: {
              type: 'string',
            },
            description: {
              type: 'string',
            },
            isEnabled: {
              type: 'boolean',
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/webhooks/{id}',
        scope: 'flex.settings.webhooks.update',
        doc: 'webhookscontroller_updateitem_apiv2',
        name: 'update_webhook',
        body: {
          type: 'object',
          properties: {
            isEnabled: {
              type: 'boolean',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/webhooks/{id}',
        scope: 'flex.settings.webhooks.delete',
        doc: 'webhookscontroller_deleteitem_apiv2',
        name: 'delete_webhook',
      },
    },
  },
  {
    name: 'custom_property',
    path: '/custom-properties',
    description: 'Custom property definitions',
    operations: ['list'],
    contracts: {
      list: {
        method: 'GET',
        path: '/custom-properties',
        scope: 'flex.settings.customProperties.read',
        doc: 'custompropertiescontroller_getitems_apiv2',
        name: 'list_custom_properties',
        query: ['$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
    },
  },
  {
    name: 'assignment',
    path: '/assignments',
    description: 'Space resource assignments (desks, offices, etc.) to members or companies',
    operations: ['list', 'create', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/assignments',
        scope: 'flex.space.assignments.read',
        doc: 'assignmentscontroller_getitems_apiv2',
        name: 'list_assignments',
        query: [
          'resource',
          'membership',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      create: {
        method: 'POST',
        path: '/assignments',
        scope: 'flex.space.assignments.create',
        doc: 'assignmentscontroller_additem_apiv2',
        name: 'create_assignment',
        body: {
          type: 'object',
          required: ['resource', 'membership', 'startDate'],
          properties: {
            resource: {
              type: 'string',
            },
            membership: {
              type: 'string',
            },
            startDate: {
              type: 'string',
            },
            endDate: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/assignments/{id}',
        scope: 'flex.space.assignments.delete',
        doc: 'assignmentscontroller_deleteitem_apiv2',
        name: 'delete_assignment',
      },
    },
  },
  {
    name: 'pass',
    path: '/passes',
    description: 'Sets of day passes',
    operations: ['list', 'get', 'create', 'update', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/passes',
        scope: 'flex.space.passes.read',
        doc: 'passescontroller_getitems_apiv2',
        name: 'list_passes',
        query: [
          '_id',
          'company',
          'member',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/passes/{id}',
        scope: 'flex.space.passes.read',
        doc: 'passescontroller_getitem_apiv2',
        name: 'get_pass',
      },
      create: {
        method: 'POST',
        path: '/passes',
        scope: 'flex.space.passes.create',
        doc: 'passescontroller_additem_apiv2',
        name: 'create_pass',
        body: {
          type: 'object',
          required: ['startDate', 'count', 'intervalLength', 'isPersonal', 'resourceType'],
          properties: {
            startDate: {
              type: 'string',
              format: 'date-time',
            },
            count: {
              type: 'number',
            },
            intervalLength: {
              type: 'number',
            },
            endDate: {
              type: 'string',
              format: 'date-time',
            },
            company: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
            isPersonal: {
              type: 'boolean',
            },
            resourceType: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/passes/{id}',
        scope: 'flex.space.passes.update',
        doc: 'passescontroller_updateitem_apiv2',
        name: 'update_pass',
        body: {
          type: 'object',
          properties: {
            count: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/passes/{id}',
        scope: 'flex.space.passes.delete',
        doc: 'passescontroller_deleteitem_apiv2',
        name: 'delete_pass',
      },
    },
  },
  {
    name: 'charge',
    path: '/charges',
    description: 'Individual billing charges applied to members or companies',
    operations: ['list', 'create', 'update', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/charges',
        scope: 'flex.billing.charges.read',
        doc: 'chargescontroller_getitems_apiv2',
        name: 'list_charges',
        query: [
          '_id',
          'status',
          'payment',
          'source',
          'date',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
          '$sort',
        ],
      },
      create: {
        method: 'POST',
        path: '/charges',
        scope: 'flex.billing.charges.create',
        doc: 'chargescontroller_additem_apiv2',
        name: 'create_charge',
        body: {
          type: 'object',
          required: ['payment', 'date', 'amount', 'account'],
          properties: {
            payment: {
              type: 'string',
            },
            date: {
              type: 'string',
            },
            amount: {
              type: 'number',
            },
            account: {
              type: 'string',
            },
            reference: {
              type: 'string',
            },
            providerChargeReference: {
              type: 'string',
            },
            status: {
              allOf: [
                {
                  type: 'string',
                  enum: ['pending', 'fail', 'success', 'refund'],
                },
              ],
            },
            source: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/charges/{id}',
        scope: 'flex.billing.charges.update',
        doc: 'chargescontroller_updateitem_apiv2',
        name: 'update_charge',
        body: {
          type: 'object',
          required: ['payment'],
          properties: {
            payment: {
              type: 'string',
            },
            date: {
              type: 'string',
            },
            amount: {
              type: 'number',
            },
            reference: {
              type: 'string',
            },
            providerChargeReference: {
              type: 'string',
            },
            status: {
              allOf: [
                {
                  type: 'string',
                  enum: ['pending', 'fail', 'success', 'refund'],
                },
              ],
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/charges/{id}',
        scope: 'flex.billing.charges.delete',
        doc: 'chargescontroller_deleteitem_apiv2',
        name: 'delete_charge',
      },
    },
  },
  {
    name: 'tax_rate',
    path: '/tax-rates',
    description: 'Tax rates applied to invoices and charges',
    operations: ['list', 'get'],
    contracts: {
      list: {
        method: 'GET',
        path: '/tax-rates',
        scope: 'flex.billing.taxRates.read',
        doc: 'taxratescontroller_getitems_apiv2',
        name: 'list_tax_rates',
        query: ['$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      get: {
        method: 'GET',
        path: '/tax-rates/{id}',
        scope: 'flex.billing.taxRates.read',
        doc: 'taxratescontroller_getitem_apiv2',
        name: 'get_tax_rate',
      },
    },
  },
  {
    name: 'revenue_account',
    path: '/revenue-accounts',
    description: 'Revenue accounts used for accounting categorization',
    operations: ['list', 'get'],
    contracts: {
      list: {
        method: 'GET',
        path: '/revenue-accounts',
        scope: 'flex.billing.revenueAccounts.read',
        doc: 'revenueaccountscontroller_getitems_apiv2',
        name: 'list_revenue_accounts',
        query: ['$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      get: {
        method: 'GET',
        path: '/revenue-accounts/{id}',
        scope: 'flex.billing.revenueAccounts.read',
        doc: 'revenueaccountscontroller_getitem_apiv2',
        name: 'get_revenue_account',
      },
    },
  },
  {
    name: 'resource_rate',
    path: '/resource-rates',
    description: 'Pricing rates for bookable resources',
    operations: ['list', 'get'],
    contracts: {
      list: {
        method: 'GET',
        path: '/resource-rates',
        scope: 'flex.billing.resourceRates.read',
        doc: 'resourceratescontroller_getitems_apiv2',
        name: 'list_resource_rates',
        query: ['createdAt', 'modifiedAt', '$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      get: {
        method: 'GET',
        path: '/resource-rates/{id}',
        scope: 'flex.billing.resourceRates.read',
        doc: 'resourceratescontroller_getitem_apiv2',
        name: 'get_resource_rate',
      },
    },
  },
  {
    name: 'payment_detail',
    path: '/payment-details',
    description: 'Saved payment method details for members',
    operations: ['list', 'create', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/payment-details',
        scope: 'flex.billing.paymentDetails.read',
        doc: 'paymentdetailscontroller_getitems_apiv2',
        name: 'list_payment_details',
        query: ['member', 'company', '$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      create: {
        method: 'POST',
        path: '/payment-details',
        scope: 'flex.billing.paymentDetails.create',
        doc: 'paymentdetailscontroller_additem_apiv2',
        name: 'create_payment_detail',
        body: {
          type: 'object',
          required: ['type', 'method', 'data', 'isPersonal'],
          properties: {
            type: {
              allOf: [
                {
                  type: 'string',
                  enum: ['stripe'],
                },
              ],
            },
            method: {
              allOf: [
                {
                  type: 'string',
                  enum: ['card'],
                },
              ],
            },
            data: {
              type: 'string',
            },
            isPersonal: {
              type: 'boolean',
            },
            member: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/payment-details/{id}',
        scope: 'flex.billing.paymentDetails.delete',
        doc: 'paymentdetailscontroller_deleteitem_apiv2',
        name: 'delete_payment_detail',
        body: {
          type: 'object',
          properties: {
            member: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
    },
  },
  {
    name: 'ticket',
    path: '/tickets',
    description: 'Support and helpdesk tickets',
    operations: ['list', 'get', 'create', 'update', 'count'],
    contracts: {
      list: {
        method: 'GET',
        path: '/tickets',
        scope: 'flex.collaboration.tickets.read',
        doc: 'ticketscontroller_getitems_apiv2',
        name: 'list_tickets',
        query: ['$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      get: {
        method: 'GET',
        path: '/tickets/{id}',
        scope: 'flex.collaboration.tickets.read',
        doc: 'ticketscontroller_getitem_apiv2',
        name: 'get_ticket',
      },
      create: {
        method: 'POST',
        path: '/tickets',
        scope: 'flex.collaboration.tickets.create',
        doc: 'ticketscontroller_additem_apiv2',
        name: 'create_ticket',
        body: {
          type: 'object',
          required: ['type', 'severity', 'priority', 'member', 'subject'],
          properties: {
            type: {
              type: 'string',
            },
            severity: {
              type: 'string',
            },
            priority: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
            subject: {
              type: 'string',
            },
            attachments: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            message: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      update: {
        method: 'PUT',
        path: '/tickets/{id}',
        scope: 'flex.collaboration.tickets.update',
        doc: 'ticketscontroller_updateitem_apiv2',
        name: 'update_ticket',
        body: {
          type: 'object',
          properties: {
            subject: {
              type: 'string',
            },
            message: {
              type: 'string',
            },
            severity: {
              type: 'string',
            },
            priority: {
              type: 'string',
            },
            status: {
              allOf: [
                {
                  type: 'string',
                  enum: ['open', 'new', 'pending', 'resolved'],
                },
              ],
            },
          },
        },
        requireBody: true,
      },
      count: {
        method: 'GET',
        path: '/tickets/count',
        scope: 'flex.collaboration.tickets.read',
        doc: 'ticketscontroller_countby_apiv2',
        name: 'count_tickets',
      },
    },
  },
  {
    name: 'ticket_option',
    path: '/ticket-options',
    description: 'Ticket category and option definitions',
    operations: ['list'],
    contracts: {
      list: {
        method: 'GET',
        path: '/ticket-options',
        scope: 'flex.collaboration.ticketOptions.read',
        doc: 'ticketoptionscontroller_getitems_apiv2',
        name: 'list_ticket_options',
        query: ['$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
    },
  },
  {
    name: 'ticket_comment',
    path: '/ticket-comments',
    description: 'Comments on support tickets',
    operations: ['list', 'create'],
    contracts: {
      list: {
        method: 'GET',
        path: '/ticket-comments/{ticketId}',
        scope: 'flex.collaboration.ticketComments.read',
        doc: 'ticketcommentscontroller_getitems_apiv2',
        name: 'list_ticket_comments',
        query: ['$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      create: {
        method: 'POST',
        path: '/ticket-comments/{ticketId}',
        scope: 'flex.collaboration.ticketComments.create',
        doc: 'ticketcommentscontroller_addcomment_apiv2',
        name: 'create_ticket_comment',
        body: {
          type: 'object',
          required: ['text', 'member', 'isPublic'],
          properties: {
            text: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
            isPublic: {
              type: 'boolean',
            },
          },
        },
        requireBody: true,
      },
    },
  },
  {
    name: 'post',
    path: '/posts',
    description: 'Community posts and announcements',
    operations: ['list', 'get', 'create', 'delete'],
    contracts: {
      list: {
        method: 'GET',
        path: '/posts',
        scope: 'flex.collaboration.posts.read',
        doc: 'postscontroller_getitems_apiv2',
        name: 'list_posts',
        query: [
          '_id',
          'locations',
          'modifiedAt',
          'createdAt',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
      get: {
        method: 'GET',
        path: '/posts/{id}',
        scope: 'flex.collaboration.posts.read',
        doc: 'postscontroller_getitem_apiv2',
        name: 'get_post',
      },
      create: {
        method: 'POST',
        path: '/posts',
        scope: 'flex.collaboration.posts.create',
        doc: 'postscontroller_additem_apiv2',
        name: 'create_post',
        body: {
          type: 'object',
          required: ['title', 'description', 'locations'],
          properties: {
            title: {
              type: 'string',
            },
            description: {
              type: 'string',
            },
            locations: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            isPinned: {
              type: 'boolean',
            },
            type: {
              allOf: [
                {
                  type: 'string',
                  enum: ['info', 'important', 'event'],
                },
              ],
            },
            url: {
              type: 'string',
            },
            image: {
              type: 'string',
            },
            member: {
              type: 'string',
            },
            company: {
              type: 'string',
            },
          },
        },
        requireBody: true,
      },
      delete: {
        method: 'DELETE',
        path: '/posts/{id}',
        scope: 'flex.collaboration.posts.delete',
        doc: 'postscontroller_deleteitem_apiv2',
        name: 'delete_post',
      },
    },
  },
  {
    name: 'benefit',
    path: '/benefits',
    description: 'Member benefits and perks',
    operations: ['list', 'get'],
    contracts: {
      list: {
        method: 'GET',
        path: '/benefits',
        scope: 'flex.collaboration.benefits.read',
        doc: 'benefitscontroller_getitems_apiv2',
        name: 'list_benefits',
        query: ['createdAt', 'modifiedAt', '$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      get: {
        method: 'GET',
        path: '/benefits/{id}',
        scope: 'flex.collaboration.benefits.read',
        doc: 'benefitscontroller_getitem_apiv2',
        name: 'get_benefit',
      },
    },
  },
  {
    name: 'opportunity_status',
    path: '/opportunity-statuses',
    description: 'Status definitions for sales opportunities',
    operations: ['list'],
    contracts: {
      list: {
        method: 'GET',
        path: '/opportunity-statuses',
        scope: 'flex.community.opportunityStatuses.read',
        doc: 'opportunitystatusescontroller_getitems_apiv2',
        name: 'list_opportunity_statuses',
        query: ['$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
    },
  },
  {
    name: 'reception_flow',
    path: '/reception-flows',
    description: 'Visitor reception flow configurations',
    operations: ['list'],
    contracts: {
      list: {
        method: 'GET',
        path: '/reception-flows',
        scope: 'flex.community.receptionFlows.read',
        doc: 'receptionflowscontroller_getitems_apiv2',
        name: 'list_reception_flows',
        query: [
          '_id',
          'name',
          'type',
          'location',
          'enabled',
          '$select',
          '$cursorNext',
          '$cursorPrev',
          '$limit',
        ],
      },
    },
  },
  {
    name: 'secondary_currency',
    path: '/secondary-currencies',
    description: 'Secondary currency configurations for multi-currency billing',
    operations: ['list', 'get', 'update'],
    contracts: {
      list: {
        method: 'GET',
        path: '/secondary-currencies',
        scope: 'flex.settings.secondaryCurrencies.read',
        doc: 'secondarycurrenciescontroller_getitems_apiv2',
        name: 'list_secondary_currencies',
        query: ['$select', '$cursorNext', '$cursorPrev', '$limit'],
      },
      get: {
        method: 'GET',
        path: '/secondary-currencies/{id}',
        scope: 'flex.settings.secondaryCurrencies.read',
        doc: 'secondarycurrenciescontroller_getitem_apiv2',
        name: 'get_secondary_currency',
      },
      update: {
        method: 'PUT',
        path: '/secondary-currencies/{id}',
        scope: 'flex.settings.secondaryCurrencies.update',
        doc: 'secondarycurrenciescontroller_updateitem_apiv2',
        name: 'update_secondary_currency',
        body: {
          type: 'object',
          properties: {
            exchangeRate: {
              type: 'number',
            },
          },
        },
        requireBody: true,
      },
    },
  },
];
