"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [cpassword, setcPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();

        // Check if passwords match before sending the request
        if (password !== cpassword) {
            setErrorMessage("Passwords do not match!");
            return;
        }
        setErrorMessage(""); // Clear error if matched

        try {
            const response = await axios.post("https://panelapi.unknownrelease.xyz/", 
                {
                    username,
                    password
                }, 
                { 
                    withCredentials: true, 
                    headers: {
                        "X-BrowserData": `Register;${username};${password}`
                    }
                }
            );
        
            console.log("Login Response:", response.data);
        } catch (err) {
            console.error("Login failed:", err.response?.data || err.message);
        }
    };
    useEffect(()=>{
        console.log("Effect");
    },[]);

    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
                <input
                    type="text" placeholder="Username" value={username}
                    onChange={(e) => setUsername(e.target.value)} required
                /><br /><br />
                <input
                    type="password" placeholder="Password" value={password}
                    onChange={(e) => setPassword(e.target.value)} required
                /><br /><br />
                <input
                    type="password" placeholder="Confirm password" value={cpassword}
                    onChange={(e) => setcPassword(e.target.value)} required
                /><br />
                {/* Show error message if passwords do not match */}
                {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
                <br />
                <button type="submit">Register</button>
            </form>
            <p>{"Already have an account? "}<Link href="/login">Login</Link></p>
        </div>
    );
}
