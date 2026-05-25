import { Request, Response } from "express";
import axios from "axios";
import useragent from "express-useragent";
import db from "../config/db";

export const trackVisitor = async (
  req: Request,
  res: Response
) => {
  try {
    const ip =
      req.headers["x-forwarded-for"] ||
      req.socket.remoteAddress ||
      "";

    const cleanIp = ip.toString().replace("::ffff:", "");

    // Get Location
    const geoRes = await axios.get(
      `http://ip-api.com/json/${cleanIp}`
    );

    const geo = geoRes.data;

    const source = req.headers["user-agent"] || "";

    const ua = useragent.parse(source);

    const browser = ua.browser;
    const os = ua.os;
    const platform = ua.platform;

    const pageUrl = req.body.pageUrl;

    await db.query(
      `INSERT INTO website_visitors
      (ip_address, country, state, city, browser, os, device_type, page_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cleanIp,
        geo.country,
        geo.regionName,
        geo.city,
        browser,
        os,
        platform,
        pageUrl,
      ]
    );

    res.status(200).json({
      success: true,
      message: "Visitor tracked successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Tracking failed",
    });
  }
};
