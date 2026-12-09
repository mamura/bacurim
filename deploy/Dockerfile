ARG NODE_IMAGE=node:24-alpine@sha256:8a32c8cf649a49915a66e81e7a609223c708d0adabf288ee3f4077d765542f85
FROM ${NODE_IMAGE} AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
FROM ${NODE_IMAGE} AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_ORIGIN
ENV NEXT_PUBLIC_API_ORIGIN=${NEXT_PUBLIC_API_ORIGIN} NEXT_TELEMETRY_DISABLED=1
RUN test -n "$NEXT_PUBLIC_API_ORIGIN" && mkdir -p public && npm run build
FROM ${NODE_IMAGE} AS runtime
WORKDIR /app
ARG NEXT_PUBLIC_API_ORIGIN
ARG RELEASE_VERSION
ARG SOURCE_REVISION
LABEL org.opencontainers.image.version=${RELEASE_VERSION} org.opencontainers.image.revision=${SOURCE_REVISION}
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 BUILD_API_ORIGIN=${NEXT_PUBLIC_API_ORIGIN} NEXT_PUBLIC_API_ORIGIN=${NEXT_PUBLIC_API_ORIGIN} RELEASE_VERSION=${RELEASE_VERSION}
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --chown=node:node deploy/check-runtime.mjs deploy/check-runtime.mjs
COPY --chown=node:node deploy/entrypoint.sh deploy/entrypoint.sh
USER node
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=3s --start-period=10s --retries=12 CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["sh","deploy/entrypoint.sh"]
