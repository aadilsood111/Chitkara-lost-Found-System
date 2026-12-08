# Chitkara University Lost and Found System
**Course**: `24CAI0303 - Back End Engineering`  
**Campus**: Chitkara University, Chandigarh-Patiala National Highway (NH-64), Rajpura, Punjab - 140401  
**Project Team**: 3 Members  
**Tech Stack**: Full MERN Stack (MongoDB / Mongoose, Express.js, React + Vite + Tailwind CSS, Node.js, Socket.io, Multer)

---

## 📌 Project Overview
The **Chitkara Lost & Found System** is a unified campus portal engineered for students, faculty, and administrative staff at Chitkara University (Rajpura campus). It digitizes the process of reporting lost items, finding misplaced belongings, cross-matching items using a multi-location algorithm, and communicating securely via real-time 1-on-1 chat.

---

## 👥 3-Member Team Work Division (Viva & Report Ready)

| Team Member | Module & Role | Syllabus Topics Covered (Lectures 1–60) |
| :--- | :--- | :--- |
| **Member 1** | **Frontend & UI/UX Lead** | • React + Vite setup, Component architecture, State (`useState`, `useEffect`)<br>• Official Chitkara Chalkpad ERP-style Login/Register UI<br>• Dashboard with "Lost" & "Found" action boxes<br>• Tailwind CSS responsive layout & Lucide iconography |
| **Member 2** | **Backend Architecture & APIs Lead** | • Node.js runtime, Express HTTP Server, RESTful routing<br>• JWT Authentication middleware & bcrypt password encryption<br>• Mongoose schemas (`User`, `LostItem`, `FoundItem`, `Chat`)<br>• Multer file upload handling for item photographs |
| **Member 3** | **Matchmaking Algorithm & Real-time Chat Lead** | • Smart Category & 3-Location cross-matching algorithm<br>• Socket.io event-driven real-time chat between owner & finder<br>• Security identification proof verification mechanism<br>• "Item Handover Verified / Return" lifecycle management |

---

## 🚀 Key Features

1. **Official Chitkara Chalkpad ERP Themed Login**
   - Signature Chitkara Red branding (`#C4161C`) with official university logo.
   - Authentication via Student Roll Number or Chitkara Email (`@chitkara.edu.in`).
   - Institute and Academic Session selectors (CUIET, Session 2025-2026).
   - Pre-configured 1-click demo logins for viva evaluators.

2. **Dashboard with 2 Distinct Action Boxes**
   - **"Have you lost something?"** (Report misplaced belongings and trigger auto-matching).
   - **"Found something?"** (Report an item you discovered to help a peer).
   - Real-time campus counters (Active Lost, Found in Custody, Reunited Items).

3. **3 Suspected Campus Places in Lost Form**
   - Enter up to 3 locations you visited (e.g., *Edison Block*, *Square One Cafeteria*, *Central Library*).
   - Chitkara Rajpura campus autocomplete selector.

4. **Intelligent Matchmaking Engine**
   - Triggered immediately when a lost query is filed.
   - Matches items by **Category** + computes match score based on whether the found location matches **any of your 3 suspected places** + color matching!
   - Visual match percentage badges (e.g., `90% Match: Category + Found at Square One`).

5. **Real-time 1-on-1 Socket.io Chat**
   - Instant messaging room between the student who lost the item and the student who found it.
   - Safety prompts & "Ownership Verification Proof" tagging.
   - "Mark as Successfully Returned" button that marks both records as resolved!

6. **Dual Storage Engine (Instant Run Anywhere)**
   - Automatically connects to **MongoDB / MongoDB Atlas** when `MONGO_URI` is provided in `.env`.
   - Automatically activates persistent local storage if MongoDB is not installed locally, ensuring the demo runs 100% error-free in any viva or college lab computer.

---

## 💻 How to Run the Project

### Quick Launch (Windows)
Double-click `start-dev.bat` in the project root folder. It creates `server/.env` from the example configuration if needed, then starts both the backend server and frontend client automatically. Replace the example `JWT_SECRET` with a private random value before using the app beyond a local demo.

### Manual Launch

#### 1. Start the Backend Server (Port 5000)
```powershell
cd server
Copy-Item .env.example .env
# Set JWT_SECRET in .env to a private random value.
npm install
npm run dev
```
Backend health check: `http://localhost:5000/api/health`

#### 2. Start the Frontend Client (Port 5173)
```powershell
cd client
npm install
npm run dev
```
Open browser: `http://localhost:5173`

---

## 🔑 Demo Credentials (1-Click Login on Screen)
| Student Name | Roll Number | Chitkara Email | Password |
| :--- | :--- | :--- | :--- |
| **Alex Morgan** | `2400000001` | `alex.morgan@example.com` | `password123` |
| **Jordan Lee** | `2400000002` | `jordan.lee@example.com` | `password123` |
| **Taylor Kim** | `2400000003` | `taylor.kim@example.com` | `password123` |

---

## 📡 Backend API Endpoints (Postman Testing)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Student login (returns JWT token) |
| `POST` | `/api/auth/register` | Register new student |
| `GET` | `/api/auth/me` | Fetch authenticated profile |
| `POST` | `/api/items/lost` | Report lost item (with 3 suspected locations) |
| `GET` | `/api/items/lost` | List all lost reports (supports `?category=`) |
| `GET` | `/api/items/lost/:id/matches` | Run category & multi-location matching engine |
| `POST` | `/api/items/found` | Report found item |
| `GET` | `/api/items/found` | List all found items in custody |
| `GET` | `/api/items/stats` | Dashboard metrics |
| `POST` | `/api/chats/initiate` | Create/join chat room for an item |
| `GET` | `/api/chats/:roomId` | Get chat message history |
| `POST` | `/api/chats/:roomId/message` | Send message (REST fallback) |
| `POST` | `/api/chats/:roomId/resolve` | Mark item as returned/resolved |
| `POST` | `/api/upload` | Multer image upload |
