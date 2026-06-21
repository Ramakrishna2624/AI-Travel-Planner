const Trip = require('../models/Trip');
const { getGeminiClient } = require('../config/gemini');

// Helper to call Gemini with exponential backoff retry mechanism
const callGeminiWithRetry = async (model, prompt, retries = 3, initialDelay = 1000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result;
    } catch (error) {
      console.warn(`Gemini API attempt ${attempt} failed: ${error.message}`);
      if (attempt === retries) {
        throw error;
      }
      const backoffDelay = initialDelay * Math.pow(2, attempt - 1);
      console.log(`Waiting ${backoffDelay}ms before retry...`);
      await new Promise((resolve) => setTimeout(resolve, backoffDelay));
    }
  }
};

// Helper to generate mock itinerary if API key is missing or fails
const generateMockItinerary = (destination, durationDays, budgetTier, interests, season) => {
  const parsedDuration = parseInt(durationDays) || 3;
  const interestsList = interests && interests.length > 0 ? interests.join(', ') : 'Sightseeing, local food';
  const selectedSeason = season || 'Summer';

  // Construct standard mock activities based on day index
  const daysArray = [];
  for (let i = 1; i <= parsedDuration; i++) {
    daysArray.push({
      dayNumber: i,
      activities: [
        {
          timeOfDay: 'Morning',
          title: i === 1 ? 'Arrival & Hotel Check-in' : 'Morning Adventure & Cultural Sightseeing',
          description: i === 1 
            ? `Arrive in ${destination}, transfer to your hotel and settle in for the journey.`
            : `Enjoy a traditional local breakfast and head to the most famous local landmark suitable for ${interestsList}.`,
          estimatedCostUSD: budgetTier === 'Low' ? '$10' : budgetTier === 'Medium' ? '$25' : '$60'
        },
        {
          timeOfDay: 'Afternoon',
          title: 'Exploring Local Culture & Cuisines',
          description: `Stroll through the vibrant central market, tasting typical delicacies. Curated around your interest in ${interestsList}.`,
          estimatedCostUSD: budgetTier === 'Low' ? '$15' : budgetTier === 'Medium' ? '$35' : '$80'
        },
        {
          timeOfDay: 'Evening',
          title: 'Scenic Sunset Walk & Fine Dinner',
          description: `Enjoy stunning local views followed by a dinner reflecting the ${budgetTier.toLowerCase()} budget tier.`,
          estimatedCostUSD: budgetTier === 'Low' ? '$20' : budgetTier === 'Medium' ? '$50' : '$120'
        }
      ]
    });
  }

  const budgetMult = budgetTier === 'Low' ? 50 : budgetTier === 'Medium' ? 150 : 400;
  const totalCostEstimate = budgetMult * parsedDuration;

  // Render weather-specific item values
  const weatherClothing = selectedSeason === 'Winter' 
    ? 'Heavy winter jacket, thermals, gloves, scarf'
    : selectedSeason === 'Summer'
    ? 'Light shirts, shorts, breathable fabrics'
    : selectedSeason === 'Autumn'
    ? 'Light jacket, layers, windbreaker'
    : 'Comfortable cardigan, long pants, umbrella';

  return {
    destination,
    durationDays: parsedDuration,
    budgetTier,
    interests: interests || [],
    season: selectedSeason,
    itinerary: daysArray,
    hotels: [
      {
        name: `${destination} Grand Plaza Hotel`,
        rating: '4.7 stars',
        priceRange: budgetTier === 'Low' ? '$40-$60/night' : budgetTier === 'Medium' ? '$120-$160/night' : '$350-$500/night',
        description: 'Excellent central location with modern amenities, free breakfast, and panoramic city views.',
        location: 'City Center'
      },
      {
        name: 'The Oasis Boutique Resort',
        rating: '4.5 stars',
        priceRange: budgetTier === 'Low' ? '$35-$50/night' : budgetTier === 'Medium' ? '$100-$140/night' : '$280-$400/night',
        description: 'A charming stay featuring cozy rooms, garden views, and personalized service.',
        location: 'Historical District'
      }
    ],
    packingList: {
      documents: [
        { item: 'Passport & Travel Visa (if required)', packed: false },
        { item: 'Flight & hotel booking vouchers', packed: false },
        { item: 'Digital copies of important documents on phone', packed: false }
      ],
      clothing: [
        { item: weatherClothing, packed: false },
        { item: 'Comfortable walking shoes & extra socks', packed: false },
        { item: 'Sleepwear & basic undergarments', packed: false }
      ],
      gear: [
        { item: 'Universal plug adapter', packed: false },
        { item: 'Phone charger & high-capacity power bank', packed: false }
      ],
      accessories: [
        { item: selectedSeason === 'Summer' || selectedSeason === 'Spring' ? 'Sunglasses & sunscreen' : 'Compact umbrella or rain poncho', packed: false },
        { item: 'Toiletries bag & basic medications', packed: false }
      ]
    },
    estimatedBudget: {
      Accommodation: Math.round(totalCostEstimate * 0.4),
      Food: Math.round(totalCostEstimate * 0.25),
      Transport: Math.round(totalCostEstimate * 0.15),
      Activities: Math.round(totalCostEstimate * 0.15),
      Misc: Math.round(totalCostEstimate * 0.05)
    }
  };
};

// @desc    Generate travel itinerary via Gemini AI (or fallback mock)
// @route   POST /api/trips/generate
// @access  Private
const generateTrip = async (req, res) => {
  const { destination, durationDays, budgetTier, interests, season } = req.body;

  if (!destination || !durationDays || !budgetTier) {
    return res.status(400).json({ message: 'Please provide destination, durationDays, and budgetTier' });
  }

  const duration = parseInt(durationDays) || 3;
  const selectedSeason = season || 'Summer';
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'DUMMY_KEY' || apiKey.trim() === '') {
    console.log('Gemini API key not found. Using fallback mock itinerary.');
    const mockPlan = generateMockItinerary(destination, duration, budgetTier, interests, selectedSeason);
    return res.json(mockPlan);
  }

  try {
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const prompt = `
      You are a professional travel planner and tour guide.
      Create a highly customized, detailed, realistic, and structured travel itinerary for:
      Destination: ${destination}
      Duration: ${duration} days
      Budget Tier: ${budgetTier} (Ensure estimated costs in the response reflect this budget tier: Low, Medium, High)
      User Interests: ${interests && interests.length > 0 ? interests.join(', ') : 'sightseeing, local food'}
      Estimated Season of Travel: ${selectedSeason}

      Return a single JSON object strictly matching this schema (do not wrap in a parent key like 'trip'):
      {
        "itinerary": [
          {
            "dayNumber": 1,
            "activities": [
              {
                "timeOfDay": "Morning",
                "title": "Specific activity title",
                "description": "Engaging description of what to do, see, or eat",
                "estimatedCostUSD": "Cost estimate in USD matching the budget tier (e.g. Free, $15, $50)"
              },
              {
                "timeOfDay": "Afternoon",
                "title": "Specific activity title",
                "description": "Engaging description",
                "estimatedCostUSD": "Cost estimate"
              },
              {
                "timeOfDay": "Evening",
                "title": "Specific activity title",
                "description": "Engaging description",
                "estimatedCostUSD": "Cost estimate"
              }
            ]
          }
        ],
        "hotels": [
          {
            "name": "Name of a real or highly realistic hotel matching the budget tier",
            "rating": "e.g., 4.5 stars",
            "priceRange": "e.g., $100-$150/night matching the budget tier",
            "description": "Short description of why it fits this trip",
            "location": "Neighborhood or distance to major sights"
          }
        ],
        "estimatedBudget": {
          "Accommodation": 450,
          "Food": 250,
          "Transport": 150,
          "Activities": 120,
          "Misc": 50
        },
        "packingList": {
          "documents": [
            { "item": "Passport & copy", "packed": false },
            { "item": "Flight ticket copies", "packed": false }
          ],
          "clothing": [
            { "item": "Appropriate jackets for the season", "packed": false },
            { "item": "Comfortable footwear", "packed": false }
          ],
          "gear": [
            { "item": "Plug adapter matching destination outlets", "packed": false },
            { "item": "Portable power bank", "packed": false }
          ],
          "accessories": [
            { "item": "Sunglasses", "packed": false },
            { "item": "Mini-toiletries kit", "packed": false }
          ]
        }
      }

      Ensure all fields are fully populated and return valid JSON matching this structure. The packingList MUST contain documents, clothing, gear, and accessories arrays tailored to the destination and ${selectedSeason} season.
    `;

    const result = await callGeminiWithRetry(model, prompt);
    const responseText = result.response.text();
    
    // Parse response
    const parsedItinerary = JSON.parse(responseText);
    
    // Map back destination, durationDays, budgetTier and season to response for complete object convenience
    parsedItinerary.destination = destination;
    parsedItinerary.durationDays = duration;
    parsedItinerary.budgetTier = budgetTier;
    parsedItinerary.interests = interests || [];
    parsedItinerary.season = selectedSeason;

    res.json(parsedItinerary);
  } catch (error) {
    console.error('Gemini 2.5 Flash API call failed after retries:', error);
    console.log('Falling back to mock itinerary...');
    const mockPlan = generateMockItinerary(destination, duration, budgetTier, interests, selectedSeason);
    res.json(mockPlan);
  }
};

// @desc    Save generated trip to database
// @route   POST /api/trips/create
// @access  Private
const saveTrip = async (req, res) => {
  try {
    const { destination, durationDays, budgetTier, interests, itinerary, estimatedBudget, hotels, packingList, season } = req.body;

    if (!destination || !durationDays || !budgetTier || !itinerary) {
      return res.status(400).json({ message: 'Missing required trip fields' });
    }

    const trip = new Trip({
      userId: req.user.id,
      destination,
      durationDays: parseInt(durationDays),
      budgetTier,
      interests: interests || [],
      itinerary,
      estimatedBudget: estimatedBudget || {},
      hotels: hotels || [],
      packingList: packingList || {},
      season: season || 'Summer',
    });

    const savedTrip = await trip.save();
    res.status(201).json(savedTrip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's saved trips
// @route   GET /api/trips
// @access  Private
const getUserTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get trip by ID
// @route   GET /api/trips/:id
// @access  Private
const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Check if trip belongs to authenticated user
    if (trip.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to view this trip' });
    }

    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update trip by ID
// @route   PUT /api/trips/:id
// @access  Private
const updateTrip = async (req, res) => {
  try {
    const { destination, durationDays, budgetTier, interests, itinerary, estimatedBudget, hotels, packingList, season } = req.body;
    
    let trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Verify ownership
    if (trip.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this trip' });
    }

    // Update fields
    if (destination !== undefined) trip.destination = destination;
    if (durationDays !== undefined) trip.durationDays = parseInt(durationDays);
    if (budgetTier !== undefined) trip.budgetTier = budgetTier;
    if (interests !== undefined) trip.interests = interests;
    if (itinerary !== undefined) trip.itinerary = itinerary;
    if (estimatedBudget !== undefined) trip.estimatedBudget = estimatedBudget;
    if (hotels !== undefined) trip.hotels = hotels;
    if (packingList !== undefined) trip.packingList = packingList;
    if (season !== undefined) trip.season = season;

    // Mixed fields must be marked modified
    trip.markModified('itinerary');
    trip.markModified('estimatedBudget');
    trip.markModified('hotels');
    trip.markModified('packingList');

    const updatedTrip = await trip.save();
    res.json(updatedTrip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Regenerate a specific day's activities
// @route   POST /api/trips/:id/regenerate-day
// @access  Private
const regenerateDay = async (req, res) => {
  try {
    const { dayNumber } = req.body;
    const parsedDay = parseInt(dayNumber);

    if (!parsedDay) {
      return res.status(400).json({ message: 'Please specify a valid dayNumber to regenerate' });
    }

    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Verify ownership
    if (trip.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this trip' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'DUMMY_KEY' || apiKey.trim() === '') {
      console.log('Gemini API key not found. Using fallback mock day activities.');
      const mockFullPlan = generateMockItinerary(trip.destination, trip.durationDays, trip.budgetTier, trip.interests, trip.season);
      const mockDayData = mockFullPlan.itinerary[0]; // just pull some standard activities
      
      // Update day activities
      trip.itinerary = trip.itinerary.map(day => {
        if (day.dayNumber === parsedDay) {
          return {
            dayNumber: parsedDay,
            activities: mockDayData.activities.map(a => ({
              ...a,
              title: `[Regenerated] ${a.title}`
            }))
          };
        }
        return day;
      });

      trip.markModified('itinerary');
      const updatedTrip = await trip.save();
      return res.json(updatedTrip);
    }

    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const dayContext = trip.itinerary.find(d => d.dayNumber === parsedDay);
    const existingActivitiesText = dayContext 
      ? dayContext.activities.map(a => `- ${a.timeOfDay}: ${a.title} (${a.description})`).join('\n')
      : 'None';

    const prompt = `
      You are a professional travel planner and local tour guide.
      Regenerate ONLY the activities for Day ${parsedDay} of the travel itinerary for:
      Destination: ${trip.destination}
      Budget Tier: ${trip.budgetTier}
      Travel Season: ${trip.season || 'Summer'}
      Interests: ${trip.interests.join(', ')}

      To give the traveler a fresh experience, DO NOT reuse the following activities that they had planned:
      ${existingActivitiesText}

      Generate three new activities (Morning, Afternoon, Evening) matching the budget tier and interests.
      Return a single JSON array strictly matching this structure (do not wrap in a parent key like 'activities'):
      [
        {
          "timeOfDay": "Morning",
          "title": "New specific activity title",
          "description": "Engaging description of what to do, see, or eat",
          "estimatedCostUSD": "Cost estimate in USD matching the budget tier (e.g. Free, $15, $50)"
        },
        {
          "timeOfDay": "Afternoon",
          "title": "New specific activity title",
          "description": "Engaging description",
          "estimatedCostUSD": "Cost estimate"
        },
        {
          "timeOfDay": "Evening",
          "title": "New specific activity title",
          "description": "Engaging description",
          "estimatedCostUSD": "Cost estimate"
        }
      ]
    `;

    const result = await callGeminiWithRetry(model, prompt);
    const responseText = result.response.text();
    const newActivities = JSON.parse(responseText);

    // Update itinerary array
    trip.itinerary = trip.itinerary.map(day => {
      if (day.dayNumber === parsedDay) {
        return {
          dayNumber: parsedDay,
          activities: newActivities,
        };
      }
      return day;
    });

    trip.markModified('itinerary');
    const updatedTrip = await trip.save();
    res.json(updatedTrip);
  } catch (error) {
    console.error('Failed to regenerate day via Gemini:', error);
    res.status(500).json({ message: 'Day regeneration failed. Please try again.' });
  }
};

// @desc    Generate/update packing checklist for a specific season
// @route   POST /api/trips/:id/generate-packing
// @access  Private
const generatePacking = async (req, res) => {
  try {
    const { season } = req.body;
    const selectedSeason = season || 'Summer';

    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Verify ownership
    if (trip.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this trip' });
    }

    trip.season = selectedSeason;

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'DUMMY_KEY' || apiKey.trim() === '') {
      console.log('Gemini API key not found. Using fallback mock packing generator.');
      const mockFullPlan = generateMockItinerary(trip.destination, trip.durationDays, trip.budgetTier, trip.interests, selectedSeason);
      trip.packingList = mockFullPlan.packingList;
      trip.markModified('packingList');
      const updatedTrip = await trip.save();
      return res.json(updatedTrip);
    }

    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const prompt = `
      You are a smart travel packing assistant.
      Generate a customized packing checklist for a trip to:
      Destination: ${trip.destination}
      Season of Travel: ${selectedSeason}

      Suggest around 3-4 key items for each category, specifically matching the destination weather in ${selectedSeason}.
      Return a single JSON object strictly matching this schema (do not wrap in a parent key):
      {
        "documents": [
          { "item": "Name of specific document (e.g. Passport, Visa printout)", "packed": false }
        ],
        "clothing": [
          { "item": "Name of season-specific clothing item", "packed": false }
        ],
        "gear": [
          { "item": "Name of gear or electronics item (e.g. universal adapter, battery bank)", "packed": false }
        ],
        "accessories": [
          { "item": "Name of accessory or travel item (e.g. compact umbrella, sunglasses)", "packed": false }
        ]
      }
    `;

    const result = await callGeminiWithRetry(model, prompt);
    const responseText = result.response.text();
    const newPackingList = JSON.parse(responseText);

    trip.packingList = newPackingList;
    trip.markModified('packingList');
    const updatedTrip = await trip.save();
    res.json(updatedTrip);
  } catch (error) {
    console.error('Failed to generate packing list via Gemini:', error);
    res.status(500).json({ message: 'Packing generation failed. Please try again.' });
  }
};

// @desc    Delete trip
// @route   DELETE /api/trips/:id
// @access  Private
const deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Check if trip belongs to authenticated user
    if (trip.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to delete this trip' });
    }

    await trip.deleteOne();
    res.json({ id: req.params.id, message: 'Trip removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  generateTrip,
  saveTrip,
  getUserTrips,
  getTripById,
  updateTrip,
  regenerateDay,
  generatePacking,
  deleteTrip,
};
