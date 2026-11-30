// Home.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import StickyNavbar from "../components/layout/StickyNavbar";
import BackToTopButton from "../components/ui/BackToTopButton";
import {
  Rocket,
  Trophy,
  Layers,
  Target,
  Users,
  Zap,
  Code2,
  Sparkles,
  Award,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

/**
 * @fileoverview
 * Landing page showcasing the Learning To Py platform with comprehensive feature highlights,
 * learning methodology explanations, and compelling call-to-action sections. Features dynamic
 * theming, responsive design, and contextual CTAs based on authentication status. Includes
 * interactive elements, gamification previews, and curriculum highlights to drive user engagement.
 */

/**
 * Landing page component showcasing the Learning To Py platform and its features.
 *
 * This component serves as the main landing page for the platform, featuring a hero section
 * with interactive dashboard preview, gamification highlights, learning methodology explanations,
 * problem/solution sections, how-it-works steps, and curriculum highlights. Includes dynamic
 * theming, responsive design, and contextual CTAs that change based on authentication status.
 * Features rich visual design with gradients, icons, and interactive elements.
 *
 * @component
 * @returns {JSX.Element} Complete landing page with hero, features, and CTAs
 *
 * @dynamicContent
 * - ctaLink: Routes to /dashboard for authenticated users, /register for guests
 * - ctaLabel: Changes text based on authentication status
 * - Theme-aware styling throughout the component
 * - Interactive dashboard preview with sample data
 *
 * @heroSection
 * - Eye-catching headline with gradient text effects
 * - Interactive dashboard preview showing gamified elements
 * - Sample streak, XP, and leaderboard data
 * - Responsive layout with side-by-side content
 * - Dynamic theming based on dark/light mode
 *
 * @gamificationHighlights
 * - Four key features: Leaderboards, Points & XP, Badges & Achievements, Mastery Paths
 * - Icon-based visual presentation
 * - Hover effects and transitions
 * - Grid layout for responsive design
 *
 * @learningMethodology
 * - Three-step process explanation
 * - Interactive coding environment preview
 * - Terminal output simulation
 * - Feature highlights with icons
 * - Side-by-side layout with visual elements
 *
 * @problemSolutionSection
 * - Traditional learning pain points addressed
 * - Winning formula explanation
 * - Feature comparison grid
 * - Dark theme section for visual contrast
 *
 * @howItWorks
 * - Three-step process with numbered steps
 * - Contextual navigation links
 * - Hover effects and transitions
 * - Progress indicators
 *
 * @curriculumHighlights
 * - Three main curriculum phases overview
 * - Module highlights with key topics
 * - Statistics display (20 modules, 100+ exercises, etc.)
 * - Capstone project section with code preview
 *
 * @visualDesign
 * - Gradient backgrounds and overlays
 * - Icon integration throughout
 * - Hover effects and micro-interactions
 * - Responsive grid layouts
 * - Dark mode support with theme-aware colors
 *
 * @userExperience
 * - Smooth scrolling and transitions
 * - Mobile-responsive design
 * - Accessibility considerations
 * - Loading states and error handling
 * - Contextual CTAs for user journey
 */
const Home = () => {
  const { setDefaultTheme, isDarkMode } = useTheme();
  const { isAuthenticated } = useAuth();
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    setDefaultTheme();
  }, []);

  useEffect(() => {
    let pinned = false;

    const handleScroll = () => {
      const shouldPin = window.scrollY > 80;
      if (shouldPin !== pinned) {
        pinned = shouldPin;
        setIsPinned(pinned);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const ctaLink = isAuthenticated ? "/dashboard" : "/register";
  const ctaLabel = isAuthenticated
    ? "Go to Dashboard"
    : "Start Learning for Free";

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen">
      <div
        className={`
          fixed top-0 left-0 right-0 z-40 lg:hidden
          transition-transform duration-300 ease-in-out
          ${isPinned ? "translate-y-0" : "-translate-y-full"}
        `}
      >
        <StickyNavbar isScrolled={isPinned} />
      </div>

      {/* Hero Section */}
      <header
        id="hero"
        className="relative overflow-hidden bg-white dark:bg-slate-950 border-b border-gray-100 dark:border-gray-800"
      >
        <div className="absolute inset-0 pointer-events-none"></div>

        <div className="container mx-auto px-6 sm:px-10 py-12 lg:py-32 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 dark:bg-blue-700 dark:text-blue-50 rounded-full text-sm font-medium mb-6">
                <Zap size={16} />
                <span>Learn Python the smart, gamified way</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-python-yellow mb-6 leading-tight">
                Master Python,{" "}
                <span className="text-python-blue dark:text-gray-200">
                  level up
                </span>{" "}
                your career
              </h1>
              <p className="text-lg text-slate-600 dark:text-gray-300 mb-8 leading-relaxed">
                Interactive lessons, competitive leaderboards, and real rewards.
                Learn by doing, stay motivated with XP and badges, and
                accelerate your path to becoming a Python pro.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={ctaLink}
                  className="inline-flex items-center justify-center px-8 py-3 rounded-lg font-semibold bg-python-blue text-white hover:bg-python-dark hover:text-python-light shadow-lg transition-transform hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {ctaLabel}
                </Link>
                <Link
                  to="/modules"
                  className="inline-flex items-center justify-center px-8 py-3 rounded-lg font-semibold bg-python-yellow text-gray-900 hover:bg-python-light hover:text-python-dark hover:-translate-y-0.5 hover:shadow-xl transition"
                >
                  Explore Curriculum
                </Link>
              </div>
            </div>

            <div
              className={`relative rounded-3xl shadow-2xl p-8 border border-slate-100 dark:border-slate-900 overflow-hidden transition-all ${
                isDarkMode
                  ? "bg-linear-to-b from-python-light via-slate-800 to-python-dark"
                  : "bg-linear-to-b from-python-yellow to-python-blue"
              }`}
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-sm text-slate-900">Current Streak</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-python-dark">
                      7 days
                    </p>
                  </div>
                  <div className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100 px-4 py-2 rounded-full flex items-center space-x-2 font-semibold">
                    <Trophy size={18} />
                    <span>Top 10%</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-8">
                  {[
                    { title: "XP Earned", value: "1,240", icon: Zap },
                    { title: "Badges", value: "6", icon: Award },
                    { title: "Modules", value: "12", icon: Layers },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-4 text-center border border-slate-200 dark:border-slate-500"
                    >
                      <item.icon
                        size={20}
                        className="text-python-blue dark:text-python-yellow mx-auto mb-2"
                      />
                      <p className="text-sm text-slate-600 dark:text-slate-200">
                        {item.title}
                      </p>
                      <p className="text-xl font-semibold text-slate-900 dark:text-slate-200">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-slate-300">
                      Leaderboard Snapshot
                    </p>
                    <span className="bg-green-500/20 text-green-300 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs uppercase tracking-wide">
                      Competitive Mode
                    </span>
                  </div>
                  <div className="space-y-3">
                    {[
                      { name: "CodeCrusader", xp: "2,140", position: 1 },
                      { name: "PyNinja", xp: "1,780", position: 2 },
                      { name: "You", xp: "1,240", position: 8 },
                    ].map((player) => (
                      <div
                        key={player.name}
                        className={`flex items-center justify-between px-3 sm:px-4 py-2 sm:py-3 rounded-xl ${
                          player.name === "You"
                            ? "border border-python-yellow/40 bg-slate-800/80"
                            : "bg-slate-800/60"
                        }`}
                      >
                        <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                          <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-slate-700 flex items-center justify-center text-xs sm:text-sm font-semibold shrink-0">
                            #{player.position}
                          </div>
                          <span className="font-medium text-sm sm:text-base truncate">
                            {player.name}
                          </span>
                        </div>
                        <span className="text-python-yellow font-semibold text-sm sm:text-base shrink-0 ml-2">
                          {player.xp} XP
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Gamification & Feature Highlights - Warm Gray for subtle separation */}
      <section
        id="features"
        className="py-16 md:py-24 lg:py-32 px-6 bg-gray-50 dark:bg-slate-800/50"
      >
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-python-dark dark:text-python-light mb-4">
              Gamified learning that keeps you engaged
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Every lesson is a challenge. Every challenge earns rewards. Track
              your progress, compete with peers, and celebrate achievements as
              you level up your Python skills.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Trophy,
                title: "Leaderboards",
                description:
                  "Compete with the community, climb ranks, and stay motivated with friendly competition.",
              },
              {
                icon: TrendingUp,
                title: "Points & XP",
                description:
                  "Earn experience for every challenge you solve and watch your stats grow.",
              },
              {
                icon: Award,
                title: "Badges & Achievements",
                description:
                  "Unlock milestone badges as you master topics and complete streaks.",
              },
              {
                icon: ShieldCheck,
                title: "Mastery Paths",
                description:
                  "Track your progress through structured learning paths from beginner to advanced.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-slate-500 hover:shadow-md transition"
              >
                <feature.icon
                  size={28}
                  className="text-python-blue dark:text-python-yellow mb-4"
                />
                <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-200 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Learning Methodology - Blue accent for visual interest */}
      <section
        id="methodology"
        className="py-16 md:py-24 lg:py-32 px-6 bg-blue-50 dark:bg-slate-950"
      >
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-bold text-python-blue  mb-4">
                Learn by doing with hands-on challenges
              </h2>
              <p className="text-lg text-slate-800 dark:text-slate-300 mb-6 leading-relaxed">
                Our interactive platform is designed to help you absorb concepts
                faster through practice. Build real skills with coding
                exercises, receive instant insights, and follow curated paths
                that guide you from fundamentals to advanced topics.
              </p>
              <div className="space-y-4">
                {[
                  {
                    icon: Code2,
                    title: "Interactive Coding Environment",
                    description:
                      "Write and run Python code directly in your browser with no setup required.",
                  },
                  {
                    icon: Sparkles,
                    title: "Master the Terminal",
                    description:
                      "Learn to read and fix Python errors as they happen, turning 'broken' code into a learning opportunity.",
                  },
                  {
                    icon: Target,
                    title: "Structured Learning Paths",
                    description:
                      "Follow focused modules crafted by instructors to build competence step-by-step.",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start space-x-4">
                    <div className="shrink-0 h-10 w-10 rounded-full bg-blue-100 dark:bg-python-yellow flex items-center justify-center">
                      <item.icon size={20} className="text-python-dark " />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-200">
                        {item.title}
                      </h3>
                      <p className="text-slate-800 dark:text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              className={`relative rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 transition-all 
  w-full max-w-md mx-auto lg:max-w-none lg:mx-0 ${
    isDarkMode
      ? "bg-linear-to-br from-python-dark via-python-dark/95 to-python-light"
      : "bg-linear-to-br from-python-blue via-python-blue/60  to-python-yellow"
  }`}
            >
              {!isDarkMode && (
                <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px]" />
              )}

              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">
                  Instant feedback in action
                </h3>

                <div className="bg-white/80 dark:bg-slate-800/70 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 mb-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-start space-x-3">
                      {/* shrink-0 prevents the circle from turning into an oval */}
                      <div className="shrink-0 h-10 w-10 rounded-full bg-slate-700 text-python-light dark:bg-python-blue dark:text-python-yellow flex items-center justify-center font-semibold text-xs">
                        PY
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-400 truncate">
                          Lesson 3 · Basic Operations
                        </p>
                        <p className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">
                          Output Preview
                        </p>
                      </div>
                    </div>
                    <span className="self-start sm:self-center px-3 py-1 bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      Passed tests
                    </span>
                  </div>

                  <div className="bg-black rounded-xl p-4 font-mono text-sm text-slate-100 mb-6">
                    <p className="text-[10px] uppercase text-slate-400 dark:text-slate-400 mb-2 tracking-widest font-semibold">
                      Terminal Output
                    </p>
                    <pre className="whitespace-pre-wrap leading-relaxed text-[13px] sm:text-sm">
                      {`>>> total = 3 * 4 + 2
>>> print(total)
14
✅ Looks great!`}
                    </pre>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-slate-300">
                  {[
                    "Output validation",
                    "Hints & explanations",
                    "Step-by-step guidance",
                    "Error decoding practice",
                  ].map((item) => (
                    <div
                      key={item}
                      className="bg-slate-800/70 rounded-xl p-3 sm:p-4 border border-slate-700"
                    >
                      <p className="text-xs sm:text-sm font-medium text-white">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem / Solution - Strong contrast section (keep dark) */}
      <section className="py-16 md:py-24 lg:py-32 px-6 bg-slate-900 dark:bg-slate-800 text-white">
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl text-python-yellow font-bold mb-6">
                Break free from boring tutorials
              </h2>
              <p className="text-lg text-slate-200 leading-relaxed mb-8">
                Traditional textbooks and video lectures make it hard to stay
                engaged. Our platform turns learning into a game, keeping you
                inspired and accountable every step of the way.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: "Textbooks feel stale?",
                    description:
                      "We make it interactive with real coding challenges.",
                  },
                  {
                    title: "Hard to stay motivated?",
                    description:
                      "Earn XP, badges, and compete on leaderboards.",
                  },
                  {
                    title: "Unsure what to learn next?",
                    description:
                      "Structured paths guide you from beginner to advanced topics.",
                  },
                  {
                    title: "Studying alone?",
                    description:
                      "Join a community of learners who are on the same journey.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="bg-slate-900/80 text-python-light  rounded-2xl p-5 border border-slate-700"
                  >
                    <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-200 rounded-3xl p-8 shadow-2xl">
              <h3 className="text-2xl font-bold mb-4">
                Here’s our winning formula
              </h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                We combine proven learning principles with compelling game
                mechanics to help you stay consistent and grow week after week.
              </p>
              <div className="space-y-4">
                {[
                  {
                    icon: Users,
                    title: "Compete & Progress",
                    description:
                      "See where you stand on the leaderboard and stay consistent by competing with the global community.",
                  },
                  {
                    icon: Rocket,
                    title: "Practical Projects",
                    description:
                      "Go beyond syntax. Build a capstone project that proves you can solve real problems with Python.",
                  },
                  {
                    icon: Layers,
                    title: "Guided Problem Solving",
                    description:
                      "We don't just show you what's wrong; we help you master the process of understanding the 'why' behind error messages.",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start space-x-4">
                    <div className="shrink-0 h-12 w-12 rounded-full bg-blue-50 dark:bg-python-blue flex items-center justify-center">
                      <item.icon
                        size={22}
                        className="text-python-blue dark:text-white "
                      />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold mb-1">
                        {item.title}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300  leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works  */}
      <section
        id="how-it-works"
        className="py-16 md:py-24 lg:py-32 px-6 bg-white dark:bg-slate-950 border-b border-gray-100 dark:border-gray-800"
      >
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-4">
              How it works
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Three simple steps stand between you and your next career
              milestone. Dive in and start transforming your learning journey
              today.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Structured Learning Paths",
                description:
                  "Follow a clear, step-by-step curriculum designed to build your competence from the ground up.",
              },
              {
                step: "02",
                title: "Complete interactive challenges",
                description:
                  "Practice with hands-on coding, quizzes, and projects that cement your understanding.",
              },
              {
                step: "03",
                title: "Earn badges & level up",
                description:
                  "Gain XP, unlock badges, and track your streak as you push toward mastery.",
              },
            ].map((item, index) => (
              <div
                key={item.title}
                className="bg-gray-50 dark:bg-slate-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-slate-600 hover:shadow-md transition relative overflow-hidden"
              >
                <div className="absolute top-4 right-4 text-3xl sm:text-4xl font-bold text-gray-400 dark:text-slate-00 opacity-50">
                  {item.step}
                </div>
                <div className="relative z-10">
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-200 mb-3 pr-12">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                  <div className="mt-6">
                    <Link
                      to={
                        index === 0
                          ? "/modules"
                          : isAuthenticated
                            ? "/dashboard"
                            : "/register"
                      }
                      className="text-python-blue dark:text-python-yellow font-semibold hover:underline inline-flex items-center space-x-2"
                    >
                      <span>Learn more</span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
                        />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curriculum Highlights - Soft gray for final section */}
      <section
        id="curriculum"
        className="py-16 md:py-24 lg:py-32 px-6 bg-blue-50 dark:bg-gray-900"
      >
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-python-blue dark:text-python-yellow mb-4">
              Curriculum designed for real-world impact
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Follow a proven roadmap covering core computer science concepts
              and modern Python applications. Build projects that make your
              portfolio stand out.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Python Fundamentals",
                description:
                  "Variables, data types, control flow, functions, file I/O, error handling, and comprehensions.",
              },
              {
                title: "Intermediate Python",
                description:
                  "Advanced functions, object-oriented programming, dates & time, regular expressions, and professional tooling.",
              },
              {
                title: "Advanced Python",
                description:
                  "APIs, web scraping, data science with NumPy & Pandas, database integration, and a capstone project.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-slate-900 text-white rounded-2xl p-6"
              >
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to={ctaLink}
              className="inline-flex items-center justify-center px-8 py-3 rounded-lg font-bold text-gray-900 bg-python-yellow shadow-lg transition hover:bg-python-blue hover:text-white hover:-translate-y-0.5 hover:shadow-xl"
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-12  text-slate-300 bg-black">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm">
            Ready to transform your Python skills? Join a growing community of
            learners mastering code through interactive challenges and real-time
            feedback.
          </p>
        </div>
      </footer>
      <BackToTopButton />
    </div>
  );
};

export default Home;
