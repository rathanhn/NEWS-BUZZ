import { EventEmitter } from 'events';

// This is a global event emitter to handle app-wide events
export const errorEmitter = new EventEmitter();
