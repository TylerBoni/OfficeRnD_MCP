FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json tsconfig*.json ./
COPY packages/sdk/package.json packages/sdk/
COPY packages/core/package.json packages/core/
COPY packages/mcp/package.json packages/mcp/
COPY packages/vscode/package.json packages/vscode/
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY packages/sdk packages/sdk
COPY packages/core packages/core
COPY packages/mcp packages/mcp
RUN npm run build -w @officernd/sdk && npm run build -w @officernd/core && npm run build -w @officernd/mcp && npm prune --omit=dev --ignore-scripts --no-audit --no-fund

FROM node:22-bookworm-slim
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/sdk/package.json ./packages/sdk/
COPY --from=build /app/packages/core/package.json ./packages/core/
COPY --from=build /app/packages/mcp/package.json ./packages/mcp/
COPY --from=build /app/packages/sdk/dist ./packages/sdk/dist
COPY --from=build /app/packages/core/dist ./packages/core/dist
COPY --from=build /app/packages/mcp/dist ./packages/mcp/dist
COPY deploy/config.mjs deploy/daemon.mjs ./deploy/
RUN chmod -R a+rX /app/packages /app/deploy
USER node
CMD ["node", "deploy/daemon.mjs"]
