// const { Model } = require("mongoose");

// module.exports = (Model) => async (req, res, next) => {
//     try {
//         const page = Math.max(parseInt(req.query.page) || 1, 1);
//         const limit = Math.max(parseInt(req.query.limit) || 6, 1);
//         const skip = (page - 1) * limit;

//         const sortby = req.query.sortby || 'createdAt';
//         const order = req.query.order === 'description' ? -1 : 1;

//         const [result, total] = await Promise.all([
//             Model.find()
//             .sort({ [sortby]: order })
//             .skip(skip)
//             .limit(limit),
//             Model.countDocuments(),
//         ]);

//         res.paginatedResult = {
//             page,
//             limit,
//             totalPages: Math.ceil(total / limit),
//             totalResult: total,
//             hasNextPage: page * limit < total,
//             hasPrevPage: page > 1,
//             nextPage: page * limit < total ? page + 1 :null,
//             prevPage: page > 1 ? page - 1 :null,
//             result,
//         };
//         next();
//     } catch (err) {
//         next(err)
//     }
// }


//2nd
// paginate.js
// const paginate = (model) => {
//   return async (req, res, next) => {
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 10;
//     const skip = (page - 1) * limit;

//     // Build filter (your price filter logic)
//     let queryObj = {};
//     const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
//     const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;

//     if (minPrice !== null || maxPrice !== null) {
//       queryObj.price = {};
//       if (minPrice !== null) queryObj.price.$gte = minPrice;
//       if (maxPrice !== null) queryObj.price.$lte = maxPrice;
//     }

//     try {
//       const results = await model.find(queryObj).skip(skip).limit(limit);
//       const total = await model.countDocuments(queryObj);

//       res.paginatedResult = {
//         page,
//         totalPages: Math.ceil(total / limit),
//         total,
//         results,
//       };

//       next();
//     } catch (err) {
//       next(err);
//     }
//   };
// };

// module.exports = paginate;


//3rd
const paginate = (model) => {
  return async (req, res, next) => {
    try {
      const page = Math.max(parseInt(req.query.page) || 1, 1);
      const limit = Math.max(parseInt(req.query.limit) || 6, 1);
      const skip = (page - 1) * limit;

      const sortby = req.query.sortby || 'createdAt';
      const order = req.query.order === 'description' ? -1 : 1;

      // Build filter 
      let queryObj = req.filterQuery || {};

      const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
      const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;

      if (minPrice !== null || maxPrice !== null) {
        queryObj.price = {};
        if (minPrice !== null) queryObj.price.$gte = minPrice;
        if (maxPrice !== null) queryObj.price.$lte = maxPrice;
      }


      const [results, total] = await Promise.all([
        model
          .find(queryObj)
          .sort({ [sortby]: order })
          .skip(skip)
          .limit(limit)
          .populate('category'),
        model.countDocuments(queryObj),
      ]);

      res.paginatedResult = {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalResult: total,
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
        nextPage: page * limit < total ? page + 1 : null,
        prevPage: page > 1 ? page - 1 : null,
        result: results,
      };
      next();
    } catch (err) {
      next(err);
    }
  };
};

module.exports = paginate;