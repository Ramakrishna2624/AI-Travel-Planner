const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    destination: {
      type: String,
      required: [true, 'Please add a destination'],
      trim: true,
    },
    durationDays: {
      type: Number,
      required: [true, 'Please specify the duration in days'],
      min: 1,
    },
    budgetTier: {
      type: String,
      required: [true, 'Please select a budget level'],
      enum: ['Low', 'Medium', 'High'],
    },
    interests: {
      type: [String],
      default: [],
    },
    itinerary: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    estimatedBudget: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    hotels: {
      type: mongoose.Schema.Types.Mixed,
      default: [],
    },
    packingList: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    season: {
      type: String,
      enum: ['Spring', 'Summer', 'Autumn', 'Winter'],
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

module.exports = mongoose.model('Trip', tripSchema);
