// Mapping of category IDs to category names
const CATEGORY_MAP = {
    'cereals': 'Cereals & Grains',
    'pulses': 'Pulses & Legumes',
    'vegetables': 'Vegetables',
    'fruits': 'Fruits',
    'spices': 'Spices & Condiments',
    'oilseeds': 'Oilseeds',
    'dairy': 'Dairy Products',
    'poultry': 'Poultry & Eggs',
    'meat': 'Meat & Livestock',
    'fishery': 'Fish & Aquaculture',
    'flowers': 'Flowers & Ornamentals',
    'plantation': 'Plantation Crops',
    'fiber': 'Fiber Crops',
    'sugarcane': 'Sugarcane & Sugar Products',
    'medicinal': 'Medicinal & Aromatic Plants',
    'organic': 'Organic Products',
    'processed': 'Processed & Value-Added',
    'honey': 'Honey & Bee Products',
    'mushroom': 'Mushrooms',
    'other': 'Other Agricultural Products'
};

/**
 * Get category name from category ID
 * @param {string} categoryId - The category ID
 * @returns {string} The category name
 */
const getCategoryName = (categoryId) => {
    return CATEGORY_MAP[categoryId] || 'Other';
};

module.exports = {
    CATEGORY_MAP,
    getCategoryName
};
