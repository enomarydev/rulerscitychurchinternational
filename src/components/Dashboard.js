import React from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { 
  FireIcon, 
  BookOpenIcon, 
  HeartIcon, 
  ClockIcon,
  ChartBarIcon,
  CalendarDaysIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user, devotionalProgress } = useUser();

  const todaysVerse = {
    text: "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
    reference: "Proverbs 3:5-6"
  };

  const quickActions = [
    {
      title: "Today's Devotional",
      description: "Start your day with God's word",
      icon: BookOpenIcon,
      href: "/devotionals",
      color: "bg-gradient-to-r from-blue-500 to-blue-600",
      completed: devotionalProgress.completedToday
    },
    {
      title: "Prayer Journal",
      description: "Record your prayers and praises",
      icon: HeartIcon,
      href: "/prayer-journal",
      color: "bg-gradient-to-r from-purple-500 to-purple-600"
    },
    {
      title: "Bible Search",
      description: "Explore God's word deeply",
      icon: BookOpenIcon,
      href: "/bible-search",
      color: "bg-gradient-to-r from-green-500 to-green-600"
    },
    {
      title: "Meditation Timer",
      description: "Spend quiet time with God",
      icon: ClockIcon,
      href: "/meditation",
      color: "bg-gradient-to-r from-indigo-500 to-indigo-600"
    }
  ];

  const stats = [
    {
      name: "Current Streak",
      value: user.streak,
      icon: FireIcon,
      color: "text-orange-600 dark:text-orange-400"
    },
    {
      name: "Total Devotions",
      value: user.totalDevotions,
      icon: BookOpenIcon,
      color: "text-blue-600 dark:text-blue-400"
    },
    {
      name: "Prayer Requests",
      value: user.prayerRequests.length,
      icon: HeartIcon,
      color: "text-purple-600 dark:text-purple-400"
    },
    {
      name: "Favorite Verses",
      value: user.favoriteVerses.length,
      icon: SparklesIcon,
      color: "text-green-600 dark:text-green-400"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Good morning{user.name && `, ${user.name}`}! 🌅
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Welcome back to your spiritual journey. Let's grow closer to God today.
          </p>
        </div>

        {/* Today's Verse */}
        <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl p-6 mb-8 text-white">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <SparklesIcon className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-3">Verse of the Day</h2>
              <blockquote className="text-lg leading-relaxed mb-3 italic">
                "{todaysVerse.text}"
              </blockquote>
              <cite className="text-sm opacity-90">— {todaysVerse.reference}</cite>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.name} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div className="ml-4">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stat.value}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {stat.name}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Continue Your Journey
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  to={action.href}
                  className="group relative bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
                >
                  {action.completed && (
                    <div className="absolute top-3 right-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                  )}
                  <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {action.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {action.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Recent Activity
          </h2>
          {user.completedDevotions.length > 0 ? (
            <div className="space-y-3">
              {user.completedDevotions.slice(-3).map((devotionId, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <ChartBarIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <span className="text-gray-900 dark:text-white">
                    Completed devotional #{devotionId}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CalendarDaysIcon className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                Start your first devotional to see your activity here!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
