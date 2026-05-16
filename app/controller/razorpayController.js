const Razorpay = require("razorpay");
const Appointment = require("../models/Appointment");
require("dotenv").config();

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create payment order
exports.createPaymentOrder = async (req, res) => {
    try {
        const { doctor, date, notes } = req.body;
        const doctorDoc = await require("../models/Doctor").findById(doctor);
        if (!doctorDoc) return res.status(404).send("Doctor not found");

        const amount = doctorDoc.fee * 100; // in paise
        const order = await razorpay.orders.create({
            amount,
            currency: "INR",
            receipt: `receipt_${Date.now()}`
        });

        const appointment = new Appointment({
            doctor: doctorDoc._id,
            patient: req.user._id,
            date,
            notes,
            fee: doctorDoc.fee,
            razorpayOrderId: order.id,
            status: "pending"
        });
        await appointment.save();

        res.json({ success: true, orderId: order.id, amount, currency: "INR", appointmentId: appointment._id });
    } catch (err) {
        console.error(err);
        res.status(500).send("Failed to create payment order");
    }
};

// Capture payment
exports.capturePayment = async (req, res) => {
    try {
        const { razorpayPaymentId, razorpayOrderId, appointmentId } = req.body;
        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) return res.status(404).send("Appointment not found");

        appointment.razorpayPaymentId = razorpayPaymentId;
        appointment.status = "confirmed";
        await appointment.save();

        res.json({ success: true, message: "Payment successful, appointment confirmed" });
    } catch (err) {
        console.error(err);
        res.status(500).send("Payment capture failed");
    }
};

// Refund payment (called when doctor cancels)
exports.refundPayment = async (appointmentId) => {
    try {
        const appointment = await Appointment.findById(appointmentId);
        if (!appointment || !appointment.razorpayPaymentId) return;

        const refund = await razorpay.payments.refund(appointment.razorpayPaymentId, { speed: "normal" });
        appointment.status = "cancelled";
        appointment.refundId = refund.id;
        await appointment.save();

        console.log(`Refund initiated for appointment ${appointmentId}`);
    } catch (err) {
        console.error("Refund error:", err);
    }
};
