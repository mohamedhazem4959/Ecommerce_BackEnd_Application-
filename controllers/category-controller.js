const Category = require('../models/category-model.js');
const { StatusCodes } = require('http-status-codes');


exports.getAllCategoriesToAdmin = async (req,res) => {
    try {
        const categories = await Category.find();
        res.status(StatusCodes.OK).json({msg:'All categories are fetched' , data:categories})
    } catch (err) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg:"server error" , err:err.message})
    }
}

exports.getAllCategoriesToUser = async (req, res) => {
    try {
        const categories = await Category.find({isDeleted:false , isActive:true});
        res.status(StatusCodes.OK).json({ msg: 'categories are fetched', data: categories });
    } catch (err) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ msg: 'server error', err: err.message });
    }
}

exports.getSingleCategory = async (req, res) => {
    try {
        const category = await Category.findOne({ route: req.params.route , isDeleted:false , isActive:true});
        if (category) {
            res.status(StatusCodes.OK).json({msg:'category found ' , data:category});
        }else{
            res.status(StatusCodes.NOT_FOUND).json({msg:'category not found'});
        }
    } catch (err) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({mag:'server error', err:err.message})
    }
}

exports.addNewCategory = async (req, res) => {
    try {
        const { name, parentCategory, description } = req.body;
        const newCategory = await Category.create({ name, parentCategory, description });
        res.status(StatusCodes.CREATED).json({msg:'New category is added successfully' , data: newCategory});
    } catch (err) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg:'server error' , err:err.message});
    }
}

exports.updateCategory = async (req, res) => {
    try {
        const { name, description, isActive } = req.body;
        const category = await Category.findOneAndUpdate({_id: req.params.id , isDeleted: false , isActive:true},{
            name:name, description:description, isActive:isActive
        },{new:true});
        if (!category) {
            res.status(StatusCodes.NOT_FOUND).json({msg: 'category not found'});
        } else{
            res.status(StatusCodes.OK).json({msg:'category is updated successfully' , data:category});
        }
    } catch (err) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg:'server error' , err:err.message});
    }
}

//soft delete
exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findOneAndUpdate({_id: req.params.id, isDeleted:false} , {isDeleted:true , isActive:false} , {new:true});
        if (!category) {
            res.status(StatusCodes.NOT_FOUND).json({msg:'category not found'});
        }else{
            res.status(StatusCodes.OK).json({msg:'category deleted successfully' , data:category})
        }
    } catch (err) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg:'server error' , err:err.message})
    }
}

exports.restoreCategory = async (req, res) => {
    try {
        const category = await Category.findOneAndUpdate({name:req.body.name , isDeleted:true} , {isDeleted:false} , {new:true});
        if (!category) {
            res.status(StatusCodes.NOT_FOUND).json({msg:'category is not found'});
        }else{
            req.status(StatusCodes.OK).json({msg:`${category.name} is restored successfully` , data:category});
        }
    } catch (err) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg:'server error' , err:err.message})
    }
}