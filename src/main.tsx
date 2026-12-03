import {createRoot} from 'react-dom/client';
import {HashRouter} from 'react-router';
import {EntryApp} from './components/entry/EntryApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <HashRouter useTransitions={false}>
    <EntryApp />
  </HashRouter>,
);
