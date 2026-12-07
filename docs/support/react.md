# React (beginner guide)

## What is React?

**React** is a library for building the parts of a web page that users see and interact with. A library is a collection of ready-made code that your project calls. React is maintained by Meta and is one of the most widely used tools for building websites.

React lets you describe a screen as a set of **components**: reusable pieces such as a button, a scoreboard, or a word input box. When something changes, such as a player submitting a word, React updates only the parts of the screen that need to change.

## Key terms

| Term | Plain meaning |
| --- | --- |
| **Component** | A reusable piece of the screen, written as a function that returns what should be shown. |
| **JSX** | A way of writing the screen description inside TypeScript. It looks like HTML, for example `<button>Start game</button>`. |
| **Props** | Information passed into a component from its parent, like arguments to a function. |
| **State** | Information a component remembers while it is on screen, such as the current word or the list of players. |
| **Hook** | A special function, whose name starts with `use`, that connects a component to React features such as state. Examples: `useState`, `useEffect`, `useReducer`. |
| **Effect** | Code that runs because something changed, for example starting a timer or loading the dictionary. |
| **Reducer** | A function that takes the current state and an action (such as "submit a word") and returns the new state. |
| **Render** | Turning components into what appears on the screen. |
| **Strict mode** | A development-only check that flags risky patterns. It does not change the finished game. |

## How React works, in more detail

### 1. Components describe the screen

A component is a function that returns JSX. Here is a simplified example from the idea behind this project:

```tsx
function Greeting({ name }: { name: string }) {
  return <p>Hello, {name}!</p>;
}
```

`Greeting` receives `name` as a prop and shows it. Components can be placed inside other components, which builds the whole screen as a tree.

### 2. State remembers what is happening

When a value changes over time, it belongs in state. React re-draws the component when state changes.

```tsx
const [screen, setScreen] = useState<'menu' | 'game'>('menu');
```

- `screen` holds the current value.
- `setScreen` is the only way to change it. Calling it asks React to redraw.

In Word2Word, `App` uses state to choose between the main menu, the setup screen, the game board, and the results page.

### 3. Reducers handle complex changes

A game has many kinds of change: a move, a skip, a new turn. Instead of spreading that logic across many state variables, Word2Word keeps the whole game in one object and changes it through a reducer. Each change is an **action**, and the reducer decides what the new game state is. The rules are in one place, which makes them easy to test. See [architecture.md](../architecture.md).

### 4. Effects connect React to the outside world

Some work happens outside the screen, such as a timer, or downloading the word list. Effects run that work when a component appears or when chosen values change, and they clean up after themselves.

### 5. Rendering to the page

The starting point is `src/main.tsx`. It finds the `<div id="root">` in `index.html` and asks React to draw the `App` component inside it. From then on, React handles all screen updates.

## Relevance to Word2Word

| Part of the game | React feature used |
| --- | --- |
| Screens (menu, setup, game, results) | Components and state in `App.tsx` |
| Game rules and turns | `useReducer` with `gameReducer.ts` |
| Word input, buttons, scoreboard | Components such as `WordInput`, `TurnControls`, `Scoreboard` |
| Loading the dictionary | Effects in the dictionary hooks |
| Timers for each player | A hook, `usePlayerTimer`, that updates every 250 ms |

The project uses **React 19** and writes its components in TypeScript (`.tsx` files). See [TypeScript](./typescript.md) for what those files are.

## What the browser actually receives

React is written in JavaScript and runs in the browser. When you publish the game, the build step packages React and the game's code into a few files in `dist/`. Players download those files; they never see the TypeScript source or install React.

## Where to go next

- [Architecture](../architecture.md): how the components fit together.
- [Components and functions](../components-and-functions.md): what each file does.
- [npm](./npm.md): how React is installed for this project.
