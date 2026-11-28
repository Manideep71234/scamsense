export interface ScamExample {
  id: string;
  labelKey: "exUpi" | "exKyc" | "exElectricity" | "exJob" | "exCourier" | "exHinglish";
  text: string;
}

export const SCAM_EXAMPLES: ScamExample[] = [
  {
    id: "upi",
    labelKey: "exUpi",
    text: "Hi, I sent Rs 4,500 by mistake to your GPay. Actually I am buying your OLX sofa—open PhonePe, accept my Rs 4,500 collect request and enter UPI PIN to receive payment from merchant@okicici. Call 9876543210 if stuck.",
  },
  {
    id: "kyc",
    labelKey: "exKyc",
    text: "Dear SBI Customer, your YONO account & PAN KYC has expired today. Your account will be blocked in 2 hours. Update immediately at https://sbi-kyc-verify.xyz/login?ref=9821 or lose access.",
  },
  {
    id: "electricity",
    labelKey: "exElectricity",
    text: "ALERT: Your electricity power will be disconnected tonight at 9:30 PM because previous month bill was not updated. Immediately contact our electricity officer on 9123456789 to avoid disconnection.",
  },
  {
    id: "job",
    labelKey: "exJob",
    text: "Congratulations! Part-time work from home job: like YouTube videos & rate products on Amazon, earn Rs 3,500 to Rs 8,000 daily. No experience needed. Message HR on WhatsApp 9988776655 or join https://t.me/task_earn_in",
  },
  {
    id: "courier",
    labelKey: "exCourier",
    text: "India Post: Your parcel IN8842109 is held at customs due to incomplete address and Rs 49 redelivery fee. Pay within 12 hours at https://indiapost-track-fee.top/pay/49 or parcel will be returned.",
  },
  {
    id: "hinglish",
    labelKey: "exHinglish",
    text: "Aapka Paytm wallet aaj raat 11 baje band ho jayega kyunki aapka KYC pending hai. Turant apna OTP 482913 share karein ya is link par click karein: https://paytm-kyc-help.in/verify",
  },
];
