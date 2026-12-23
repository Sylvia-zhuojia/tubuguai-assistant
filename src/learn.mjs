import { fileURLToPath } from 'node:url';
export const GUIDE = fileURLToPath(new URL('../README.md', import.meta.url));
export const FAQ = fileURLToPath(new URL('../docs/faq.md', import.meta.url));
export const learnUrl = () => '/help';
export const learnOn = cfg => cfg?.learnLinks !== false;
