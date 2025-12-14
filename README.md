
# Sweet Shop Full Stack

 A full-stack Sweet Shop Management System.
 


## Installation

server

```bash
  cd backend
  npm install
  npm run dev
```

client
```bash
  cd frontend
  npm install
  npm run dev
```

Set up the .env file for mongodb uri


## Tech Stack

**Client:** React, TailwindCSS

**Server:** Node, Express


## Detailed Explanation

I used tdd with commits done for every new feature added.
The project has two dirs one backend which uses nodejs and express, and frontend which uses react.

The backend is fully functional with proper testing done.

All the below apis are done
Backend API (RESTful)

API Endpoints(JWT used):
Auth: POST /api/auth/register, 
POST /api/auth/login

Sweets (Protected):
POST /api/sweets: Add a new sweet.
GET /api/sweets: View a list of all available sweets.
GET /api/sweets/search: Search for sweets by name, category, or price range.
PUT /api/sweets/:id: Update a sweet's details.
DELETE /api/sweets/:id: Delete a sweet (Admin only).
Inventory (Protected):
POST /api/sweets/:id/purchase: Purchase a sweet, decreasing its quantity.
POST /api/sweets/:id/restock: Restock a sweet, increasing its quantity (Admin only).

The frontend is still in development process. Its ui and interations with admin is ongoing.


## My AI Usage

I used Gemini 2.5 Flash Generative AI in my development process, for generating initial boilerplates for the code and generating basic functionalities.
Also I used AI to write meaingful commit messages which were more comprehensive.

Also for debugging errors Gemini 2.5 Flash model was used to identify the problem and solve it.

In conclusions I can say tha gen ai helped my development process to seamless and faster.
## Screenshots

This is the prototye of the ui design which I made under short period of time.
![App Screenshot](./ui-mockup.png)

As mentioned earlier the frontend integration is still ongoing.

Below Screenshots are the design template files which I will be taking as a reference for the project.
The ui of my fornted application will appear exatly like the design file attached below.

![App Screenshot](https://cdn.dribbble.com/userupload/43160200/file/original-19b12e2376b98d7f46f2060a6e5b6194.png?resize=752x&vertical=center)
[courtesy](https://dribbble.com/IconicGraphics)