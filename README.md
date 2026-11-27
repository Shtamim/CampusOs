<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:6366F1,50:8B5CF6,100:06B6D4&height=240&section=header&text=CampusOs&fontSize=80&fontColor=ffffff&fontAlignY=38&desc=Your%20all-in-one%20university%20assessment%20organizer&descSize=20&descAlignY=60&animation=fadeIn" alt="CampusOs Banner" width="100%"/>

<br/>

<a href="https://github.com/Shtamim/CampusOs">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=3000&pause=1000&color=8B5CF6&center=true&vCenter=true&width=620&lines=Organize+assignments+%26+exams+in+one+place;Never+miss+a+deadline+again;Built+with+React+%2B+Firebase;Made+by+a+student%2C+for+students+%F0%9F%8E%93" alt="Typing SVG" />
</a>

<br/><br/>

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Gemini](https://img.shields.io/badge/Gemini_API-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)

![Stars](https://img.shields.io/github/stars/Shtamim/CampusOs?style=flat-square&color=8B5CF6)
![Forks](https://img.shields.io/github/forks/Shtamim/CampusOs?style=flat-square&color=6366F1)
![Issues](https://img.shields.io/github/issues/Shtamim/CampusOs?style=flat-square&color=06B6D4)
![Last Commit](https://img.shields.io/github/last-commit/Shtamim/CampusOs?style=flat-square&color=22C55E)

<br/>

**[✨ Features](#-features) · [🛠 Tech Stack](#-tech-stack) · [🚀 Getting Started](#-getting-started) · [📁 Structure](#-project-structure) · [🗺 Roadmap](#-roadmap) · [🤝 Contributing](#-contributing)**

</div>

<br/>

## 🎓 About

**CampusOs** is an all-in-one web app that helps university students take control of their academic life. Assignments, quizzes, exams, presentations, and deadlines usually end up scattered across chat groups, notebooks, and memory. CampusOs brings everything into a single, clean dashboard so you always know **what's due, when, and what to do next**.

It pairs a modern, animated interface with a **Firebase backend** for secure authentication and real-time data sync, so your academic life follows you across every device.

<br/>

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 📚 Assessment Management
Track assignments, quizzes, mid-terms, finals, presentations and lab work in one place, organized by course with clear status and priority.

</td>
<td width="50%" valign="top">

### ⏰ Deadline Tracking
See upcoming deadlines at a glance with due dates and urgency indicators, so nothing sneaks up on you.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🔐 Secure Authentication
Sign in securely with Firebase Authentication. Your data stays private and tied to your account.

</td>
<td width="50%" valign="top">

### ☁️ Real-Time Cloud Sync
Powered by Firebase, your data syncs instantly across phone, tablet, and laptop. Start on one device, continue on another.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🤖 AI-Powered Assistance
Integrated with the **Google Gemini API** to help you plan, summarize, and study smarter.

</td>
<td width="50%" valign="top">

### 🎨 Modern, Fluid UI
A clean interface built with Tailwind CSS, smooth **Motion** animations, and crisp Lucide icons, fully responsive on every screen size.

</td>
</tr>
</table>

> 💡 *Feature list reflects the current direction of CampusOs and grows with every release. See the [Roadmap](#-roadmap).*

<br/>

## 🛠 Tech Stack

| Layer | Technology |
|:------|:-----------|
| **Frontend** | React 19, TypeScript, Vite |
| **Styling** | Tailwind CSS v4 |
| **Animation & Icons** | Motion, Lucide React |
| **Backend / Database** | Firebase (Auth + Firestore) |
| **AI** | Google Gemini API (`@google/genai`) |
| **Server Utilities** | Express, dotenv |

<br/>

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or newer
- A [Firebase](https://console.firebase.google.com/) project
- A [Gemini API key](https://aistudio.google.com/apikey)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Shtamim/CampusOs.git
cd CampusOs

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
```

### Configure environment

Open `.env.local` and fill in your keys:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Then add your Firebase project configuration as required by the app (see `.env.example` for all expected variables).

### Run it

```bash
npm run dev
```

Open **http://localhost:3000** and you're in. 🎉

### Available scripts

| Command | Description |
|:--------|:------------|
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Create an optimized production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Type-check the project with TypeScript |
| `npm run clean` | Remove build artifacts |

<br/>

## 📁 Project Structure

```
CampusOs/
├── public/            # Static assets
├── src/               # Application source code
├── index.html         # App entry point
├── vite.config.ts     # Vite configuration
├── tsconfig.json      # TypeScript configuration
├── .env.example       # Environment variable template
└── package.json
```

<br/>

## 🗺 Roadmap

- [x] Modern responsive UI
- [x] Firebase backend integration
- [x] Gemini AI integration
- [ ] Push / email deadline reminders
- [ ] Calendar view & timetable
- [ ] GPA & grade calculator
- [ ] Shared study groups
- [ ] Dark / light theme toggle
- [ ] Installable PWA with offline support

<br/>

## 🤝 Contributing

Contributions, ideas, and bug reports are very welcome!

1. Fork the repository
2. Create your branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "Add amazing feature"`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

<br/>

## 👤 Author

<div align="center">

**Made with 💜 by [Shtamim](https://github.com/Shtamim)**

If CampusOs helps you, consider giving it a ⭐. It means a lot!

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:06B6D4,50:8B5CF6,100:6366F1&height=120&section=footer" width="100%" alt="footer"/>

</div>
