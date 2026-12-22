import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

// Ігри завантажуються ліниво: під навантаженням першому імпорту буває мало 1 секунди.
configure({ asyncUtilTimeout: 4000 });
