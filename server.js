const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2/promise');
const nodemailer = require('nodemailer');

// 1. Setup the Email Transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'pizzacraft777@gmail.com', 
        pass: 'gywk knso qstc qpfe'    
    }
});

// 2. Create the Function to send the confirmation
const sendOrderEmail = (userEmail, orderDetails) => {
    const mailOptions = {
        from: '"PizzaCraft" <pizzacraft777@gmail.com>',
        to: userEmail,
        subject: 'Order Confirmed! 🍕 - PizzaCraft',
        html: `
            <div style="background: #111; color: white; padding: 20px; font-family: Arial;">
                <h1 style="color: #ff3e00;">PizzaCraft Inferno</h1>
                <p>Your order has been fired up and is heading to the oven!</p>
                <hr style="border-color: #333;">
                <h3>Order Summary:</h3>
                <p>${orderDetails}</p>
                <p><strong>Total Paid: ₹${orderDetails.total}</strong></p>
                <br>
                <p>Keep it spicy!</p>
            </div>
        `
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.log("Email Error:", error);
        } else {
            console.log("Email sent: " + info.response);
        }
    });
};

const app = express();
app.use(express.json());
app.use(cors({ origin: '*' }));

app.use(express.static(path.join(__dirname, '..')));

const SECRET_KEY = 'mysecretkey123';

// ─── MySQL Connection Pool ───────────────────────────────────────────────────
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'arshit1918u',    
    database: 'pizza_craft',     
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// ─── Create Tables on Startup ────────────────────────────────────────────────
async function initDB() {
    const conn = await pool.getConnection();
    try {
        // Users table
        await conn.query(`
            CREATE TABLE IF NOT EXISTS users (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                username    VARCHAR(100) NOT NULL UNIQUE,
                email       VARCHAR(150) NOT NULL UNIQUE,
                password    VARCHAR(255) NOT NULL,
                created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Orders table
        await conn.query(`
            CREATE TABLE IF NOT EXISTS orders (
                id            INT AUTO_INCREMENT PRIMARY KEY,
                user_id       INT NOT NULL,
                order_number  VARCHAR(20) NOT NULL,
                delivery_type VARCHAR(20) DEFAULT 'delivery',
                first_name    VARCHAR(100),
                last_name     VARCHAR(100),
                phone         VARCHAR(30),
                email         VARCHAR(150),
                address       VARCHAR(255),
                city          VARCHAR(100),
                zip           VARCHAR(30),
                notes         TEXT,
                subtotal      DECIMAL(10,2),
                delivery_fee  DECIMAL(10,2),
                tax           DECIMAL(10,2),
                total         DECIMAL(10,2),
                created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        `);

        // Order items table (cart items per order)
        await conn.query(`
            CREATE TABLE IF NOT EXISTS order_items (
                id         INT AUTO_INCREMENT PRIMARY KEY,
                order_id   INT NOT NULL,
                pizza_id   VARCHAR(50),
                name       VARCHAR(150) NOT NULL,
                emoji      VARCHAR(10),
                size_label VARCHAR(50),
                price      DECIMAL(10,2) NOT NULL,
                qty        INT NOT NULL DEFAULT 1,
                is_custom  TINYINT(1) DEFAULT 0,
                description TEXT,
                FOREIGN KEY (order_id) REFERENCES orders(id)
            )
        `);

        console.log('✅ MySQL tables ready (users, orders, order_items)');
    } finally {
        conn.release();
    }
}

initDB().catch(err => {
    console.error('❌ DB init failed:', err.message);
    console.error('Full error:', err);
});

// ─── Middleware: Verify JWT ───────────────────────────────────────────────────
function authMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided' });

    try {
        req.user = jwt.verify(token, SECRET_KEY);
        next();
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

// ─── REGISTER ────────────────────────────────────────────────────────────────
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password)
        return res.status(400).json({ message: 'All fields are required' });

    try {
        const [existing] = await pool.query(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );
        if (existing.length > 0)
            return res.status(400).json({ message: 'Username or email already taken' });

     const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );

        console.log('New user registered:', username);
        res.json({ message: 'Registration successful' });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Server error during registration' });
    }
});


// ── Chatbot proxy route (Google Gemini 2.0 Flash - FREE) ──
const GEMINI_API_KEY = 'AIzaSyBKLdrqA5Aeq2UEnxP4p_CiysPo7PmWVf0';

app.post('/api/chat-proxy', async (req, res) => {
    try {
        const { system, messages } = req.body;

        // Convert full history to Gemini format
        // Gemini needs alternating user/model turns
        const contents = messages.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));

        const geminiBody = {
            system_instruction: { parts: [{ text: system }] },
            contents: contents,
            generationConfig: {
                maxOutputTokens: 800,
                temperature: 0.8
            }
        };

        console.log('Calling Gemini with', contents.length, 'messages...');

        const response = await fetch(
            'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-8b:generateContent?key=' + GEMINI_API_KEY,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(geminiBody)
            }
        );

        const data = await response.json();

        // Log full response for debugging
        if (!response.ok || !data.candidates) {
            console.error('Gemini error response:', JSON.stringify(data, null, 2));
            return res.status(500).json({
                content: [{ text: 'Gemini API error: ' + (data.error?.message || JSON.stringify(data)) }]
            });
        }

        const botText = data.candidates[0].content.parts[0].text;
        console.log('Gemini replied OK:', botText.substring(0, 80));

        // Return in the format chatbot.js expects
        res.json({ content: [{ text: botText }] });

    } catch (err) {
        console.error('Chat proxy crash:', err.message);
        res.status(500).json({ error: { message: 'Proxy failed: ' + err.message } });
    }
});


// ─── LOGIN ────────────────────────────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    console.log('Login attempt:', username); 

    if (!username || !password)
        return res.status(400).json({ message: 'Username and password are required' });

    try {
        const [rows] = await pool.query(
            'SELECT id, username, email, password FROM users WHERE username = ?',
            [username]
        );
        
        console.log('User found:', rows.length); 
        
        if (rows.length === 0)
            return res.status(401).json({ message: 'Invalid username or password' });

        const user = rows[0];
        console.log('User password field:', user.password);
        
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch)
            return res.status(401).json({ message: 'Invalid username or password' });

        const token = jwt.sign(
            { id: user.id, username: user.username },
            SECRET_KEY,
            { expiresIn: '1h' }
        );

        res.json({ message: 'Login successful', token });
    } catch (err) {
        console.error('Login error DETAILS:', err); 
        res.status(500).json({ message: 'Server error during login' });
    }
});

// ─── PLACE ORDER (saves order + cart items to MySQL) ─────────────────────────
app.post('/api/order', authMiddleware, async (req, res) => {
    const {
        orderNumber, deliveryType,
        firstName, lastName, phone, email, address, city, zip, notes,
        subtotal, deliveryFee, tax, total,
        cartItems        // array of { id, name, emoji, size, price, qty, custom, desc }
    } = req.body;

    if (!cartItems || cartItems.length === 0)
        return res.status(400).json({ message: 'Cart is empty' });

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Insert order row
        const [orderResult] = await conn.query(
            `INSERT INTO orders
             (user_id, order_number, delivery_type, first_name, last_name,
              phone, email, address, city, zip, notes,
              subtotal, delivery_fee, tax, total)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.id, orderNumber, deliveryType,
                firstName, lastName, phone, email, address, city, zip, notes,
                subtotal, deliveryFee, tax, total
            ]
        );

        const orderId = orderResult.insertId;

        // Insert each cart item
        for (const item of cartItems) {
            await conn.query(
                `INSERT INTO order_items
                 (order_id, pizza_id, name, emoji, size_label, price, qty, is_custom, description)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    orderId,
                    String(item.id),
                    item.name,
                    item.emoji || '🍕',
                    item.size || '12"',
                    item.price,
                    item.qty,
                    item.custom ? 1 : 0,
                    item.desc || ''
                ]
            );
        }

        await conn.commit();
        console.log(`Order ${orderNumber} saved for user ${req.user.username}`);

        // THE EMAIL LOGIC
        const mailOptions = {
            from: '"PizzaCraft Inferno" <arshitsharmanov@gmail.com>',
            to: email, // This sends to the customer's email they typed in
            subject: `Order Confirmed! 🔥 #${orderNumber}`,
            html: `
                <div style="background: #111; color: white; padding: 20px; font-family: sans-serif; border: 2px solid #ff3e00; border-radius: 10px;">
                    <h1 style="color: #ff3e00; margin-bottom: 0;">PizzaCraft Inferno</h1>
                    <p style="color: #888; margin-top: 5px;">The oven is hot!</p>
                    <hr style="border: 0; border-top: 1px solid #333; margin: 20px 0;">
                    <h2 style="color: #fff;">Hey ${firstName}, Your order is confirmed!</h2>
                    <p>We've received your order <strong>#${orderNumber}</strong> and our chefs are already prepping your dough.</p>
                    <div style="background: #222; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p style="margin: 5px 0;"><strong>Delivery to:</strong> ${address}, ${city}</p>
                        <p style="margin: 5px 0; font-size: 1.2rem; color: #ff3e00;"><strong>Total Paid: ₹${total}</strong></p>
                    </div>
                    <p>Get ready for the best pizza in town!</p>
                    <p style="margin-top: 30px; font-size: 0.8rem; color: #555;">PizzaCraft — Burn Responsibly.</p>
                </div>
            `
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.error('❌ Nodemailer Error:', error);
            } else {
                console.log('📧 Confirmation email sent to:', email);
            }
        });

        res.json({ message: `Order ${orderNumber} placed successfully!` });

    } catch (err) {
        await conn.rollback();
        console.error('Order error:', err);
        res.status(500).json({ message: 'Failed to save order' });
    } finally {
        conn.release();
    }
});

// ─── GET ORDER HISTORY (for a logged-in user) ────────────────────────────────
app.get('/api/orders', authMiddleware, async (req, res) => {
    try {
        const [orders] = await pool.query(
            `SELECT o.*, GROUP_CONCAT(oi.name ORDER BY oi.id SEPARATOR ', ') AS items_summary
             FROM orders o
             LEFT JOIN order_items oi ON oi.order_id = o.id
             WHERE o.user_id = ?
             GROUP BY o.id
             ORDER BY o.created_at DESC`,
            [req.user.id]
        );
        res.json(orders);
    } catch (err) {
        console.error('Orders fetch error:', err);
        res.status(500).json({ message: 'Failed to fetch orders' });
    }
});

// ─── START ────────────────────────────────────────────────────────────────────
app.listen(3000, () => {
    console.log('✅ Server running at http://localhost:3000');
    console.log('📁 Open your website at: http://localhost:3000');
    console.log('🔑 Login page at: http://localhost:3000/pages/login.html');
});