const { pool } = require('../config/database');

// Create a new mobile
const createMobile = async (req, res) => {
  try {
    const { name, model, company, build_date, price } = req.body;
    const userId = req.user.id; // From auth middleware

    // Validation
    if (!name || !model || !company || !build_date || !price) {
      return res.status(400).json({
        status: 'error',
        message: 'All fields are required: name, model, company, build_date, price'
      });
    }

    // Convert build_date to Date object
    const buildDate = new Date(build_date);
    if (isNaN(buildDate.getTime())) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid build_date format. Use YYYY-MM-DD'
      });
    }

    // Validate price
    if (typeof price !== 'number' || price <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Price must be a positive number'
      });
    }

    // Insert into database
    const [result] = await pool.query(
      `INSERT INTO mobiles (name, model, company, build_date, price, created_by) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, model, company, buildDate, price, userId]
    );

    // Get the created mobile
    const [mobiles] = await pool.query(
      `SELECT 
        m.id, m.name, m.model, m.company, m.build_date, m.price,
        m.created_at, m.updated_at,
        u.email as created_by_email
       FROM mobiles m
       LEFT JOIN users u ON m.created_by = u.id
       WHERE m.id = ?`,
      [result.insertId]
    );

        // After getting created mobile:
    const mobile = {
      ...mobiles[0],
      price: parseFloat(mobiles[0].price)
      // No is_owner here as it's always true for newly created
    };

    res.status(201).json({
      status: 'success',
      message: 'Mobile created successfully',
      data: {
        mobile: mobile
      }
    });


    // res.status(201).json({
    //   status: 'success',
    //   message: 'Mobile created successfully',
    //   data: {
    //     mobile: mobiles[0]
    //   }
    // });

  } catch (error) {
    console.error('Create mobile error:', error);
    
    // Handle duplicate entry error
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        status: 'error',
        message: 'Mobile with these details already exists'
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
  }
};

// Get All mobiles by ID
const getAllMobiles = async (req, res) => {
  try {
    const { 
      company, 
      min_price, 
      max_price, 
      sort_by = 'created_at', 
      order = 'DESC',
      page = 1,
      limit = 10
    } = req.query;
    
    // ===== DEBUG LOGGING =====
    // console.log('\n=== DEBUG GET ALL MOBILES ===');
    // console.log('Request query params:', req.query);
    // console.log('sort_by parameter:', sort_by);
    // console.log('order parameter:', order);
    // ===== END DEBUG =====
    
    const userId = req.user.id;
    const offset = (page - 1) * limit;

    // Build WHERE clause
    let whereClause = 'WHERE 1=1';
    const params = [];

    // Filter by company
    if (company) {
      whereClause += ' AND m.company = ?';
      params.push(company);
    }

    // Filter by price range
    if (min_price) {
      whereClause += ' AND m.price >= ?';
      params.push(parseFloat(min_price));
    }
    if (max_price) {
      whereClause += ' AND m.price <= ?';
      params.push(parseFloat(max_price));
    }

      // Validate sort column
    const allowedSortColumns = ['name', 'company', 'price', 'created_at', 'build_date'];
    const sortColumn = allowedSortColumns.includes(sort_by) ? sort_by : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // Build ORDER BY clause with case-insensitive for text columns
    let orderByClause;
    if (sortColumn === 'name' || sortColumn === 'company') {
      orderByClause = `ORDER BY LOWER(m.${sortColumn}) ${sortOrder}`;
    } else {
      orderByClause = `ORDER BY m.${sortColumn} ${sortOrder}`;
    }

    // ===== DEBUG LOGGING =====
    // console.log('Calculated sortColumn:', sortColumn);
    // console.log('Calculated sortOrder:', sortOrder);
    // console.log('Where clause:', whereClause);
    // console.log('Params:', params);
    // ===== END DEBUG =====

    // Get total count for pagination
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total 
       FROM mobiles m 
       ${whereClause}`,
      params
    );
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    const query = `SELECT 
      m.id, m.name, m.model, m.company, 
      DATE_FORMAT(m.build_date, '%Y-%m-%d') as build_date,
      m.price,
      m.created_at, m.updated_at,
      u.email as created_by_email,
      CASE 
        WHEN m.created_by = ? THEN true 
        ELSE false 
      END as is_owner
     FROM mobiles m
     LEFT JOIN users u ON m.created_by = u.id
     ${whereClause}
     ${orderByClause}
     LIMIT ? OFFSET ?`;
    
    // console.log('Full SQL Query:', query);
    // console.log('Query parameters:', [userId, ...params, parseInt(limit), parseInt(offset)]);

    // Get mobiles with pagination
    const [mobiles] = await pool.query(
      query,
      [userId, ...params, parseInt(limit), parseInt(offset)]
    );

    // Convert price from string to number and is_owner from 0/1 to boolean
    const processedMobiles = mobiles.map(mobile => ({
      ...mobile,
      price: parseFloat(mobile.price),
      is_owner: Boolean(mobile.is_owner)
    }));

    // ===== DEBUG LOGGING =====
    // console.log('Raw mobiles from DB (first 2):', mobiles.slice(0, 2));
    // console.log('Processed mobiles (first 2):', processedMobiles.slice(0, 2));
    // console.log('=== END DEBUG ===\n');
    // ===== END DEBUG =====

    res.status(200).json({
      status: 'success',
      data: {
        mobiles: processedMobiles,
        pagination: {
          total,
          total_pages: totalPages,
          current_page: parseInt(page),
          per_page: parseInt(limit),
          has_next: page < totalPages,
          has_prev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get all mobiles error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get single mobile by ID
const getMobileById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [mobiles] = await pool.query(
      `SELECT 
        m.id, m.name, m.model, m.company, 
        DATE_FORMAT(m.build_date, '%Y-%m-%d') as build_date,
        m.price,
        m.created_at, m.updated_at,
        u.email as created_by_email,
        u.first_name, u.last_name,
        CASE 
          WHEN m.created_by = ? THEN true 
          ELSE false 
        END as is_owner
       FROM mobiles m
       LEFT JOIN users u ON m.created_by = u.id
       WHERE m.id = ?`,
      [userId, id]
    );

    if (mobiles.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Mobile not found'
      });
    }

    const mobile = {
      ...mobiles[0],
      price: parseFloat(mobiles[0].price),
      is_owner: Boolean(mobiles[0].is_owner)
    };

    // res.status(200).json({
    //   status: 'success',
    //   data: {
    //     mobile: mobile  
    //   }
    // });

    res.status(200).json({
      status: 'success',
      data: {
        mobile: mobile
      }
    });

  } catch (error) {
    console.error('Get mobile by ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update mobile by ID
const updateMobile = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, model, company, build_date, price } = req.body;
    const userId = req.user.id;

    // Check if mobile exists and user owns it
    const [existingMobiles] = await pool.query(
      'SELECT * FROM mobiles WHERE id = ? AND created_by = ?',
      [id, userId]
    );

    if (existingMobiles.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Mobile not found or you do not have permission to update it'
      });
    }

    // Build update query dynamically (only update provided fields)
    const updates = [];
    const params = [];

    if (name !== undefined) {
      updates.push('name = ?');
      params.push(name);
    }
    if (model !== undefined) {
      updates.push('model = ?');
      params.push(model);
    }
    if (company !== undefined) {
      updates.push('company = ?');
      params.push(company);
    }
    if (build_date !== undefined) {
      const buildDate = new Date(build_date);
      if (isNaN(buildDate.getTime())) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid build_date format. Use YYYY-MM-DD'
        });
      }
      updates.push('build_date = ?');
      params.push(buildDate);
    }
    if (price !== undefined) {
      if (typeof price !== 'number' || price <= 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Price must be a positive number'
        });
      }
      updates.push('price = ?');
      params.push(price);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No fields provided for update'
      });
    }

    params.push(id, userId);

    // Update the mobile
    await pool.query(
      `UPDATE mobiles 
       SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND created_by = ?`,
      params
    );

    // Get updated mobile
    const [updatedMobiles] = await pool.query(
      `SELECT 
        m.id, m.name, m.model, m.company, 
        DATE_FORMAT(m.build_date, '%Y-%m-%d') as build_date,
        m.price,
        m.created_at, m.updated_at,
        u.email as created_by_email
       FROM mobiles m
       LEFT JOIN users u ON m.created_by = u.id
       WHERE m.id = ?`,
      [id]
    );

        // After getting updated mobile:
    const mobile = {
      ...updatedMobiles[0],
      price: parseFloat(updatedMobiles[0].price),
      is_owner: Boolean(updatedMobiles[0].is_owner || true)
    };

    res.status(200).json({
      status: 'success',
      message: 'Mobile updated successfully',
      data: {
        mobile: mobile
      }
    });

    // res.status(200).json({
    //   status: 'success',
    //   message: 'Mobile updated successfully',
    //   data: {
    //     mobile: updatedMobiles[0]
    //   }
    // });

  } catch (error) {
    console.error('Update mobile error:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        status: 'error',
        message: 'Mobile with these details already exists'
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete mobile by ID
const deleteMobile = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if mobile exists and user owns it
    const [existingMobiles] = await pool.query(
      'SELECT * FROM mobiles WHERE id = ? AND created_by = ?',
      [id, userId]
    );

    if (existingMobiles.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Mobile not found or you do not have permission to delete it'
      });
    }

    // Delete the mobile
    await pool.query(
      'DELETE FROM mobiles WHERE id = ? AND created_by = ?',
      [id, userId]
    );

    res.status(200).json({
      status: 'success',
      message: 'Mobile deleted successfully',
      data: {
        deleted_id: id
      }
    });

  } catch (error) {
    console.error('Delete mobile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  createMobile,
  getAllMobiles,
  getMobileById,
  updateMobile,
  deleteMobile
};