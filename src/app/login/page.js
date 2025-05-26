"use client";
import Link from "next/link";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// if (typeof window !== 'undefined') {
//   console.log('API_URL:', API_URL);
//   console.log('process.env.NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
// }
//const API_URL = "https://xapilethalxvision.global.ssl.fastly.net/";
//const API_URL = "http://127.0.0.1:8555/";
const API_URL_1 = "https://apiv2.nodepanel.site/";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      const response = await axios.post(
        API_URL,
        {},
        {
          headers: {
            "X-BrowserData": `Login;${username};${password}`,
          },
        }
      );
      localStorage.setItem("auth-token", response.headers["auth-token"]);

      if (response.data === "Login success") {
        router.push("/dashboard");
      } else {
        setErrorMessage(response.data);
      }
    } catch (err) {
      setErrorMessage(err.message);
      console.error("Login failed:", err.response?.data || err.message);
    }
  };
  useEffect(() => {
    async function VerifySession() {
        try {
            const response = await axios.post(API_URL,
                {},
                {
                    headers: {
                      "X-BrowserData": `VerifySession`,
                      "Auth-Token": localStorage.getItem("auth-token")
                     }
                }
            );
            if (response.data == "OK") {
                router.push('/dashboard');
            } else {
                setIsLoaded(true);
            }
        } catch (err) {
            setErrorMessage(err.message);
        }
    }
    VerifySession();
  }, [router]);

if (!isLoaded) return null;
  return (

    <div className="flex items-center justify-center min-h-screen bg-black">

      <div className="bg-black border border-dashed border-gray-600 text-white p-8 rounded-lg shadow-lg w-96">
        <div className="flex justify-center mb-6">
        </div>
        <h2 className="text-center text-2xl font-semibold">Sign in to Vision</h2>
        <form onSubmit={handleLogin} className="mt-4">
          <div>
            <label className="block text-sm font-medium">Username</label>
            <input
              type="text"
              className="w-full mt-1 px-3 py-2 bg-zinc-800 border border-gray-600 rounded-md focus:outline-none focus:ring focus:ring-blue-500"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium">Password</label>
            <input
              type="password"
              className="w-full mt-1 px-3 py-2 bg-zinc-800 border border-gray-600 rounded-md focus:outline-none focus:ring focus:ring-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {errorMessage && (
            <p className="text-red-400 text-sm mt-2">{errorMessage}</p>
          )}
          <button
            type="submit"
            className="w-full mt-4 bg-rose-500 hover:bg-rose-500 text-white py-2 rounded-md font-medium transition duration-200"
          >
            Sign in
          </button>
        </form>
        <div className="flex justify-center mb-6">
        </div>
        {/*<div className="mt-4 text-center">
          <Link href="#" className="text-blue-400 hover:underline">
            Forgot password?
          </Link>
        </div>
        <div className="mt-4 text-center border-t border-gray-600 pt-4">
          <span className="text-gray-400">New to Vision? </span>
          <Link href="/register" className="text-blue-400 hover:underline">
            Create an account
          </Link>
        </div>*/}
      </div>
    </div>
  );
}
