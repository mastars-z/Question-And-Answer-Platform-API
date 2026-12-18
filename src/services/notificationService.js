import "dotenv/config"
import { transporter } from "../config/email.js";
import nodemailer from "nodemailer";

export async function sendNotification(to, subject, message) {
    const info = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to,
        subject,
        text: message
    })
    const previewUrl = nodemailer.getTestMessageUrl(info)
    if(previewUrl){
        console.log("Email preview:", previewUrl)
    }
    return info
}