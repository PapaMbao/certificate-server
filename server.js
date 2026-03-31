const express = require("express");
const cors = require("cors");
const puppeteer = require("puppeteer");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.post("/receive-html", async (req, res) => {
  try {
    const { html, email, name, card } = req.body;

    // 1. Generate PDF
    const browser = await puppeteer.launch({
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true
    });

    await browser.close();

    // 2. Send Email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: `"Training Certificates" <${process.env.EMAIL_USER}>`,
      to: email,
      cc: "union@email.com", // <-- replace this
      subject: "Your Certificate",
      text: `Hello ${name},\n\nAttached is your certificate.`,
      attachments: [
        {
          filename: `certificate-${name}.pdf`,
          content: pdfBuffer
        }
      ]
    });

    res.send("Success");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error: " + err.message);
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});