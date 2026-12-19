// homePage.js

function getHomePage(isConnected) {
    const statusText = isConnected ? 'Connected' : 'Disconnected / Waiting for QR'
    const statusColor = isConnected ? '#22c55e' : '#ef4444'
    const pulseColor = isConnected ? 'rgba(34, 197, 94, 0.4)' : 'rgba(239, 68, 68, 0.4)'

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>PDBOT 🤖 | WhatsApp API</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }
            body {
                background: linear-gradient(135deg, #0f172a, #1e293b);
                color: #f8fafc;
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 20px;
            }
            .card {
                background: rgba(30, 41, 59, 0.85);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 20px;
                padding: 40px 30px;
                max-width: 460px;
                width: 100%;
                text-align: center;
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
                backdrop-filter: blur(10px);
            }
            .logo {
                font-size: 3.2rem;
                margin-bottom: 10px;
            }
            h1 {
                font-size: 1.8rem;
                margin-bottom: 8px;
                color: #38bdf8;
            }
            p.subtitle {
                color: #94a3b8;
                font-size: 0.95rem;
                margin-bottom: 25px;
            }
            .status-badge {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                background: rgba(15, 23, 42, 0.8);
                padding: 10px 20px;
                border-radius: 50px;
                border: 1px solid ${statusColor};
                font-weight: 600;
                font-size: 0.95rem;
                margin-bottom: 28px;
            }
            .dot {
                width: 12px;
                height: 12px;
                background-color: ${statusColor};
                border-radius: 50%;
                box-shadow: 0 0 12px ${pulseColor};
            }
            .info-box {
                background: rgba(15, 23, 42, 0.6);
                border-radius: 12px;
                padding: 16px;
                text-align: left;
                font-size: 0.88rem;
                color: #cbd5e1;
                line-height: 1.7;
                margin-bottom: 25px;
            }
            .info-box code {
                background: #0f172a;
                color: #38bdf8;
                padding: 2px 6px;
                border-radius: 4px;
            }
            .btn {
                display: inline-block;
                background: #25d366;
                color: #0f172a;
                text-decoration: none;
                font-weight: bold;
                padding: 12px 24px;
                border-radius: 10px;
                transition: transform 0.2s, background 0.2s;
            }
            .btn:hover {
                background: #1ebe5d;
                transform: translateY(-2px);
            }
            footer {
                margin-top: 25px;
                font-size: 0.78rem;
                color: #64748b;
            }
            a:link {
                text-decoration: none;
                font-size: 0.78rem;
                color: #64748b;
            }

            a:visited {
                text-decoration: none;
                font-size: 0.78rem;
                color: #64748b;
            }
        </style>
    </head>
    <body>
        <div class="card">
            <div class="logo">🤖</div>
            <h1>PDBOT WhatsApp API</h1>
            <p class="subtitle">Automated Messaging & Bot Service</p>

            <div class="status-badge">
                <span class="dot"></span>
                <span>${statusText}</span>
            </div><br>

            <a href="https://wa.me/94723051652" target="_blank" class="btn">💬 Chat on WhatsApp</a>

            <footer>Powered by <a href="https://dulshanlabs.me" target="_blank">Dulshan Labs</a></footer>
        </div>
    </body>
    </html>
    `
}

module.exports = getHomePage