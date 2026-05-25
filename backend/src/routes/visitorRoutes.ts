import express, { Request, Response } from "express";
import mysql from "mysql2/promise";

const router = express.Router();

const pool = mysql.createPool({
  host: "192.168.31.184",
  user: "company_site",
  password: "Company@123",
  database: "company_site",
});

router.post("/track", async (req: Request, res: Response) => {
  try {
    
    // Auto detect values
    const ip_address =
      req.headers["x-forwarded-for"] || req.socket.remoteAddress || "::1";

    const browser = req.headers["user-agent"] || "Unknown";

    const os = browser.includes("Windows")
      ? "Windows"
      : browser.includes("Mac")
      ? "MacOS"
      : browser.includes("Linux")
      ? "Linux"
      : "Unknown";

    const device_type = browser.includes("Mobile")
      ? "Mobile"
      : "Desktop";

    const page_url = req.body.page_url || "Unknown";

     // NEW LOCATION VALUES
    const latitude = req.body.latitude || null;
    const longitude = req.body.longitude || null;

    console.log("Location:", latitude, longitude);

    // Insert into DB
    await pool.execute(
      `INSERT INTO website_visitors 
       (ip_address, browser, os, device_type, page_url, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
       [
        ip_address,
        browser,
        os,
        device_type,
        page_url,
        latitude,
        longitude,
      ]
    );

    res.json({
      success: true,
      message: "Visitor tracked successfully",
    });
  } catch (error) {
    console.error("Visitor Tracking Error:", error);
    res.status(500).json({
      success: false,
      error: "Tracking failed",
    });
  }
});

export default router;