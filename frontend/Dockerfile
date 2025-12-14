# --------------------
# STAGE 1: Build Dependencies and Application
# --------------------
FROM node:20-alpine AS builder

# Set working directory inside the container
WORKDIR /app

# Disable Next.js telemetry
ENV NEXT_TELEMETRY_DISABLED=1

# Copy package files first to leverage caching
COPY package.json package-lock.json* ./

# Install dependencies (npm ci is preferred for reproducible builds)
RUN npm ci --legacy-peer-deps || npm install --legacy-peer-deps

# Copy all source files
COPY . .

# Run the Next.js build
RUN npm run build

# --------------------
# STAGE 2: Production Runtime
# --------------------
# Use a minimal node image for the final runtime
FROM node:20-alpine AS runner

# Set working directory for the runtime
WORKDIR /app

# Set the environment variable for production
ENV NODE_ENV=production

# Copy the built application files from the builder stage
# These include the necessary production node modules and the .next folder
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.mjs ./

# Expose the application port
EXPOSE 3000

# Start the Next.js application
CMD ["npm", "run", "start"]