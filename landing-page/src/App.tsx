import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Hero from './components/Hero';

function App() {
  return (
    <div className="relative z-0 bg-primary">
      <Hero />
    </div>
  );
}

export default App;
export {
  Hero
}