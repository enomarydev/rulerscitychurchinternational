import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CarouselDemo } from './CarouselDemo';

const LandingPage = () => {
  useEffect(() => {
    // Load YouTube IFrame API
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    // Create YouTube player when API is ready
    window.onYouTubeIframeAPIReady = () => {
      const player = new window.YT.Player('youtube-player', {
        videoId: 'ss-WYgF5xhE',
        playerVars: {
          'autoplay': 1,
          'controls': 0,
          'showinfo': 0,
          'rel': 0,
          'loop': 1,
          'mute': 0,
          'playsinline': 1,
          'playlist': 'ss-WYgF5xhE',
          'enablejsapi': 1,
          'modestbranding': 1,
          'origin': window.location.origin
        },
        events: {
          'onReady': (event) => {
            try {
              event.target.unMute();
              event.target.playVideo();
            } catch (e) {
              console.log("Autoplay with sound was prevented:", e);
            }
          },
          'onStateChange': (event) => {
            // When video ends, restart it
            if (event.data === window.YT.PlayerState.ENDED) {
              event.target.seekTo(0);
              event.target.playVideo();
            }
          }
        }
      });
    };

    return () => {
      if (window.YT && window.YT.Player) {
        const iframe = document.getElementById('youtube-player');
        if (iframe) {
          iframe.src = '';
        }
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4 overflow-hidden relative">
      {/* Video Background - Full Screen */}
      <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
        <div className="absolute inset-0 bg-black/60 z-10"></div>
        
        {/* Background Image Fallback */}
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center"
          style={{
            backgroundImage: 'url(/images/landing-hero.jpg)',
            opacity: 0.7,
            zIndex: 5
          }}
        ></div>
        
        <div 
          id="youtube-player"
          className="w-full h-full object-cover"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '100%',
            height: '100%',
            transform: 'translate(-50%, -50%)',
            objectFit: 'cover',
            pointerEvents: 'none',
            zIndex: 10
          }}
        ></div>
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="max-w-3xl mx-auto bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm p-8 rounded-xl shadow-2xl text-center"
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5, type: 'spring', stiffness: 100 }}
            className="mb-8"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-primary-600 dark:text-primary-400 mb-4">
              Reverend Victor Chimere
            </h1>
            <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 font-medium mb-2">
              Man of God | Teacher | Mentor
            </p>
            <div className="w-24 h-1 bg-primary-500 mx-auto my-4 rounded-full"></div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="mb-8"
          >
            <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Welcome to the official devotional platform of Reverend Victor Chimere. 
              Experience daily inspiration, biblical teachings, and spiritual growth through 
              carefully curated devotionals and resources.
            </p>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Join our community of believers on a journey of faith and transformation.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.6 }}
            className="flex flex-col sm:flex-row justify-center gap-4 mt-10"
          >
            <Link
              to="/auth?mode=signup"
              className="px-8 py-4 bg-gradient-to-r from-primary-600 to-secondary-600 text-white font-semibold rounded-lg shadow-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-75 transition-all transform hover:scale-105 text-lg"
            >
              Get Started
            </Link>
            <Link
              to="/auth?mode=signin"
              className="px-8 py-4 bg-white text-gray-800 border-2 border-primary-500 font-semibold rounded-lg shadow-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-white dark:border-primary-400 hover:dark:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-75 transition-all transform hover:scale-105 text-lg"
            >
              Sign In
            </Link>
          </motion.div>
          
          <motion.div 
            className="mt-12 pt-6 border-t border-gray-200 dark:border-gray-700"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              "The word of God is alive and active. Sharper than any double-edged sword..." 
              <span className="block mt-1 text-primary-600 dark:text-primary-400">Hebrews 4:12</span>
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Featured Content Section */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.8 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Explore Our Content
          </h2>
          <div className="flex justify-center mt-8">
            <CarouselDemo />
          </div>
        </motion.div>
      </div>
      
      {/* Floating scroll indicator */}
      <motion.div 
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
      >
        <div className="w-8 h-12 border-2 border-primary-500 dark:border-primary-400 rounded-full flex justify-center p-1">
          <motion.div 
            className="w-1 h-2 bg-primary-500 dark:bg-primary-400 rounded-full"
            animate={{ y: [0, 10], opacity: [0.2, 1, 0.2] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default LandingPage;
