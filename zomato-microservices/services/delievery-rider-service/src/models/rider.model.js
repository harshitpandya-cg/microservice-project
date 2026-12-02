const { pool } = require("../config/db");

const createRider = async ({ name, phone, vehical_type, vehical_number }) => {
    const result = await pool.query(
        `INSERT INTO riders
      (name, phone, vehicle_type, vehicle_number)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
     [name, phone, vehical_type,vehical_number]
    );
    return result.rows[0];
}

const getAllRiders = async() =>{
    const result = await pool.query(
        "SELECT * FROM riders ORDER BY id DESC",
        [id]
    );

    return result.rows[0];
}

const getRiderById = async() =>{
    const result = pool.query(
        "SELECT * FROM riders WHERE id = $1",
        [id]
    );
    return result.rows[0];
}

const updateAvailability = async(id, isAvailable) =>{
    const result = await pool.query(
        `UPDATE riders 
        SET is_available = $1
        WHERE id = $2
        RETURNING *`,
        [isAvailable, id]   
    );
    return result.rows[0];
}

const updateLocation = async(id, latitude, longitude) => {
    const result = await pool.query(
        `UPDATE riders SET latitude = $1, longitude = $2
        WHERE id = $3
        RETURNING *`,
        [latitude, longitude, id]
    );
    return result.rows[0];
};

module.exports = {
    createRider,
    getAllRiders,
    getRiderById,
    updateAvailability,
    updateLocation
};