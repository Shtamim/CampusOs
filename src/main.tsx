import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const app = initializeApp(firebaseConfig);

createRoot(document.getElementById('root')!).render(<App />);
