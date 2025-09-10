const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

// 1️⃣ Show all appointments for the logged-in patient
exports.myAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({ patient: req.user._id })
            .populate({
                path: "doctor",
                populate: { path: "user", select: "name email" } // nested population
            })
            .populate("doctor.specialization", "name"); // optional
        res.render("appointment/myAppointments", { appointments });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
};

// 2️⃣ Show booking page (all doctors)
exports.showBookingPage = async (req, res) => {
    try {
        const doctors = await Doctor.find().populate("user", "name email");
        res.render("appointment/bookAppointment", { doctors });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
};

// 3️⃣ Show booking page for specific doctor
exports.showBookingPageForDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).populate("user", "name email");
        if (!doctor) return res.status(404).send("Doctor not found");
        res.render("appointment/bookAppointment", { doctor });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
};

// 4️⃣ Handle booking form submission
exports.book = async (req, res) => {
    const doctorId = req.params.id || req.body.doctor;
    const patientId = req.user._id;
    const { date, notes } = req.body;

    try {
        const appointment = new Appointment({
            doctor: doctorId,
            patient: patientId,
            date,
            notes,
            status: "pending"
        });

        await appointment.save();
        res.redirect("/appointments/my");
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).send("You already have an appointment with this doctor on this date.");
        }
        console.error("Booking error:", err.message);
        res.status(500).send("Failed to book appointment");
    }
};

// 5️⃣ Show all appointments for a doctor
exports.doctorAppointments = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id }).populate("user", "name email");
        if (!doctor) return res.status(404).send("Doctor profile not found");

        const appointments = await Appointment.find({ doctor: doctor._id })
            .populate("patient", "name email");

        res.render("appointment/doctorAppointments", { doctor, appointments });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
};

// 6️⃣ Update appointment status (doctor)
exports.updateStatus = async (req, res) => {
    const appointmentId = req.params.id;
    const { status } = req.body;

    try {
        const appointment = await Appointment.findByIdAndUpdate(
            appointmentId,
            { status },
            { new: true }
        );
        if (!appointment) return res.status(404).send("Appointment not found");
        res.redirect("/appointments/doctor");
    } catch (err) {
        console.error(err);
        res.status(500).send("Failed to update status");
    }
};

// 7️⃣ Show appointments with a specific doctor for logged-in patient
exports.myAppointmentsByDoctor = async (req, res) => {
    try {
        const doctorId = req.params.doctorId;
        const appointments = await Appointment.find({
            patient: req.user._id,
            doctor: doctorId
        })
        .populate({
            path: "doctor",
            populate: { path: "user", select: "name email" }
        })
        .populate("doctor.specialization", "name");

        res.render("appointment/myAppointments", { appointments });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
};
