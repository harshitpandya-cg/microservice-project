const Restaurant =
  require("../models/Restaurant");

const Food =
  require("../models/Food");


// CREATE FOOD
const createFood = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const { foods } = req.body;

    if (!Array.isArray(foods) || foods.length === 0) {
      return res.status(400).json({
        message: "Foods array is required"
      });
    }

    for (const food of foods) {
      if (
        !food.name ||
        typeof food.price !== "number" ||
        food.price <= 0
      ) {
        return res.status(400).json({
          message: "Each food must have a valid name and price"
        });
      }
    }

    const restaurant = await Restaurant.findById(restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        message: "Restaurant not found"
      });
    }

    const createdFoods = await Food.insertMany(
      foods.map(food => ({
        restaurantId,
        name: food.name,
        price: food.price
      }))
    );

    res.status(201).json({
      message: "Foods created successfully",
      foods: createdFoods
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

// GET FOOD
const getFoods =
  async (
    req,
    res
  ) => {

    try {

      const foods =
        await Food.find({
          restaurantId:
            req.params.restaurantId
        })
        .sort({
          createdAt: -1
        });


      res.json({
        foods
      });

    } catch (error) {

      console.error(error);

      res.status(400).json({
        message:
          "Invalid restaurant ID"
      });
    }
  };


module.exports = {
  createFood,
  getFoods
};