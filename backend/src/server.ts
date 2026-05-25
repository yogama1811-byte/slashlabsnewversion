import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mysql from 'mysql2/promise';
import nodemailer from 'nodemailer';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import visitorRoutes from './routes/visitorRoutes';

dotenv.config();

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use('/api/visitor', visitorRoutes); // Use visitor tracking routes


// Database configuration
interface DbConfig {
    host: string;
    user: string;
    password: string;
    database: string;
    port: number;
    waitForConnections: boolean;
    connectionLimit: number;
    queueLimit: number;
}

const dbConfig: DbConfig = {
    host: process.env.DB_HOST || '192.168.31.184',
    user: process.env.DB_USER || 'company_site',
    password: process.env.DB_PASSWORD || 'Company@123',
    database: process.env.DB_NAME || 'company_site',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Types
interface Product {
    id: number;
    name: string;
    category: string;
    description?: string;
    price: number;
    original_price?: number;
    stock?: number;
    sku?: string;
    features?: any;
    images?: any;
    rating?: number;
    status: 'active' | 'inactive';
    is_featured: boolean;
    created_at?: Date;
}

interface Service {
    id: number;
    title: string;
    description: string;
    icon_name: string;
    features: string[];
    status: 'active' | 'inactive';
}

interface Contact {
    id: number;
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
    status: string;
    created_at: Date;
}

interface Job {
    id: number;
    title: string;
    department: string;
    location: string;
    type: string;
    experience: string;
    salary: string;
    description: string;
    requirements: string[];
    responsibilities: string[];
    benefits: string[];
    status: 'active' | 'inactive';
    created_at: Date;
}

interface JobApplication {
    id: number;
    full_name: string;
    email: string;
    phone: string;
    position: string;
    experience?: string;
    current_ctc?: string;
    expected_ctc?: string;
    notice_period?: string;
    cover_letter?: string;
    status: string;
    applied_date: Date;
}

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    status: string;
    created_at: Date;
}

// Extend RowDataPacket interfaces
interface ProductRow extends Product, RowDataPacket {}
interface ContactRow extends Contact, RowDataPacket {}
interface JobRow extends Job, RowDataPacket {}
interface JobApplicationRow extends JobApplication, RowDataPacket {}
interface UserRow extends User, RowDataPacket {}

let pool: Pool;
let dbConnected: boolean = false;
let transporter: nodemailer.Transporter;
let etherealAccount: any;

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads/resumes';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`📁 Created uploads directory: ${uploadDir}`);
}

// Initialize Database
async function initDatabase(): Promise<void> {
    try {
        pool = await mysql.createPool(dbConfig);
        await pool.execute('SELECT 1 as test');
        dbConnected = true;

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS products (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(100) NOT NULL,
                category VARCHAR(50),
                description TEXT,
                price DECIMAL(10,2),
                original_price DECIMAL(10,2),
                stock INT,
                sku VARCHAR(100),
                features JSON,
                images JSON,
                rating DECIMAL(3,1),
                status ENUM('active','inactive') DEFAULT 'active',
                is_featured BOOLEAN DEFAULT false,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await pool.execute(`
            ALTER TABLE products
                ADD COLUMN IF NOT EXISTS original_price DECIMAL(10,2),
                ADD COLUMN IF NOT EXISTS stock INT,
                ADD COLUMN IF NOT EXISTS sku VARCHAR(100),
                ADD COLUMN IF NOT EXISTS features JSON,
                ADD COLUMN IF NOT EXISTS images JSON,
                ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false
        `);

        console.log('✅ MySQL Database connected successfully!');
        console.log(`   - Host: ${dbConfig.host}`);
        console.log(`   - Database: ${dbConfig.database}\n`);
    } catch (error: any) {
        console.error('❌ MySQL Database connection failed:', error.message);
        dbConnected = false;
    }
}

// Initialize Email (Ethereal - Free testing)
async function initEmail(): Promise<void> {
    try {
        etherealAccount = await nodemailer.createTestAccount();
        
        console.log('📧 Ethereal Email Account Ready!');
        console.log(`   ✉️  Email: ${etherealAccount.user}`);
        console.log(`   🔑 Password: ${etherealAccount.pass}`);
        console.log(`   🔗 Preview: https://ethereal.email/login\n`);
        
        transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: etherealAccount.user,
                pass: etherealAccount.pass
            }
        });
        
        console.log('✅ Email service ready!\n');
    } catch (error: any) {
        console.error('❌ Email setup failed:', error.message);
    }
}

// Multer file filter type
interface MulterFile {
    fieldname: string;
    originalname: string;
    encoding: string;
    mimetype: string;
    size: number;
    destination: string;
    filename: string;
    path: string;
    buffer: Buffer;
}

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: (req: Request, file: MulterFile, cb: (error: Error | null, destination: string) => void) => {
        cb(null, 'uploads/resumes/');
    },
    filename: (req: Request, file: MulterFile, cb: (error: Error | null, filename: string) => void) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req: Request, file: MulterFile, cb: any) => {
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only PDF, DOC, DOCX are allowed.'));
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// ============ SERVICES DATA ============
const services: Service[] = [
    { id: 1, title: "AI Development", description: "GPT-4 powered solutions for intelligent automation.", icon_name: "FaRobot", features: ["Custom AI Models", "GPT-4 Integration"], status: "active" },
    { id: 2, title: "App Development", description: "Native iOS and Android applications.", icon_name: "FaMobileAlt", features: ["iOS & Android", "Cross-Platform"], status: "active" },
    { id: 3, title: "Web Development", description: "Modern websites and web applications.", icon_name: "FaLaptopCode", features: ["React/Next.js", "Responsive Design"], status: "active" },
    { id: 4, title: "Cloud & DevOps", description: "Scalable cloud solutions.", icon_name: "FaAws", features: ["AWS/Azure", "Docker/K8s"], status: "active" }
];

// Sample products data (fallback)
let sampleProducts: Product[] = [
    { id: 1, name: 'CRM Pro', category: 'CRM', price: 299, rating: 4.9, features: '["Contact Management", "Sales Tracking"]', status: 'active', is_featured: false },
    { id: 2, name: 'ERP Suite', category: 'ERP', price: 599, rating: 4.8, features: '["Inventory Management", "HR Solutions"]', status: 'active', is_featured: false },
    { id: 3, name: 'ShopEase', category: 'E-Commerce', price: 499, rating: 4.9, features: '["Payment Gateway", "Order Tracking"]', status: 'active', is_featured: false },
    { id: 4, name: 'TeamSync', category: 'Collaboration', price: 29, rating: 4.7, features: '["Task Management", "Real-time Chat"]', status: 'active', is_featured: false },
    { id: 5, name: 'AppBuilder', category: 'Mobile Apps', price: 99, rating: 4.8, features: '["Drag & Drop Builder", "Push Notifications"]', status: 'active', is_featured: false },
    { id: 6, name: 'CloudBox', category: 'Cloud', price: 15, rating: 4.9, features: '["Auto Backup", "File Sharing"]', status: 'active', is_featured: false }
];

const mapProductRow = (row: ProductRow): Product => ({
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    price: row.price,
    original_price: row.original_price,
    stock: row.stock,
    sku: row.sku,
    features: row.features,
    images: row.images,
    rating: row.rating,
    status: row.status,
    is_featured: Boolean(row.is_featured),
    created_at: row.created_at
});

// ============ EMAIL FUNCTIONS (DEFINE FIRST) ============

async function sendJobApplicationEmail(name: string, email: string, position: string, applicationId: number): Promise<void> {
    try {
        if (!transporter) {
            console.log('⚠️ Email service not available');
            return;
        }
        
        const mailOptions = {
            from: `"Slash Labs Careers" <${etherealAccount.user}>`,
            to: email,
            subject: 'Application Received - Slash Labs',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #4caf50;">Application Received! 🎉</h2>
                    <p>Dear ${name},</p>
                    <p>Thank you for applying for the <strong>${position}</strong> position at Slash Labs.</p>
                    <p>We have received your application (ID: #${applicationId}) and our HR team will review it shortly.</p>
                    <p>If your profile matches our requirements, we will contact you within 5-7 business days.</p>
                    <br/>
                    <p>Best regards,<br/>Slash Labs HR Team</p>
                </div>
            `
        };
        
        const info = await transporter.sendMail(mailOptions);
        console.log(`📧 Application confirmation sent to ${email}`);
        if (info.messageId) {
            console.log(`   Preview: ${nodemailer.getTestMessageUrl(info)}`);
        }
    } catch (error) {
        console.error('Error sending email:', error);
    }
}

async function sendEmailNotifications(name: string, email: string, phone: string, subject: string, message: string, id: number): Promise<void> {
    if (!transporter) return;
    
    // Professional Email Template for Admin
    const adminMailOptions = {
        from: `"Slash Labs" <${etherealAccount.user}>`,
        to: 'admin@slashlabs.com',
        subject: `🔔 New Contact: ${subject}`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>New Contact Form Submission</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        background-color: #f4f7fa;
                        margin: 0;
                        padding: 0;
                    }
                    .email-container {
                        max-width: 600px;
                        margin: 40px auto;
                        background: #ffffff;
                        border-radius: 16px;
                        overflow: hidden;
                        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                    }
                    .email-header {
                        background: linear-gradient(135deg, #4caf50 0%, #2e7d32 100%);
                        padding: 30px;
                        text-align: center;
                        color: white;
                    }
                    .email-header h1 {
                        margin: 0;
                        font-size: 24px;
                        font-weight: 600;
                    }
                    .email-header p {
                        margin: 8px 0 0;
                        opacity: 0.9;
                        font-size: 14px;
                    }
                    .email-body {
                        padding: 30px;
                    }
                    .greeting {
                        font-size: 18px;
                        margin-bottom: 20px;
                        color: #333;
                    }
                    .message-card {
                        background: #f8f9fa;
                        border-radius: 12px;
                        padding: 20px;
                        margin: 20px 0;
                        border-left: 4px solid #4caf50;
                    }
                    .info-row {
                        display: flex;
                        margin-bottom: 15px;
                        padding-bottom: 10px;
                        border-bottom: 1px solid #e0e0e0;
                    }
                    .info-label {
                        width: 100px;
                        font-weight: 600;
                        color: #4caf50;
                    }
                    .info-value {
                        flex: 1;
                        color: #555;
                    }
                    .message-content {
                        background: #fff;
                        padding: 15px;
                        border-radius: 8px;
                        margin-top: 10px;
                        border: 1px solid #e0e0e0;
                        line-height: 1.5;
                    }
                    .badge {
                        display: inline-block;
                        background: #4caf50;
                        color: white;
                        padding: 4px 12px;
                        border-radius: 20px;
                        font-size: 12px;
                        margin-bottom: 15px;
                    }
                    .button {
                        display: inline-block;
                        background: linear-gradient(135deg, #4caf50 0%, #2e7d32 100%);
                        color: white;
                        text-decoration: none;
                        padding: 12px 30px;
                        border-radius: 30px;
                        margin-top: 20px;
                        font-weight: 600;
                    }
                    .footer {
                        background: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        font-size: 12px;
                        color: #888;
                        border-top: 1px solid #e0e0e0;
                    }
                    .footer a {
                        color: #4caf50;
                        text-decoration: none;
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="email-header">
                        <h1>📬 New Contact Form Submission</h1>
                        <p>Message ID: #${id}</p>
                    </div>
                    <div class="email-body">
                        <div class="greeting">
                            👋 <strong>Hello Slash Labs Team,</strong>
                        </div>
                        <p>You have received a new message from your website contact form.</p>
                        
                        <div class="message-card">
                            <div class="badge">✨ New Lead</div>
                            
                            <div class="info-row">
                                <div class="info-label">👤 Name:</div>
                                <div class="info-value">${name}</div>
                            </div>
                            <div class="info-row">
                                <div class="info-label">📧 Email:</div>
                                <div class="info-value">
                                    <a href="mailto:${email}" style="color:#4caf50;">${email}</a>
                                </div>
                            </div>
                            <div class="info-row">
                                <div class="info-label">📞 Phone:</div>
                                <div class="info-value">${phone || 'Not provided'}</div>
                            </div>
                            <div class="info-row">
                                <div class="info-label">📌 Subject:</div>
                                <div class="info-value">${subject}</div>
                            </div>
                            <div class="info-row">
                                <div class="info-label">💬 Message:</div>
                                <div class="info-value">
                                    <div class="message-content">
                                        ${message.replace(/\n/g, '<br>')}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div style="text-align: center;">
                            <a href="http://localhost:5000/api/contacts" class="button">
                                📋 View All Messages
                            </a>
                        </div>
                    </div>
                    <div class="footer">
                        <p>This message was sent from your Slash Labs website contact form.</p>
                        <p>© 2024 Slash Labs | <a href="#">Unsubscribe</a></p>
                    </div>
                </div>
            </body>
            </html>
        `
    };
    
    const adminInfo = await transporter.sendMail(adminMailOptions);
    console.log(`📧 Admin notification sent!`);
    console.log(`   Preview: ${nodemailer.getTestMessageUrl(adminInfo)}`);
    
    // Auto-reply to user - Beautiful Template
    const userMailOptions = {
        from: `"Slash Labs Team" <${etherealAccount.user}>`,
        to: email,
        subject: '✨ Thank You for Contacting Slash Labs',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Thank You - Slash Labs</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        background-color: #f4f7fa;
                        margin: 0;
                        padding: 0;
                    }
                    .email-container {
                        max-width: 550px;
                        margin: 40px auto;
                        background: #ffffff;
                        border-radius: 16px;
                        overflow: hidden;
                        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                    }
                    .email-header {
                        background: linear-gradient(135deg, #4caf50 0%, #2e7d32 100%);
                        padding: 40px 30px;
                        text-align: center;
                        color: white;
                    }
                    .email-header h1 {
                        margin: 0;
                        font-size: 28px;
                    }
                    .email-header .emoji {
                        font-size: 50px;
                        display: block;
                        margin-bottom: 10px;
                    }
                    .email-body {
                        padding: 30px;
                    }
                    .thankyou-message {
                        text-align: center;
                        margin-bottom: 25px;
                    }
                    .thankyou-message h2 {
                        color: #4caf50;
                        margin-bottom: 10px;
                    }
                    .info-box {
                        background: #f8f9fa;
                        border-radius: 12px;
                        padding: 20px;
                        margin: 20px 0;
                        border: 1px solid #e0e0e0;
                    }
                    .info-box h3 {
                        color: #4caf50;
                        margin-top: 0;
                        margin-bottom: 15px;
                    }
                    .whatsapp-btn {
                        display: inline-block;
                        background: #25D366;
                        color: white;
                        text-decoration: none;
                        padding: 10px 20px;
                        border-radius: 30px;
                        margin: 10px 5px;
                        font-weight: 600;
                    }
                    .call-btn {
                        display: inline-block;
                        background: #0077b5;
                        color: white;
                        text-decoration: none;
                        padding: 10px 20px;
                        border-radius: 30px;
                        margin: 10px 5px;
                        font-weight: 600;
                    }
                    .footer {
                        background: #f8f9fa;
                        padding: 20px;
                        text-align: center;
                        font-size: 12px;
                        color: #888;
                        border-top: 1px solid #e0e0e0;
                    }
                    .social-icons a {
                        color: #4caf50;
                        margin: 0 8px;
                        text-decoration: none;
                    }
                </style>
            </head>
            <body>
                <div class="email-container">
                    <div class="email-header">
                        <span class="emoji"></span>
                        <h1>Thank You, ${name}!</h1>
                        <p>We've received your message</p>
                    </div>
                    <div class="email-body">
                        <div class="thankyou-message">
                            <h2>✨ Your message is important to us</h2>
                            <p>Our team will review your inquiry and get back to you<br>within <strong>24 hours</strong>.</p>
                        </div>
                        
                        <div class="info-box">
                            <h3>📋 Your Message Summary</h3>
                            <p><strong>Subject:</strong> ${subject}</p>
                            <p><strong>Message:</strong> ${message.substring(0, 150)}${message.length > 150 ? '...' : ''}</p>
                        </div>
                        
                        <div style="text-align: center; margin: 25px 0;">
                            <p>📞 Need immediate assistance?</p>
                            <a href="tel:+9186105256030" class="call-btn">📱 Call Us Now</a>
                            <a href="https://wa.me/9186105256030" class="whatsapp-btn">💬 WhatsApp Us</a>
                        </div>
                        
                        <div style="background: #e8f5e9; padding: 15px; border-radius: 10px; margin-top: 20px;">
                            <p style="margin: 0; font-size: 13px; text-align: center;">
                                💡 <strong>Quick Tip:</strong> Check your spam folder if you don't hear from us within 24 hours.
                            </p>
                        </div>
                    </div>
                    <div class="footer">
                        <div class="social-icons">
                            <a href="#">🌐 Website</a> |
                            <a href="#">📘 Facebook</a> |
                            <a href="#">📸 Instagram</a> |
                            <a href="#">💼 LinkedIn</a>
                        </div>
                        <p>© 2024 Slash Labs. All rights reserved.</p>
                        <p>
                            <small>123, Tech Park, Sivakasi, Tamil Nadu - 626123</small>
                        </p>
                    </div>
                </div>
            </body>
            </html>
        `
    };
    
    const userInfo = await transporter.sendMail(userMailOptions);
    console.log(`📧 Auto-reply sent to ${email}`);
    console.log(`   Preview: ${nodemailer.getTestMessageUrl(userInfo)}\n`);
}

// ============ API ROUTES ============

// Root
app.get('/', (req: Request, res: Response) => {
    res.json({
        message: '🚀 Slash Labs API Server',
        status: 'running',
        database: dbConnected ? 'connected' : 'disconnected',
        endpoints: {
            test: 'GET /api/test',
            products: 'GET /api/products',
            categories: 'GET /api/categories',
            services: 'GET /api/services',
            contacts: 'POST /api/contacts',
            login: 'POST /api/auth/login'
        }
    });
});

// Test
app.get('/api/test', (req: Request, res: Response) => {
    res.json({ 
        message: 'Backend is running!',
        status: 'success',
        database: dbConnected ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

// Health
app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'OK', server: 'running', database: dbConnected ? 'connected' : 'disconnected' });
});

// Services
app.get('/api/services', (req: Request, res: Response) => {
    res.json(services.filter(s => s.status === 'active'));
});

// Products
app.get('/api/products', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) {
            return res.json(sampleProducts);
        }

        const [rows] = await pool.execute<ProductRow[]>('SELECT * FROM products ORDER BY created_at DESC');
        res.json(rows.map(mapProductRow));
    } catch (error: any) {
        console.error('Error fetching products:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/products/:id', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) {
            const product = sampleProducts.find(p => p.id === parseInt(req.params.id, 10));
            return product ? res.json(product) : res.status(404).json({ error: 'Product not found' });
        }

        const [rows] = await pool.execute<ProductRow[]>('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(mapProductRow(rows[0]));
    } catch (error: any) {
        console.error('Error fetching product:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/categories', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) {
            const categories = [...new Set(sampleProducts.map(product => product.category).filter(Boolean))];
            return res.json(categories);
        }

        const [rows] = await pool.execute<RowDataPacket[]>('SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category <> ""');
        res.json(rows.map(row => row.category));
    } catch (error: any) {
        console.error('Error fetching categories:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/products', async (req: Request, res: Response) => {
    const {
        name,
        category,
        price,
        originalPrice,
        description,
        features,
        images,
        stock,
        sku,
        rating,
        status,
        isFeatured
    } = req.body;

    try {
        if (!dbConnected) {
            const newProduct: Product = {
                id: sampleProducts.length ? Math.max(...sampleProducts.map(p => p.id)) + 1 : 1,
                name,
                category,
                price,
                original_price: originalPrice,
                description,
                features,
                images,
                stock,
                sku,
                rating,
                status,
                is_featured: isFeatured
            };
            sampleProducts.push(newProduct);
            return res.status(201).json(newProduct);
        }

        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT INTO products (name, category, description, price, original_price, features, images, stock, sku, rating, status, is_featured)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                category,
                description,
                price || null,
                originalPrice || null,
                JSON.stringify(features || []),
                JSON.stringify(images || []),
                stock || null,
                sku || null,
                rating || null,
                status || 'active',
                isFeatured ? 1 : 0
            ]
        );

        const [rows] = await pool.execute<ProductRow[]>('SELECT * FROM products WHERE id = ?', [result.insertId]);
        res.status(201).json(mapProductRow(rows[0]));
    } catch (error: any) {
        console.error('Error creating product:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/products/:id', async (req: Request, res: Response) => {
    const {
        name,
        category,
        price,
        originalPrice,
        description,
        features,
        images,
        stock,
        sku,
        rating,
        status,
        isFeatured
    } = req.body;

    try {
        if (!dbConnected) {
            const productId = parseInt(req.params.id, 10);
            const index = sampleProducts.findIndex(p => p.id === productId);
            if (index === -1) {
                return res.status(404).json({ error: 'Product not found' });
            }
            sampleProducts[index] = {
                ...sampleProducts[index],
                ...req.body,
                id: productId
            };
            return res.json(sampleProducts[index]);
        }

        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE products SET
                name = ?,
                category = ?,
                description = ?,
                price = ?,
                original_price = ?,
                features = ?,
                images = ?,
                stock = ?,
                sku = ?,
                rating = ?,
                status = ?,
                is_featured = ?
             WHERE id = ?`,
            [
                name,
                category,
                description,
                price || null,
                originalPrice || null,
                JSON.stringify(features || []),
                JSON.stringify(images || []),
                stock || null,
                sku || null,
                rating || null,
                status || 'active',
                isFeatured ? 1 : 0,
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const [rows] = await pool.execute<ProductRow[]>('SELECT * FROM products WHERE id = ?', [req.params.id]);
        res.json(mapProductRow(rows[0]));
    } catch (error: any) {
        console.error('Error updating product:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/products/:id', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) {
            const productId = parseInt(req.params.id, 10);
            const index = sampleProducts.findIndex(p => p.id === productId);
            if (index === -1) {
                return res.status(404).json({ error: 'Product not found' });
            }
            sampleProducts.splice(index, 1);
            return res.json({ success: true });
        }

        const [result] = await pool.execute<ResultSetHeader>('DELETE FROM products WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ success: true });
    } catch (error: any) {
        console.error('Error deleting product:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Contact Form - Save to DB + Send Email
app.post('/api/contacts', async (req: Request, res: Response) => {
    try {
        const { name, email, phone, subject, message } = req.body;
        console.log('\n📝 Contact Form Submission:');
        console.log(`   Name: ${name}`);
        console.log(`   Email: ${email}`);
        console.log(`   Subject: ${subject}`);
        
        if (!dbConnected) {
            return res.status(500).json({ success: false, error: 'Database not connected' });
        }
        
        // Save to database
        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT INTO contacts (name, email, phone, subject, message, status) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, phone, subject, message, 'unread']
        );
        
        console.log(`✅ Saved to DB (ID: ${result.insertId})`);
        
        // Send email notification (if email service is ready)
        if (transporter) {
            await sendEmailNotifications(name, email, phone, subject, message, result.insertId);
        } else {
            console.log('⚠️ Email service not available, skipping notifications');
        }
        
        res.json({ 
            success: true, 
            id: result.insertId,
            message: 'Message sent successfully! We will contact you soon.' 
        });
        
    } catch (error: any) {
        console.error('❌ Error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get all contacts
app.get('/api/contacts', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) return res.json([]);
        const [rows] = await pool.execute<ContactRow[]>('SELECT * FROM contacts ORDER BY created_at DESC');
        res.json(rows);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update contact status
app.put('/api/contacts/:id/status', async (req: Request, res: Response) => {
    try {
        const { status } = req.body;
        await pool.execute('UPDATE contacts SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Admin Login
app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    console.log('Login attempt:', { email, password });
    
    // Case 1: Hardcoded demo login
    if (email === 'admin@slashlabs.com' && password === 'admin123') {
        const token = jwt.sign(
            { id: 1, email, role: 'admin' },
            process.env.JWT_SECRET || 'secret_key',
            { expiresIn: '7d' }
        );
        return res.json({ 
            success: true, 
            token, 
            user: { id: 1, name: 'Admin', email, role: 'admin' } 
        });
    }
    
    console.log('Login failed for:', email);
    res.status(401).json({ error: 'Invalid email or password' });
});

// ============ JOB MANAGEMENT APIs ============

// Get all jobs (for admin panel)
app.get('/api/jobs/all', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) {
            const sampleJobs = [
                {
                    id: 1,
                    title: "Senior Full Stack Developer",
                    department: "Engineering",
                    location: "Sivakasi, TN (On-site)",
                    type: "Full-time",
                    experience: "5+ years",
                    salary: "₹8L - ₹15L / year",
                    description: "We are looking for an experienced Full Stack Developer...",
                    requirements: JSON.stringify(["React.js", "Node.js", "Cloud"]),
                    responsibilities: JSON.stringify(["Lead development", "Mentor team"]),
                    benefits: JSON.stringify(["Health insurance", "Bonus"]),
                    status: "active",
                    created_at: new Date().toISOString()
                }
            ];
            return res.json(sampleJobs);
        }
        
        const [rows] = await pool.execute<JobRow[]>('SELECT * FROM jobs ORDER BY created_at DESC');
        res.json(rows);
    } catch (error: any) {
        console.error('Error fetching jobs:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Get active jobs (for careers page - public)
app.get('/api/jobs/active', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) {
            const sampleJobs = [
                {
                    id: 1,
                    title: "Senior Full Stack Developer",
                    department: "Engineering",
                    location: "Sivakasi, TN (On-site)",
                    type: "Full-time",
                    experience: "5+ years",
                    salary: "₹8L - ₹15L / year",
                    description: "We are looking for an experienced Full Stack Developer to lead our development team.",
                    requirements: JSON.stringify(["5+ years React.js/Node.js", "Cloud experience", "Strong problem-solving"]),
                    responsibilities: JSON.stringify(["Lead development", "Mentor juniors", "Code reviews"]),
                    benefits: JSON.stringify(["Health insurance", "Performance bonus", "Flexible hours"]),
                    status: "active",
                    created_at: new Date().toISOString()
                }
            ];
            return res.json(sampleJobs);
        }
        
        const [rows] = await pool.execute<JobRow[]>('SELECT * FROM jobs WHERE status = "active" ORDER BY created_at DESC');
        res.json(rows);
    } catch (error: any) {
        console.error('Error fetching active jobs:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Get all job applications (Admin)
app.get('/api/jobs/applications', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) {
            return res.json([]);
        }
        const [rows] = await pool.execute<JobApplicationRow[]>('SELECT * FROM job_applications ORDER BY applied_date DESC');
        res.json(rows);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get single job by ID
app.get('/api/jobs/:id', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) {
            return res.status(404).json({ error: 'Job not found' });
        }
        const [rows] = await pool.execute<JobRow[]>('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Job not found' });
        }
        res.json(rows[0]);
    } catch (error: any) {
        console.error('Error fetching job:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Create new job
app.post('/api/jobs', async (req: Request, res: Response) => {
    try {
        const { title, department, location, type, experience, salary, description, requirements, responsibilities, benefits, status } = req.body;
        
        console.log('Received job data:', req.body);
        
        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT INTO jobs (title, department, location, type, experience, salary, description, requirements, responsibilities, benefits, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, department, location, type, experience, salary, description, 
             JSON.stringify(requirements), JSON.stringify(responsibilities), JSON.stringify(benefits), status]
        );
        
        res.json({ success: true, id: result.insertId, message: 'Job posted successfully!' });
    } catch (error: any) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update job (Admin only)
app.put('/api/jobs/:id', async (req: Request, res: Response) => {
    try {
        const { title, department, location, type, experience, salary, description, requirements, responsibilities, benefits, status } = req.body;
        
        if (!dbConnected) {
            return res.status(500).json({ error: 'Database not connected' });
        }
        
        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE jobs SET 
                title = ?, department = ?, location = ?, type = ?, experience = ?, 
                salary = ?, description = ?, requirements = ?, responsibilities = ?, benefits = ?, status = ?
             WHERE id = ?`,
            [title, department, location, type, experience, salary, description, 
             JSON.stringify(requirements || []), 
             JSON.stringify(responsibilities || []), 
             JSON.stringify(benefits || []), 
             status, req.params.id]
        );
        
        res.json({ 
            success: true, 
            message: 'Job updated successfully!' 
        });
    } catch (error: any) {
        console.error('Error updating job:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Delete job (Admin only)
app.delete('/api/jobs/:id', async (req: Request, res: Response) => {
    try {
        if (!dbConnected) {
            return res.status(500).json({ error: 'Database not connected' });
        }
        
        await pool.execute('DELETE FROM jobs WHERE id = ?', [req.params.id]);
        res.json({ 
            success: true, 
            message: 'Job deleted successfully!' 
        });
    } catch (error: any) {
        console.error('Error deleting job:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Submit job application WITH file upload
app.post('/api/jobs/apply', upload.single('resume'), async (req: Request, res: Response) => {
    try {
        console.log('=== STARTING JOB APPLICATION PROCESSING ===');
        console.log('Request body:', req.body);
        console.log('Request file:', req.file);
        
        // Extract form data from req.body
        const { fullName, email, phone, position, experience, currentCtc, expectedCtc, noticePeriod, coverLetter } = req.body;
        
        console.log('📝 Parsed form data:');
        console.log(`   Name: ${fullName}`);
        console.log(`   Email: ${email}`);
        console.log(`   Position: ${position}`);
        console.log(`   Phone: ${phone}`);
        console.log(`   Experience: ${experience}`);
        console.log(`   Expected CTC: ${expectedCtc}`);
        
        // Validation
        if (!fullName || !email || !position) {
            console.log('❌ Validation failed: Missing required fields');
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: fullName, email, and position are required' 
            });
        }
        
        if (!dbConnected) {
            console.log('❌ Database not connected');
            return res.status(500).json({ error: 'Database not connected' });
        }
        
        console.log('✅ Validation passed, preparing to save to database...');
        
        // Create job_applications table if not exists (with resume_path column)
        try {
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS job_applications (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    full_name VARCHAR(100) NOT NULL,
                    email VARCHAR(100) NOT NULL,
                    phone VARCHAR(20),
                    position VARCHAR(100) NOT NULL,
                    experience VARCHAR(50),
                    current_ctc VARCHAR(50),
                    expected_ctc VARCHAR(50),
                    notice_period VARCHAR(50),
                    cover_letter TEXT,
                    resume_path VARCHAR(255),
                    status VARCHAR(20) DEFAULT 'pending',
                    applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);
            console.log('✅ Table checked/created successfully');
        } catch (tableError: any) {
            console.error('❌ Error creating table:', tableError.message);
            return res.status(500).json({ error: 'Database table error: ' + tableError.message });
        }
        
        // Save to database
        try {
            const [result] = await pool.execute<ResultSetHeader>(
                `INSERT INTO job_applications 
                 (full_name, email, phone, position, experience, current_ctc, expected_ctc, notice_period, cover_letter, resume_path) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    fullName, 
                    email, 
                    phone || null, 
                    position, 
                    experience || null, 
                    currentCtc || null, 
                    expectedCtc || null, 
                    noticePeriod || null, 
                    coverLetter || null,
                    req.file ? req.file.path : null
                ]
            );
            
            console.log(`✅ Job application saved successfully, ID: ${result.insertId}`);
            
            // Send email notification if email service is ready
            if (transporter) {
                try {
                    await sendJobApplicationEmail(fullName, email, position, result.insertId);
                    console.log('✅ Email notification sent');
                } catch (emailError: any) {
                    console.error('⚠️ Email sending failed:', emailError.message);
                }
            }
            
            res.json({ 
                success: true, 
                id: result.insertId,
                message: 'Application submitted successfully!' 
            });
            
        } catch (dbError: any) {
            console.error('❌ Database insert error:', dbError.message);
            return res.status(500).json({ 
                success: false, 
                error: 'Database error: ' + dbError.message 
            });
        }
        
    } catch (error: any) {
        console.error('❌ Unexpected error in job application:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({ 
            success: false, 
            error: error.message || 'Internal server error'
        });
    }
});

// Users list
app.get('/api/users', async (req: Request, res: Response) => {
    if (!dbConnected) {
        return res.json([{ id: 1, name: 'Admin User', email: 'admin@slashlabs.com', role: 'admin', status: 'Active' }]);
    }
    try {
        const [rows] = await pool.execute<UserRow[]>('SELECT id, name, email, role, status, created_at FROM users ORDER BY created_at DESC');
        res.json(rows);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// ============ START SERVER ============
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Test API: http://localhost:${PORT}/api/test\n`);
    
    await initDatabase();
    await initEmail();
    
    console.log(`\n✨ Ready to accept requests!\n`);
});