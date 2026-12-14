# Dependencies stage
FROM node:26-alpine AS deps

# git: the @fullybakedlabs/analytics dependency is installed from GitHub
RUN apk add --no-cache libc6-compat git
RUN npm install -g pnpm
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./
RUN if [ -f pnpm-lock.yaml ]; then pnpm install --frozen-lockfile; else pnpm install; fi

# Builder stage
FROM node:26-alpine AS builder
RUN npm install -g pnpm
WORKDIR /app

# Copy dependencies
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Set build-time environment variables
# Render automatically makes envVars available during build
ARG NEXT_PUBLIC_API_URL=https://image-optimizer-1t9i.onrender.com
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
# Umami analytics (optional). Both empty = tracking off (no script, no requests).
ARG NEXT_PUBLIC_UMAMI_HOST=
ARG NEXT_PUBLIC_UMAMI_WEBSITE_ID=
# Optional tracker file name on the Umami host; empty = script.js.
ARG NEXT_PUBLIC_UMAMI_SCRIPT_NAME=
ENV NEXT_PUBLIC_UMAMI_HOST=${NEXT_PUBLIC_UMAMI_HOST}
ENV NEXT_PUBLIC_UMAMI_WEBSITE_ID=${NEXT_PUBLIC_UMAMI_WEBSITE_ID}
ENV NEXT_PUBLIC_UMAMI_SCRIPT_NAME=${NEXT_PUBLIC_UMAMI_SCRIPT_NAME}

# Build the application
RUN pnpm run build

# Runner stage
FROM node:26-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built application
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy package.json for standalone server
COPY --from=builder /app/package.json ./package.json

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
