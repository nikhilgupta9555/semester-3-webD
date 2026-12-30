// Experiment 1:
// 1. Create a custom EventEmitter that triggers "greet" or "exit"
// 2. Simulate DOM-like event handling in Node.js using events
// 3. Visualize the event loop using setTimeout, setImmediate, and process.nextTick

const EventEmitter = require('events');
const fs = require('fs');

// ---------------------------------------------------------------------------
// Part 1: Custom EventEmitter triggering "greet" and "exit"
// ---------------------------------------------------------------------------
console.log('=== Part 1: Custom EventEmitter ("greet" & "exit") ===');

class CustomEmitter extends EventEmitter {
  greet(name) {
    this.emit('greet', name);
  }

  exit(code = 0) {
    this.emit('exit', code);
  }
}

const myEmitter = new CustomEmitter();

myEmitter.on('greet', (name) => {
  console.log(`[greet] Hello, ${name}! Welcome to Node.js EventEmitter.`);
});

myEmitter.once('exit', (code) => {
  console.log(`[exit] Application exiting cleanly with code ${code}.`);
});

myEmitter.greet('Alice');
myEmitter.greet('Bob');
myEmitter.exit(0);
// Since "exit" uses .once(), this second call will not trigger the listener again
myEmitter.exit(1);

// ---------------------------------------------------------------------------
// Part 2: Simulate DOM-like event handling in Node.js using events
// ---------------------------------------------------------------------------
console.log('\n=== Part 2: DOM-like Event Handling ===');

class DOMElement extends EventEmitter {
  constructor(tagName, id) {
    super();
    this.tagName = tagName;
    this.id = id;
  }

  addEventListener(eventName, handler) {
    this.on(eventName, handler);
  }

  removeEventListener(eventName, handler) {
    this.off(eventName, handler);
  }

  dispatchEvent(eventName, eventData = {}) {
    const event = {
      type: eventName,
      target: { tagName: this.tagName, id: this.id },
      timestamp: new Date().toISOString(),
      ...eventData,
    };
    this.emit(eventName, event);
  }
}

const submitBtn = new DOMElement('button', 'submit-btn');
const nameInput = new DOMElement('input', 'username-input');

const onButtonClick = (e) => {
  console.log(`[DOM click] #${e.target.id} (${e.target.tagName}) clicked at ${e.timestamp}`);
};

const onButtonHover = (e) => {
  console.log(`[DOM mouseover] Cursor hovered over #${e.target.id}`);
};

submitBtn.addEventListener('click', onButtonClick);
submitBtn.addEventListener('mouseover', onButtonHover);

nameInput.addEventListener('change', (e) => {
  console.log(`[DOM change] #${e.target.id} value changed to "${e.value}"`);
});

nameInput.dispatchEvent('change', { value: 'Aarav' });
submitBtn.dispatchEvent('mouseover');
submitBtn.dispatchEvent('click');

// Demonstrate removing a listener
submitBtn.removeEventListener('mouseover', onButtonHover);
submitBtn.dispatchEvent('mouseover'); // No output expected

// ---------------------------------------------------------------------------
// Part 3: Visualize the Event Loop (setTimeout, setImmediate, process.nextTick)
// ---------------------------------------------------------------------------
console.log('\n=== Part 3: Event Loop Visualization ===');

console.log('1. [Sync] Start of script');

setTimeout(() => {
  console.log('5. [Timers] setTimeout (0ms) - top level');
}, 0);

setImmediate(() => {
  console.log('6. [Check] setImmediate - top level');
});

Promise.resolve().then(() => {
  console.log('4. [Microtask] Promise.then callback');
});

process.nextTick(() => {
  console.log('3. [nextTick] process.nextTick callback (highest microtask priority)');
});

// Inside an I/O callback, setImmediate ALWAYS fires before setTimeout(0)
fs.readFile(__filename, () => {
  console.log('--- Inside fs.readFile I/O callback ---');

  setTimeout(() => {
    console.log('C. [I/O -> Timers] setTimeout (0ms)');
  }, 0);

  setImmediate(() => {
    console.log('B. [I/O -> Check] setImmediate (runs before setTimeout inside I/O)');
  });

  process.nextTick(() => {
    console.log('A. [I/O -> nextTick] process.nextTick (runs immediately after I/O callback)');
  });
});

console.log('2. [Sync] End of script');
