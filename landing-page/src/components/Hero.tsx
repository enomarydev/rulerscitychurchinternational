import { useEffect, useRef } from 'react';
import Scene from './Scene.tsx';
import { gsap } from 'gsap';

const Hero = () => {
  const heroRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(heroRef.current, { opacity: 0 }, { opacity: 1, duration: 2, delay: 1 });
  }, []);

  return (
    <section className="relative w-full h-screen mx-auto">
      <Scene />
      <div ref={heroRef} className="absolute top-[120px] w-full flex flex-col justify-center items-center text-center px-4">
        <h1 className="text-white text-5xl md:text-7xl font-bold ">Find Peace in His Presence</h1>
        <p className="mt-4 text-gray-300 text-lg md:text-xl max-w-2xl">
          A modern space for daily devotionals, prayer, and reflection. Connect with your faith, one day at a time.
        </p>
      </div>
    </section>
  );
};

export default Hero;
