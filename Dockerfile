# 1. Use an official Node.js image as the base
FROM node:18

# 2. Set the directory inside the container where our code will live
WORKDIR /usr/src/app

# 3. Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# 4. Copy the rest of your application code
COPY . .

# 5. Tell Docker which port the app listens on (Internal only!)
EXPOSE 3000

# 6. The command to start your server
CMD [ "node", "server.js" ]


#Why this order?
# A tech lead knows that build speed matters. Docker uses "layers."
#By copying the package.json and running npm install before copying the rest of the code, Docker caches the heavy installation step. 
#If you change a line of code in server.js, Docker doesn't have to re-download all your libraries—it only updates the code layer. 
#This makes your "CI/CD" (Continuous Integration/Continuous Deployment) much faster.