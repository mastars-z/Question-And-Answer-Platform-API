import "dotenv/config"
import { transporter } from "../config/email.js";
import nodemailer from "nodemailer";

export async function sendNotification(to, subject, message) {
    const info = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to,
        subject,
        text: message
    });

    // Display the Ethereal preview URL during development
    if (process.env.NODE_ENV !== "production") {
        console.log("Email preview URL:", nodemailer.getTestMessageUrl(info));
    }

    return info;
}