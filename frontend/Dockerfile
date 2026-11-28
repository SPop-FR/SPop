# First stage: Build the Angular application, ok for angular 22
FROM node:26-alpine AS build-stage

# Set the working directory in the container, recommended on Github
WORKDIR /home/node/app

# Copy package.json and package-lock.json first to leverage Docker cache
COPY package.json package-lock.json ./

# nmp ci, is better than npm install, because it installs exactly what is in package-lock.json, ensuring consistent builds. 
RUN npm ci

# Copy the rest of the application code to the working directory
COPY . .

# Build the Angular application for production
RUN npm run build -- --configuration production

# Use a lightweight Nginx image to serve the Angular application
FROM nginxinc/nginx-unprivileged:1.31.3-alpine

# Copy the custom Nginx configuration file to the appropriate location in the container
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy the built Angular application from the build stage to the Nginx HTML directory
COPY --from=build-stage /home/node/app/dist/spop-app/browser /usr/share/nginx/html

# Expose port 8080 for the application
EXPOSE 8080

# Use CMD instead of ENTRYPOINT for flexibility and to allow users to override the command if needed
# "daemon off;" forces Nginx to run in the foreground. 
# If it runs in the background (its default behavior), the Docker container will immediately exit.
CMD ["nginx", "-g", "daemon off;"]