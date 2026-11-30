// Login.jsx
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingState from "../components/ui/LoadingState";
import Spinner from "../components/ui/Spinner";

const Login = () => {
  const [credential, setCredential] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const { login, loading, authError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (loading && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-200 dark:bg-gray-900">
        <LoadingState message="Checking authentication..." height="h-screen" />
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // Prevent double submit
    await login(credential, password, rememberMe);
  };

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex justify-center items-start sm:items-center bg-gray-200 dark:bg-gray-900 pt-10 pb-12 px-6 sm:px-10">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 sm:p-10 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800">
        <div className="text-center">
          <h1 className="mt-2 sm:mt-6 text-3xl font-extrabold text-python-blue dark:text-python-yellow">
            Log In
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Continue your Python journey
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 sm:mt-8 space-y-5 sm:space-y-6"
          aria-label="Login form"
        >
          {authError && (
            <div
              className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md"
              role="alert"
            >
              {authError}
            </div>
          )}
          <div>
            <label
              htmlFor="credential"
              className="block text-sm font-medium text-python-dark dark:text-python-light"
            >
              Email or Username:
            </label>
            <input
              id="credential"
              type="text"
              value={credential}
              required
              onChange={(e) => setCredential(e.target.value)}
              autoComplete="username"
              disabled={loading}
              placeholder="Enter your email or username"
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-python-blue dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-python-dark dark:text-python-light"
            >
              Password:
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={loading}
              placeholder="Enter your password"
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-python-blue dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"
            />
          </div>
          <div className="flex items-center">
            <input
              id="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={loading}
              className="h-4 w-4 text-python-blue focus:ring-python-blue border-gray-300 rounded"
            />
            <label
              htmlFor="rememberMe"
              className="ml-2 block text-sm text-gray-900 dark:text-gray-200"
            >
              Remember Me (30 days)
            </label>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm rounded-md text-white hover:text-python-light bg-python-blue hover:bg-python-dark dark:bg-python-yellow dark:hover:bg-python-light dark:text-python-dark dark:hover:text-python-blue focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-python-blue disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-extrabold"
          >
            {loading ? (
              <Spinner
                size="sm"
                color="white"
                showText={true}
                text="Logging In..."
                center={false}
              />
            ) : (
              "Log In"
            )}
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-medium text-python-blue hover:text-python-dark transition-colors dark:hover:text-purple-400 dark:text-python-yellow"
              >
                Register here
              </Link>
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm">
              <Link
                to="/forgot-password"
                className="font-medium text-python-blue hover:text-python-dark dark:hover:text-purple-400 dark:text-python-yellow transition-colors"
              >
                Forgot your password?
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
