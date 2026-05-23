
### React New React App
Inside client folder run

```bash
 npm create vite@latest . -- --template react-ts
```

Step 1: Create the React Project
Open your terminal (or Command Prompt/PowerShell) and run:
npm create vite@latest my-app -- --template react-ts
This command initializes a new React project named my-app using TypeScript.

Step 2: Install Dependencies
Once the project is created, navigate into the directory and install the necessary packages:
cd client
npm install

Step 3: Install Tailwind CSS
Since you want to use Tailwind CSS, install it and its dependencies:
npm install -D tailwindcss postcss autoprefixer

Initialize Tailwind CSS:
npx tailwindcss init -p


Configure the content path in vite.config.js:
// vite.config.js
```bash
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
})

```


Step 4: Start the Development Server
Finally, run the development server to see your application in action:
npm run dev