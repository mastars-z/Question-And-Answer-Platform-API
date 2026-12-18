import "dotenv/config"
import { transporter } from "../config/email.js";

export async function sendNotification(to, subject, message) {
    return transporter.sendMail({
        from: process.env.EMAIL_USER,
        to,
        subject,
        text: message
    })
}