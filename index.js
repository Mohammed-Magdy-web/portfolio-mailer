require("dotenv").config();

const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(cors());  // ← ALLOWS ALL ORIGINS (any website can call your API)

// ─── Nodemailer transporter (Gmail) ───────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "Portfolio mailer is running 🚀" });
});

// ─── Contact endpoint ─────────────────────────────────────────────────────────
app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body;

  // Basic validation
  if (!name || !email || !message) {
    return res.status(400).json({ error: "All fields are required." });
  }
  if (!email.includes("@")) {
    return res.status(400).json({ error: "Invalid email address." });
  }

  try {
    // Email to YOU (the portfolio owner)
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.GMAIL_USER}>`,
      to: "midoomogoo58@gmail.com",
      replyTo: email,
      subject: `📬 New message from ${name} — Portfolio`,
      html: `
        <div style="font-family: 'Courier New', monospace; background: #080808; color: #f5f0e8; padding: 2rem; border-radius: 4px; max-width: 600px;">
          <div style="border-bottom: 2px solid #ff4d00; padding-bottom: 1rem; margin-bottom: 1.5rem;">
            <h1 style="color: #ff4d00; font-size: 1.4rem; margin: 0;">📬 New Portfolio Message</h1>
          </div>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="color: #888; padding: 0.4rem 0; width: 80px;">FROM</td>
              <td style="color: #f5f0e8; font-weight: bold;">${name}</td>
            </tr>
            <tr>
              <td style="color: #888; padding: 0.4rem 0;">EMAIL</td>
              <td><a href="mailto:${email}" style="color: #00e5ff;">${email}</a></td>
            </tr>
          </table>
          <div style="margin-top: 1.5rem; border-left: 3px solid #ff4d00; padding-left: 1rem;">
            <p style="color: #888; font-size: 0.75rem; margin: 0 0 0.5rem;">MESSAGE</p>
            <p style="color: #f5f0e8; line-height: 1.8; margin: 0; white-space: pre-wrap;">${message}</p>
          </div>
          <p style="color: #444; font-size: 0.7rem; margin-top: 2rem; border-top: 1px solid #222; padding-top: 1rem;">
            Sent via your portfolio contact form — reply directly to this email to respond.
          </p>
        </div>
      `,
    });

    // Auto-reply to sender
    await transporter.sendMail({
      from: `"Mohamed Magdy" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: `Got your message, ${name.split(" ")[0]}! ✅`,
      html: `
        <div style="font-family: 'Courier New', monospace; background: #080808; color: #f5f0e8; padding: 2rem; border-radius: 4px; max-width: 600px;">
          <div style="border-bottom: 2px solid #b8ff00; padding-bottom: 1rem; margin-bottom: 1.5rem;">
            <h1 style="color: #b8ff00; font-size: 1.4rem; margin: 0;">✅ Message received!</h1>
          </div>
          <p style="line-height: 1.8;">Hey <strong>${name.split(" ")[0]}</strong> 👋,</p>
          <p style="line-height: 1.8; color: rgba(245,240,232,0.8);">
            Thanks for reaching out! I've received your message and will get back to you as soon as possible — usually within 24–48 hours.
          </p>
          <div style="background: rgba(255,255,255,0.04); border-left: 3px solid #888; padding: 1rem; margin: 1.5rem 0;">
            <p style="color: #888; font-size: 0.75rem; margin: 0 0 0.5rem;">YOUR MESSAGE</p>
            <p style="color: #f5f0e8; margin: 0; white-space: pre-wrap; font-size: 0.9rem;">${message}</p>
          </div>
          <p style="line-height: 1.8; color: rgba(245,240,232,0.8);">Talk soon,<br/><strong style="color: #ff4d00;">Mohamed Magdy</strong><br/><span style="color: #888; font-size: 0.8rem;">Software Engineer</span></p>
        </div>
      `,
    });

    return res.status(200).json({ success: true, message: "Email sent successfully!" });
  } catch (err) {
    console.error("Mail error:", err);
    return res.status(500).json({ error: "Failed to send email. Please try again." });
  }
});

// ─── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Mailer running at http://localhost:${PORT}`);
});

module.exports = app;