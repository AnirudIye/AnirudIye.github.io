import { createRoot } from 'react-dom/client';
import '@fontsource-variable/mona-sans/wdth.css';
import './styles.css';
import './personal.css';
import Personal from './Personal';

createRoot(document.getElementById('root')!).render(<Personal />);
