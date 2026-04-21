import nodemailer from "nodemailer"

const sendEmail = async ({to , subject , html})=>{
        
    // sender info

    const transporter = nodemailer.createTransport({
        host:"smtp.gmail.com",
        port:465,
        auth:{
            user:process.env.EMAIL,
            pass:process.env.PASSWORD
        }
    })


    // Receiver info

    const info = await transporter.sendMail({
        from: `Game Shop <${process.env.EMAIL}>`,
        to,
        subject,
        html
    })
    return info.rejected.length ? true : false;
}


export default sendEmail;