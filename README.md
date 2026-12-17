# akkicsb2c: B2C Composable Storefront with an AI shopping assistant

An SAP Commerce **B2C storefront** built on **Composable Storefront (Spartacus) 2211.19** and Angular 17, extended with an **AI shopping assistant** that can search, compare and fill the cart for the signed-in shopper.

## Features

- **Spartacus B2C storefront** for the `electronics-spa` site, talking to SAP Commerce over OCC.
- **Assistant panel on every page:** the `<occ-agent-panel>` web component, given the shopper's OCC token and active cart. When the agent changes the cart, the Spartacus mini-cart refreshes, and product links route inside the storefront.
- **Actions confirmed by the shopper:** `/agent/confirm/:id` is where a signed-in shopper confirms an action an outside assistant prepared over MCP, such as placing an order. The assistant itself can never confirm.
- **My Account > Connected assistants:** shoppers see and manage the assistants connected to their account.
- **CMS-driven agent pages,** with in-page `#section` links that scroll to their section.

## Prerequisites

- Node 18+ and Angular CLI 17
- SAP Commerce 2211 with the `electronics-spa` site, OCC at `https://localhost:9002`
- The agent service from [sap-commerce-customisations](https://github.com/AkshayaKumarBehera/sap-commerce-customisations) (`agentic-storefront/agent-service`), running at `http://localhost:8787`

## Run it

```bash
yarn install        # or npm install
ng serve            # http://localhost:4200
```

The OCC base URL is in `src/app/spartacus/spartacus-configuration.module.ts`; the agent service URL is `AGENT_SERVICE_URL` in `src/app/agent-panel/agent-panel.component.ts`.

| Command | What it does |
|---|---|
| `ng serve` | Development server with live reload |
| `ng build` | Production build into `dist/` |
| `ng test` | Unit tests |

## Related projects

These repositories together make up an agentic commerce suite: a commerce platform, storefronts, an SAP Commerce integration, and AI assistants that shop through governed APIs.

| Repository | What it is |
|---|---|
| [EComProject](https://github.com/AkshayaKumarBehera/EComProject) | Headless, multi-store, multi-country commerce platform (Spring Boot, Angular, PostgreSQL) with REST and GraphQL APIs |
| [sap-commerce-customisations](https://github.com/AkshayaKumarBehera/sap-commerce-customisations) | SAP Commerce 2211 extensions and an agentic storefront service over OCC |
| [akkicsb2c](https://github.com/AkshayaKumarBehera/akkicsb2c) | B2C Composable Storefront (Spartacus 2211) with an AI shopping assistant |
| [akkicsb2b](https://github.com/AkshayaKumarBehera/akkicsb2b) | B2B Composable Storefront (Spartacus 2211) with an AI buying assistant |
| [omniroute-mcp](https://github.com/AkshayaKumarBehera/omniroute-mcp) | TypeScript client, CLI and MCP server for the OmniRoute AI gateway |
| [akkiai-streamlit-chatbot](https://github.com/AkshayaKumarBehera/akkiai-streamlit-chatbot) | Multi-user Streamlit chatbot with persistent Postgres chat history |

## Author

**Akshaya Kumar Behera**, Full Stack and Enterprise Commerce Architect (Java, Angular, SAP Commerce). [GitHub profile](https://github.com/AkshayaKumarBehera)

## License

Released under the [MIT License](LICENSE). Copyright © 2026 Akshaya Kumar Behera.
You may use, copy, modify and distribute the code, as long as the copyright and licence notice are kept.
