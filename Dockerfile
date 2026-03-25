# Build Stage
FROM node:20-alpine AS builder

WORKDIR /app

# Define package files
COPY package*.json ./

# Install ALL dependencies needed to compile the Vue code
RUN npm install

# Copy source code
COPY . .

# Generate Prisma Engine for Linux Alpine
RUN npx prisma generate

# Build the Nuxt Nitro Server
RUN npm run build

# Production Stage
FROM node:20-alpine

WORKDIR /app

# Install openssl for the Prisma Engine
RUN apk add --no-cache openssl

# Copy only the compiled server output and prisma configuration
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Environment Variables
ENV NODE_ENV=production
ENV PORT=3000
# IMPORTANT: In production, map a volume to /app/prisma/prod.db so you don't lose data on restart!
ENV DATABASE_URL="file:./prisma/prod.db"

EXPOSE 3000

# Start Nuxt 3 Nitro Server
CMD ["node", ".output/server/index.mjs"]
