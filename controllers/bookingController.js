const Booking = require('../models/Booking');

exports.createBooking = async (req, res) => {
  try {
    const { hostelId, roomType, duration, note } = req.body;

    const newBooking = new Booking({
      userId: req.user.id,
      hostelId,
      roomType,
      duration,
      note
    });

    await newBooking.save();
    res.status(201).json({ msg: 'Booking created successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Booking failed' });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'name email')
      .populate('hostelId', 'propertyTitle city');
    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ msg: 'Error fetching bookings' });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    await Booking.findByIdAndUpdate(req.params.id, { status });
    res.status(200).json({ msg: 'Status updated' });
  } catch (err) {
    res.status(500).json({ msg: 'Update failed' });
  }
};
