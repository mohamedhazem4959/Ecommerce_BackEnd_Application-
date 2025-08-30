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
          .populate({
            path: 'category',
            match: { isDeleted: false, isActive: true },
            populate: [
              {
                path: 'subcategories',
                match: { isDeleted: false, isActive: true },
                populate: {
                  path: 'products',
                  match: { isDeleted: false, isActive: true }
                }
              }
            ]
          }),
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