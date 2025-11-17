import React, { useState } from "react";

function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        // Only allow password '1234' for any username
        if (username && password === "1234") {
            onLogin(username);
        } else {
            setError("Incorrect password");
        }
    };

    return (
        <div className="login-container">
            <h2>Login</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={e => { setUsername(e.target.value); setError(""); }}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError(""); }}
                />
                <button type="submit">Login</button>
                {error && <div className="login-error">{error}</div>}
            </form>
        </div>
    );
}

export default Login;
