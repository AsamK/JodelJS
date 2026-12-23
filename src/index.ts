import '../style/reset.scss';
import '../style/main.scss';
import './app/main';
import { registerServiceWorker } from './app/serviceWorker';

if (import.meta.env.PROD) {
    registerServiceWorker();
}
