#Pulling the node image
FROM node:18


#set the working directory
WORKDIR /usr/src/app

COPY package.json ./

#install the packages
RUN npm install


#Copy the rest of the application codes and assets
COPY . .


#Expose the backend port
EXPOSE 5000

#Run the start command
CMD ["npm","start"]