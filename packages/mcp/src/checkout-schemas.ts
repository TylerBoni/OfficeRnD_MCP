// Derived from the OfficeRnD v2 checkout and checkout/summary request DTOs.
export const checkoutSchemas = {
  preview: {
    type: 'object',
    required: ['member'],
    properties: {
      member: {
        type: 'string',
      },
      location: {
        type: 'string',
      },
      memberships: {
        type: 'array',
        items: {
          type: 'object',
          required: ['plan', 'startDate'],
          properties: {
            plan: {
              type: 'string',
            },
            startDate: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
            price: {
              type: 'number',
            },
            addOns: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
          },
        },
      },
      fees: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            plan: {
              type: 'string',
            },
            date: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
          },
        },
      },
      booking: {
        type: 'object',
        required: ['start', 'end', 'resource'],
        properties: {
          start: {
            type: 'string',
            format: 'date-time',
          },
          end: {
            type: 'string',
            format: 'date-time',
          },
          resource: {
            type: 'string',
          },
          member: {
            type: 'string',
          },
          company: {
            type: 'string',
          },
          price: {
            type: 'number',
          },
          isFree: {
            type: 'boolean',
          },
          isTentative: {
            type: 'boolean',
          },
          extras: {
            type: 'array',
            items: {
              type: 'object',
              required: ['_id', 'count'],
              properties: {
                _id: {
                  type: 'string',
                },
                count: {
                  type: 'number',
                },
              },
            },
          },
        },
      },
      discountCode: {
        type: 'string',
      },
      cardType: {
        type: 'string',
      },
      paymentMethod: {
        type: 'string',
        enum: ['card', 'ach'],
      },
    },
  },
  execute: {
    type: 'object',
    required: ['member', 'options'],
    properties: {
      member: {
        type: 'string',
      },
      location: {
        type: 'string',
      },
      memberships: {
        type: 'array',
        items: {
          type: 'object',
          required: ['plan', 'startDate'],
          properties: {
            plan: {
              type: 'string',
            },
            startDate: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
            price: {
              type: 'number',
            },
            addOns: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
          },
        },
      },
      fees: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            plan: {
              type: 'string',
            },
            date: {
              type: 'string',
            },
            location: {
              type: 'string',
            },
          },
        },
      },
      booking: {
        type: 'object',
        required: ['start', 'end', 'resource'],
        properties: {
          start: {
            type: 'string',
            format: 'date-time',
          },
          end: {
            type: 'string',
            format: 'date-time',
          },
          resource: {
            type: 'string',
          },
          member: {
            type: 'string',
          },
          company: {
            type: 'string',
          },
          price: {
            type: 'number',
          },
          isFree: {
            type: 'boolean',
          },
          isTentative: {
            type: 'boolean',
          },
          extras: {
            type: 'array',
            items: {
              type: 'object',
              required: ['_id', 'count'],
              properties: {
                _id: {
                  type: 'string',
                },
                count: {
                  type: 'number',
                },
              },
            },
          },
          description: {
            type: 'string',
          },
          title: {
            type: 'string',
          },
        },
      },
      discountCode: {
        type: 'string',
      },
      documents: {
        type: 'array',
        items: {
          type: 'string',
        },
      },
      options: {
        type: 'object',
        required: [
          'shouldSendInvoice',
          'shouldInvoiceImmediately',
          'shouldChargeImmediately',
          'shouldRequireCreditCard',
        ],
        properties: {
          shouldSendInvoice: {
            type: 'boolean',
          },
          shouldInvoiceImmediately: {
            type: 'boolean',
          },
          shouldChargeImmediately: {
            type: 'boolean',
          },
          shouldRequireCreditCard: {
            type: 'boolean',
          },
        },
      },
      paymentProvider: {
        type: 'object',
        required: ['providerType'],
        properties: {
          providerType: {
            type: 'string',
            enum: ['stripe'],
          },
          cardType: {
            type: 'string',
          },
          setupIntent: {
            type: 'string',
          },
          paymentIntent: {
            type: 'string',
          },
          method: {
            type: 'string',
            enum: ['card', 'ach', 'sepa', 'sepa_debit', 'bacs', 'becs', 'pad', 'cashapp', 'ideal'],
          },
          shouldSavePaymentDetails: {
            type: 'boolean',
          },
        },
      },
      notifications: {
        type: 'object',
        required: ['member', 'admin'],
        properties: {
          member: {
            type: 'boolean',
          },
          admin: {
            type: 'boolean',
          },
        },
      },
      signatureMeta: {
        type: 'string',
      },
      shouldRequestApproval: {
        type: 'boolean',
      },
    },
  },
} as const;
