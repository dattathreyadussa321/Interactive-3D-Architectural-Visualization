import './styles/main.css';
import { Application } from './core/Application';
try { new Application(); } catch (error) {
  const status = document.querySelector<HTMLElement>('#status')!;
  status.hidden = false;
  status.textContent = `Unable to start: ${error instanceof Error ? error.message : String(error)}`;
  console.error(error);
}
