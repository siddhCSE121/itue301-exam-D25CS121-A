# SwiftParcel

SwiftParcel is the ITUE301 AWDF Set A courier booking and tracking project.

## Stack

- Frontend: React with Vite and React Router
- Backend: Node.js and Express
- Database: MongoDB with Mongoose
- Authentication: bcryptjs and JSON Web Tokens

## Structure

- `frontend/` — customer and agent interface
- `backend/` — REST API, middleware, models, and event listener

## Local setup

1. Install Node.js and make sure MongoDB is available locally or through Atlas.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` and `JWT_SECRET`.
3. Copy `frontend/.env.example` to `frontend/.env` if the API URL differs from the local default.
4. Run `npm install` in both `backend/` and `frontend/`.
5. Start the API with `npm start` in `backend/` and the UI with `npm run dev` in `frontend/`.

Detailed task measurements and analysis will be added to this README as those features are built.
