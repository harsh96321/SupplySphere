const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://supply:supplypass@localhost:5432/supplysphere' });
module.exports = pool;
