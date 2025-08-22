const { Model } = require("mongoose");

module.exports = (Model) => async (req, res, next) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit) || 5, 1);
        const skip = (page - 1) * limit;

        const sortby = req.query.sortby || 'createdAt';
        const order = req.query.order === 'description' ? -1 : 1;

        const [result, total] = await Promise.all([
            Model.find(filter)
            .sort({ [sortby]: order })
            .skip(skip)
            .limit(limit),
            Model.countDocuments(filter),
        ]);

        res.paginatedResult = {
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            totalResult: total,
            hasNextPage: page * limit < total,
            hasPrevPage: page > 1,
            nextPage: page * limit < total ? page + 1 :null,
            prevPage: page > 1 ? page - 1 :null,
            result,
        };
        next();
    } catch (err) {
        next(err)
    }
}