// ...existing code...

// Import sale routes
const saleRoutes = require('./routes/saleRoutes');

// ...existing code...

// Add sale routes (add this with your other route declarations)
app.use('/api/sales', saleRoutes);

// ...existing code...